#!/usr/bin/env node
// Récupère les prix des composants de packs depuis Shopify et impact.com,
// puis écrit data/prix-boutiques.json avec source, URL, description, images et date de vérification.
// Impact.com est interrogé via le Product Marketplace partenaire, qui ne demande que
// Account SID + Auth Token (aucun catalogue ni programme à rejoindre).
// Les secrets ne sont jamais affichés : seuls des compteurs sont journalisés.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUITS_PACK } from '../data/produits-pack.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.resolve(HERE, '../data/prix-boutiques.json');
const API_VERSION = process.env.SHOPIFY_API_VERSION || '2026-07';
const TIMEOUT_MS = 20000;
const CHAMPS_IMPACT = ['description', 'images', 'promotions', 'prixOriginal', 'reduction', 'marque', 'categorie', 'sku', 'programme', 'confiance', 'similaire', 'referenceExacte'];

// Pour le compose « station magnétique robot », aucun catalogue n'expose le robot.
// On cherche donc une station de charge magnétique pour smartphone, signalée comme similaire.
const CIBLES_SIMILAIRES_IMPACT = Object.freeze({
  'kifftech-station-charge-magnetique-robot': {
    modele: 'Station de charge magnetique pour smartphone',
    requetes: [
      'station de charge magnetique smartphone',
      'chargeur magnetique sans fil smartphone',
      'station de charge induction magnetique telephone'
    ]
  }
});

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

