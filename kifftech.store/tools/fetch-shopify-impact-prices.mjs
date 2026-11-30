#!/usr/bin/env node
// Récupère les prix des composants de packs depuis Shopify Admin API et impact.com,
// puis écrit data/prix-boutiques.json avec la source, l'URL et la date de vérification.
// Les secrets ne sont jamais affichés : seuls des compteurs sont journalisés.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUITS_PACK } from '../data/produits-pack.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.resolve(HERE, '../data/prix-boutiques.json');
const API_VERSION = process.env.SHOPIFY_API_VERSION || '2026-07';
const IMPACT_ROLE = process.env.IMPACT_ROLE || 'Advertisers';
const TIMEOUT_MS = 20000;

function normaliser(valeur) {
  return String(valeur ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function montant(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') return null;
  const nombre = Number(String(valeur).replace(',', '.'));
  return Number.isFinite(nombre) && nombre >= 0 ? Math.round(nombre * 100) / 100 : null;
}

async function getJSON(url, headers) {
  const reponse = await fetch(url, {
    headers: { Accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status} pour ${new URL(url).pathname}`);
  return reponse.json();
}

function shopifyShopDepuisEnv() {
  const candidat = process.env.SHOPIFY_SHOP || process.env.SHOPIFY_DOMAIN || process.env.SHOPIFY_ID || '';
  if (!candidat) return null;
  const brut = candidat.trim();
  if (/^https?:\/\//.test(brut)) return new URL(brut).hostname;
  if (brut.includes('.')) return brut;
  return `${brut}.myshopify.com`;
}

async function prixShopify() {
  const shop = shopifyShopDepuisEnv();
  const token = process.env.SHOPIFY_KEY || (process.env.SHOPIFY_ID?.includes('.') ? null : process.env.SHOPIFY_ID);
  if (!shop || !token) {
    console.log('Shopify : identifiants absents ou incomplets, flux ignoré.');
    return { entrees: [], source: null };
  }
  const entrees = [];
  let pageInfo = null;
  do {
    const params = new URLSearchParams({ limit: '250', fields: 'id,title,handle,variants,images,status' });
    if (pageInfo) params.set('page_info', pageInfo);
    const url = `https://${shop}/admin/api/${API_VERSION}/products.json?${params}`;
    const donnees = await getJSON(url, { 'X-Shopify-Access-Token': token });
    for (const produit of donnees.products || []) {
      const variantes = produit.variants || [];
      const premiere = variantes[0] || {};
      const prix = montant(premiere.price);
      if (prix === null) continue;
      entrees.push({
        cle: [premiere.sku, premiere.barcode, produit.title, `${shop}/${produit.handle}`].filter(Boolean).map(normaliser),
        montant: prix,
        devise: premiere.currency || 'EUR',
        titre: `${produit.title}${premiere.title && premiere.title !== 'Default Title' ? ` — ${premiere.title}` : ''}`,
        url: `https://${shop}/products/${produit.handle}`
      });
    }
    const link = donnees.link || '';
    const match = link.match(/page_info=([^&>]+)/);
    pageInfo = match ? decodeURIComponent(match[1]) : null;
  } while (pageInfo);

  console.log(`Shopify : ${entrees.length} variante(s) avec prix récupérée(s).`);
  return {
    entrees,
    source: { nom: 'Shopify Admin API', shop, apiVersion: API_VERSION, url: `https://${shop}/admin/api/${API_VERSION}/products.json` }
  };
}

async function prixImpact() {
  const sid = process.env.IMPACT_ACCOUNT_SID;
  const token = process.env.IMPACT_AUTH_TOKEN;
  if (!sid || !token) {
    console.log('Impact : identifiants absents, flux ignoré.');
    return { entrees: [], source: null };
  }
  const auth = `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`;
  const base = `https://api.impact.com/${IMPACT_ROLE}/${encodeURIComponent(sid)}`;
  const catalogueId = process.env.IMPACT_CATALOG_ID;
  let id = catalogueId;
  if (!id) {
    const catalogues = await getJSON(`${base}/Catalogs?Status=ACTIVE`, { Authorization: auth });
    const actif = (catalogues.Catalogs || [])[0];
    if (!actif) {
      console.log('Impact : aucun catalogue actif trouvé.');
      return { entrees: [], source: null };
    }
    id = actif.Id;
  }
  const donnees = await getJSON(`${base}/Catalogs/${encodeURIComponent(id)}/Items`, { Authorization: auth });
  const entrees = (donnees.Items || []).map((item) => ({
    cle: [item.CatalogItemId, item.Name, item.Gtin, item.Manufacturer && `${item.Manufacturer} ${item.Name}`].filter(Boolean).map(normaliser),
    montant: montant(item.CurrentPrice ?? item.Price ?? item.Money1),
    devise: item.Currency || 'EUR',
    titre: item.Name || item.CatalogItemId,
    url: item.Uri ? `https://api.impact.com${item.Uri}` : `${base}/Catalogs/${encodeURIComponent(id)}/Items`
  })).filter((entree) => entree.montant !== null);

  console.log(`Impact : ${entrees.length} article(s) avec prix récupéré(s).`);
  return {
    entrees,
    source: { nom: 'impact.com Brand API', role: IMPACT_ROLE, catalogId: String(id), url: `${base}/Catalogs/${encodeURIComponent(id)}/Items` }
  };
}

function resoudre(composants, entrees, nomSource) {
  const index = new Map();
  for (const entree of entrees) {
    for (const cle of entree.cle) if (cle) index.set(cle, entree);
  }
  const resultat = {};
  let trouves = 0;
  for (const composant of composants) {
    const cles = [composant.id, composant.modele, `${composant.marque} ${composant.modele}`].map(normaliser);
    const entree = cles.map((cle) => index.get(cle)).find(Boolean);
    if (!entree) continue;
    resultat[composant.id] = {
      montant: entree.montant,
      devise: entree.devise,
      source: nomSource,
      titre: entree.titre,
      url: entree.url,
      dateVerification: new Date().toISOString().slice(0, 10)
    };
    trouves += 1;
  }
  console.log(`${nomSource} : ${trouves}/${composants.length} composant(s) de pack apparié(s).`);
  return resultat;
}

const maintenant = new Date().toISOString();
const sources = [];
const prix = {};

for (const [nom, charge] of [['shopify', prixShopify], ['impact', prixImpact]]) {
  try {
    const { entrees, source } = await charge();
    if (source) sources.push({ ...source, type: nom, dateVerification: maintenant });
    Object.assign(prix, resoudre(PRODUITS_PACK, entrees, nom));
  } catch (erreur) {
    // On n'interrompt pas la génération : le flux disponible reste utilisable.
    console.warn(`${nom} : échec non bloquant (${erreur.message}).`);
  }
}

const contenu = {
  schema: 'kifftech-prix-boutiques v1 — généré par tools/fetch-shopify-impact-prices.mjs. Ne jamais éditer à la main.',
  genere_le: maintenant,
  sources,
  prix
};

await fs.writeFile(SORTIE, `${JSON.stringify(contenu, null, 2)}\n`, 'utf8');
const SORTIE_JS = path.resolve(HERE, '../data/prix-boutiques.js');
await fs.writeFile(
  SORTIE_JS,
  `// Généré par tools/fetch-shopify-impact-prices.mjs — ne pas éditer.\nexport const PRIX_BOUTIQUES = ${JSON.stringify(contenu, null, 2)};\n`,
  'utf8'
);
console.log(`Flux écrit : ${path.relative(process.cwd(), SORTIE)} (${Object.keys(prix).length} prix).`);
