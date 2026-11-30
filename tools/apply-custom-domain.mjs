#!/usr/bin/env node
// Remplace les URL GitHub Pages par le domaine officiel www.kiffstation.com.
// Dry-run par défaut ; --apply écrit les fichiers.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPLIQUER = process.argv.includes('--apply');

const REMPLACEMENTS = [
  [/https:\/\/samuelhaihornberg\.github\.io\/Kifftech\.store\//g, 'https://www.kiffstation.com/kifftech.store/'],
  [/https:\/\/samuelhaihornberg\.github\.io\/keffstation\//g, 'https://www.kiffstation.com/']
];

const FICHIERS = [
  'index.html',
  'articles.html',
  'conditions-utilisation.html',
  'politique-confidentialite.html',
  'verify-correct.html',
  'sitemap.xml',
  'robots.txt',
  'llms.txt',
  'manifest.json',
  'kifftech.store/index.html',
  'kifftech.store/promotions.html',
  'kifftech.store/methode-promotions.html',
  'kifftech.store/conditions.html',
  'kifftech.store/politique-confidentialite.html',
  'kifftech.store/formulaire-conditions.html',
  'kifftech.store/facture.html',
  'viartificial-labs/index.html',
  'videogames/index.html',
  'videogames/pawaw/index.html',
  'blogum/index.html'
];

let touches = 0;
for (const relatif of FICHIERS) {
  const chemin = path.join(RACINE, relatif);
  if (!fs.existsSync(chemin)) continue;
  const avant = fs.readFileSync(chemin, 'utf8');
  let apres = avant;
  for (const [regex, valeur] of REMPLACEMENTS) apres = apres.replace(regex, valeur);
  if (apres === avant) continue;
  touches += 1;
  const nombre = (avant.match(/samuelhaihornberg\.github\.io/g) || []).length;
  console.log(`${APPLIQUER ? 'ÉCRIT' : 'DRY-RUN'} ${relatif} — ${nombre} URL(s)`);
  if (APPLIQUER) fs.writeFileSync(chemin, apres, 'utf8');
}

console.log(`${touches} fichier(s) ${APPLIQUER ? 'mis à jour' : 'à mettre à jour'}.`);