async function prixShopifyAdmin(shop, token) {
  const entrees = [];
  let pageInfo = null;
  do {
    const params = new URLSearchParams({ limit: '250', fields: 'id,title,handle,variants,status' });
    if (pageInfo) params.set('page_info', pageInfo);
    const url = `https://${shop}/admin/api/${API_VERSION}/products.json?${params}`;
    const donnees = await getJSON(url, { 'X-Shopify-Access-Token': token });
    for (const produit of donnees.products || []) {
      const premiere = (produit.variants || [])[0] || {};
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
  return entrees;
}

async function prixShopifyStorefront(shop, token) {
  const reponse = await fetch(`https://${shop}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: '{ products(first: 250) { edges { node { title handle variants(first: 1) { edges { node { price sku currencyCode } } } } } } }' }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status} pour /api/${API_VERSION}/graphql.json`);
  const donnees = await reponse.json();
  if (donnees.errors?.length) throw new Error('GraphQL Storefront : requête refusée');
  return (donnees.data?.products?.edges || []).map(({ node }) => {
    const premiere = node.variants?.edges?.[0]?.node || {};
    const prix = montant(premiere.price);
    return prix === null ? null : {
      cle: [premiere.sku, node.title, `${shop}/${node.handle}`].filter(Boolean).map(normaliser),
      montant: prix,
      devise: premiere.currencyCode || 'EUR',
      titre: node.title,
      url: `https://${shop}/products/${node.handle}`
    };
  }).filter(Boolean);
}

async function prixShopify() {
  const shop = shopifyShopDepuisEnv();
  const candidats = [
    ['Admin API (SHOPIFY_ID)', 'admin', process.env.SHOPIFY_ID],
    ['Admin API (SHOPIFY_KEY)', 'admin', process.env.SHOPIFY_KEY],
    ['Storefront API (SHOPIFY_KEY)', 'storefront', process.env.SHOPIFY_KEY],
    ['Storefront API (SHOPIFY_ID)', 'storefront', process.env.SHOPIFY_ID]
  ].filter(([, , valeur]) => valeur && !valeur.includes('.myshopify.com'));
  if (!shop || candidats.length === 0) {
    console.log('Shopify : identifiants absents ou incomplets, flux ignoré.');
    return { entrees: [], source: null };
  }
  for (const [libelle, type, token] of candidats) {
    try {
      const entrees = type === 'admin'
        ? await prixShopifyAdmin(shop, token)
        : await prixShopifyStorefront(shop, token);
      console.log(`Shopify : ${libelle} — ${entrees.length} variante(s) avec prix récupérée(s).`);
      return {
        entrees,
        source: {
          nom: type === 'admin' ? 'Shopify Admin API' : 'Shopify Storefront API',
          identifiant: libelle,
          shop,
          apiVersion: API_VERSION,
          url: type === 'admin' ? `https://${shop}/admin/api/${API_VERSION}/products.json` : `https://${shop}/api/${API_VERSION}/graphql.json`
        }
      };
    } catch (erreur) {
      console.log(`Shopify : ${libelle} non utilisable (${erreur.message}).`);
    }
  }
  return { entrees: [], source: null };
}

// Les secrets fournis sont ceux d'un compte partenaire impact.com.
// L'endpoint officiel qui lit produits, prix, descriptions et images sans identifiant
// de catalogue est le Product Marketplace : /Mediapartners/{SID}/Marketplace/Products.json.
// Un token peut interroger le marketplace même sans programme rejoint.

const MOTS_IGNORES_IMPACT = new Set([
  'kifftech', 'pour', 'avec', 'universel', 'universelle', 'nouveau', 'nouvelle'
]);

const SYNONYMES_IMPACT = Object.freeze({
  manette: ['manette', 'controller', 'gamepad', 'pad'],
  ps5: ['ps5', 'playstation 5', 'playstation'],
  bluetooth: ['bluetooth', 'wireless', 'sans fil'],
  smartphone: ['smartphone', 'telephone', 'phone', 'mobile'],
  telephone: ['telephone', 'phone', 'smartphone', 'mobile'],
  portable: ['portable', 'smartphone', 'telephone', 'phone'],
  clavier: ['clavier', 'keyboard'],
  souris: ['souris', 'mouse'],
  silencieuse: ['silencieuse', 'silencieux', 'silent', 'quiet'],
  casque: ['casque', 'headphone', 'headset'],
  anc: ['anc', 'noise cancelling', 'reduction de bruit'],
  charge: ['charge', 'charger', 'charging'],
  station: ['station', 'dock', 'base'],
  magnetique: ['magnetique', 'magnetic', 'magsafe'],
  robot: ['robot', 'robotic'],
  support: ['support', 'holder', 'mount'],
  cadeau: ['cadeau', 'gift'],
  antistress: ['antistress', 'anti stress', 'stress relief']
});

function jetonsImpact(valeur) {
  return normaliser(valeur)
    .split(' ')
    .filter((jeton) => jeton && jeton.length > 2 && !MOTS_IGNORES_IMPACT.has(jeton));
}

function contientImpact(texte, expression) {
  const valeur = normaliser(expression);
  if (!valeur) return true;
  return ` ${texte} `.includes(` ${valeur} `) || (valeur.includes(' ') && ` ${texte} `.includes(` ${valeur}`));
}

function texteOffreImpact(produit, offre) {
  return normaliser([
    offre.Name,
    produit.Name,
    offre.Description,
    offre.Program?.Name,
    produit.Manufacturer?.Name,
    offre.Sku,
    offre.CatalogItemId,
    produit.Category?.Path,
    ...(Array.isArray(produit.GlobalIdentifiers) ? produit.GlobalIdentifiers : [])
  ].filter(Boolean).join(' '));
}

function scoreCorrespondanceImpact(composant, produit, offre) {
  const jetons = jetonsImpact(composant.modele);
  if (composant.marque && composant.marque !== 'KiffTech') jetons.push(normaliser(composant.marque));
  if (!jetons.length) return 0;
  const texte = texteOffreImpact(produit, offre);
  const trouves = jetons.filter((jeton) =>
    (SYNONYMES_IMPACT[jeton] || [jeton]).some((variante) => contientImpact(texte, variante))
  ).length;
  return trouves / jetons.length;
}

function meilleureOffreImpact(composant, donnees) {
  const candidats = [];
  // Le site affiche ses prix en EUR : on écarte les offres en GBP/CHF/USD plutôt
  // que d'inventer une conversion non vérifiée (et de mélanger les devises dans un pack).
  const seuil = composant.marque === 'KiffTech' ? 1 : 0.75;
  for (const produit of donnees.Results || []) {
    for (const offre of (Array.isArray(produit.Offers) ? produit.Offers : [])) {
      const devise = offre.Currency || produit.Currency || '';
      if (devise && devise !== 'EUR') continue;
      const prix = montant(offre.CurrentPrice) ?? montant(produit.BestPrice);
      if (prix === null) continue;
      const score = scoreCorrespondanceImpact(composant, produit, offre);
      // On n'affiche que les offres dont le nom/description correspond au composant.
      if (score < seuil) continue;
      candidats.push({ produit, offre, prix, score });
    }
  }
  candidats.sort((a, b) =>
    b.score - a.score ||
    a.prix - b.prix ||
    Number(b.offre.RelationshipIndicator === 'JOINED') - Number(a.offre.RelationshipIndicator === 'JOINED')
  );
  return candidats[0] || null;
}

function imagesImpact(offre, produit) {
  const brut = [
    offre.ImageUrl,
    produit.ImageUrl,
    ...(Array.isArray(offre.AdditionalImageUrls)
      ? offre.AdditionalImageUrls
      : String(offre.AdditionalImageUrls || '').split(/\s+/))
  ];
  return [...new Set(brut.flatMap((valeur) => String(valeur || '').split(/\s+/))
    .filter((valeur) => /^https?:\/\//i.test(valeur)))].slice(0, 6);
}

function entreeImpact(composant, produit, offre, prix, score, base, referenceExacte = false, similaire = false) {
  const titre = offre.Name || produit.Name || composant.modele;
  const marque = offre.Program?.Name || produit.Manufacturer?.Name || composant.marque || '';
  // GenerateTrackingLink=false : OriginalUrl est la page produit de la marque, sans paramètres d'affiliation.
  const url = offre.OriginalUrl || offre.Url || (offre.Uri ? `https://api.impact.com${offre.Uri}` : base);
  const images = imagesImpact(offre, produit);
  const promotions = (Array.isArray(offre.Promotions) ? offre.Promotions : []).map((p) => ({
    titre: p.Title || '',
    code: p.RedemptionCode || '',
    dates: [p.StartDate, p.EndDate].filter(Boolean).join('/'),
    id: String(p.Id || '')
  }));
  const original = montant(offre.OriginalPrice);
  const reduction = original && original > 0 ? Math.round((1 - prix / original) * 1000) / 10 : '';
  return {
    cle: [composant.id, offre.Sku, offre.CatalogItemId, titre, `${marque} ${titre}`, produit.Name]
      .filter(Boolean).map(normaliser),
    montant: prix,
    devise: offre.Currency || produit.Currency || composant.devise || 'EUR',
    titre,
    url,
    description: offre.Description || '',
    images,
    promotions,
    prixOriginal: original,
    reduction,
    marque,
    categorie: produit.Category?.Path || '',
    sku: offre.Sku || offre.CatalogItemId || '',
    programme: offre.Program?.Name || '',
    confiance: Math.round(score * 100),
    referenceExacte,
    similaire
  };
}

function offresExactesImpact() {
  const brut = process.env.IMPACT_OFFRES_EXACTES;
  if (!brut) return {};
  try {
    const objet = JSON.parse(brut);
    return objet && typeof objet === 'object' && !Array.isArray(objet) ? objet : {};
  } catch {
    console.log('Impact : variable IMPACT_OFFRES_EXACTES invalide, ignorée.');
    return {};
  }
}

function premiereOffreEUR(donnees) {
  for (const produit of donnees.Results || []) {
    for (const offre of (Array.isArray(produit.Offers) ? produit.Offers : [])) {
      const devise = offre.Currency || produit.Currency || '';
      if (devise && devise !== 'EUR') continue;
      const prix = montant(offre.CurrentPrice) ?? montant(produit.BestPrice);
      if (prix !== null) return { produit, offre, prix, score: 1 };
    }
  }
  return null;
}

async function prixImpact() {
  const sid = process.env.IMPACT_ACCOUNT_SID;
  const token = process.env.IMPACT_AUTH_TOKEN;
  if (!sid || !token) {
    console.log('Impact : identifiants absents, flux ignoré.');
    return { entrees: [], source: null };
  }
  const auth = `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`;
  const base = `https://api.impact.com/Mediapartners/${encodeURIComponent(sid)}/Marketplace/Products.json`;
  // L'Account SID ne doit jamais être écrit dans le dépôt : on publie une URL générique.
  const baseAffichable = 'https://api.impact.com/Mediapartners/<AccountSID>/Marketplace/Products.json';
  // Les cadeaux anti-stress ont un prix interne fixe (10 €) : ils ne sont pas cherchés sur le marketplace.
  const composants = PRODUITS_PACK.filter((c) => !c.id.startsWith('kifftech-antistress-'));
  const entrees = [];
  const offresExactes = offresExactesImpact();
  let requetes = 0;

  for (const composant of composants) {
    const referenceExacte = offresExactes[composant.id] ? String(offresExactes[composant.id]) : null;
    const similaire = CIBLES_SIMILAIRES_IMPACT[composant.id] || null;
    const tentatives = referenceExacte
      ? [{ terme: referenceExacte, exact: true, similaire: false, cible: composant }]
      : [
          ...[
            [composant.marque, composant.modele].filter((morceau) => morceau && morceau !== 'KiffTech').join(' '),
            composant.modele
          ].map((terme) => ({ terme, exact: false, similaire: false, cible: composant })),
          ...(similaire ? similaire.requetes.map((terme) => ({
            terme,
            exact: false,
            similaire: true,
            cible: { ...composant, modele: similaire.modele }
          })) : [])
        ].filter((tentative, index, liste) => liste.findIndex((t) => t.terme === tentative.terme) === index);

    for (const tentative of tentatives) {
      const { terme, exact, similaire: estSimilaire, cible } = tentative;
      const params = new URLSearchParams({
        Terms: terme,
        IncludeFacets: 'false',
        GenerateTrackingLink: 'false',
        InStockOnly: 'false'
      });
      try {
        const donnees = await getJSON(`${base}?${params}`, { Authorization: auth });
        requetes += 1;
        const produits = Array.isArray(donnees.Results) ? donnees.Results : [];
        const offres = produits.reduce((total, p) => total + (Array.isArray(p.Offers) ? p.Offers.length : 0), 0);
        const choix = exact ? premiereOffreEUR(donnees) : meilleureOffreImpact(cible, donnees);
        if (choix) {
          entrees.push(entreeImpact(composant, choix.produit, choix.offre, choix.prix, choix.score, baseAffichable, exact, estSimilaire));
          const nature = estSimilaire ? ' offre similaire retenue' : exact ? ' référence fournie retenue' : ' offre retenue';
          console.log(`Impact Marketplace : « ${terme} » — ${produits.length} produit(s), ${offres} offre(s),${nature} ${Math.round(choix.score * 100)}%.`);
          break;
        }
        console.log(`Impact Marketplace : « ${terme} » — ${produits.length} produit(s), ${offres} offre(s), aucune offre conforme.`);
      } catch (erreur) {
        console.log(`Impact Marketplace : requête « ${terme} » non utilisable (${erreur.message}).`);
      }
    }
  }

  console.log(`Impact Marketplace : ${entrees.length}/${composants.length} composant(s) apparié(s), ${requetes} requête(s).`);
  if (!entrees.length) return { entrees: [], source: null };
  return {
    entrees,
    source: { nom: 'impact.com Marketplace API', base: baseAffichable, url: baseAffichable, typeCompte: 'Mediapartners' }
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
    const complement = {};
    for (const champ of CHAMPS_IMPACT) {
      if (entree[champ] !== undefined && entree[champ] !== '') complement[champ] = entree[champ];
    }
    resultat[composant.id] = {
      montant: entree.montant,
      devise: entree.devise,
      source: nomSource,
      titre: entree.titre,
      url: entree.url,
      dateVerification: new Date().toISOString().slice(0, 10),
      ...complement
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
  schema: 'kifftech-prix-boutiques v2 — généré par tools/fetch-shopify-impact-prices.mjs. Ne jamais éditer à la main.',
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
