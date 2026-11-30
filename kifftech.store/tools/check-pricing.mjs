#!/usr/bin/env node
// Tests du moteur de prix 2027 (aucun réseau, aucune clé requise).
import assert from 'node:assert/strict';
import {
  calculerPrix,
  calculerPack,
  saisonActive,
  SAISONS_2027,
  TAUX_PAR_ANNEE_2027,
  REMISE_PACK,
  PRIX_ANTISTRESS,
  PLAFOND_GLOBAL
} from '../lib/pricing-core.js';

let tests = 0;
const verifier = (nom, fn) => { fn(); tests += 1; console.log(`✓ ${nom}`); };

verifier('calendrier : Black Friday 2026 actif le 29/11/2026', () => {
  const saison = saisonActive('2026-11-29');
  assert.equal(saison?.id, 'black-friday-2026');
  assert.equal(saison.taux, 30);
});

verifier('calendrier : Happy New Year 2027 actif le 02/01/2027', () => {
  const saison = saisonActive('2027-01-02');
  assert.equal(saison?.id, 'happy-new-year-2027');
  assert.equal(saison.taux, 18);
});

verifier('calendrier : aucune saison le 15/03/2027', () => {
  assert.equal(saisonActive('2027-03-15'), null);
});

verifier('saison remplace année (on garde le taux le plus élevé)', () => {
  const r = calculerPrix({ prixOfficiel: 1000, annee: 2026, date: '2026-11-29' });
  assert.equal(TAUX_PAR_ANNEE_2027[2026], 12);
  assert.equal(r.tauxAnnuel, 12);
  assert.equal(r.tauxSaison, 30);
  assert.equal(r.tauxTotal, 30); // pas 12 + 30
  assert.equal(r.prixRemise, 700);
});

verifier('ancienne génération : taux annuel appliqué hors saison', () => {
  const r = calculerPrix({ prixOfficiel: 1000, annee: 2020, date: '2027-03-15' });
  assert.equal(r.tauxTotal, 28);
  assert.equal(r.prixRemise, 720);
});

verifier('pack : +10 % après la meilleure remise', () => {
  const r = calculerPrix({ prixOfficiel: 1000, annee: 2020, date: '2027-03-15', estPack: true });
  assert.equal(r.tauxPack, REMISE_PACK);
  assert.equal(r.tauxTotal, 38);
  assert.equal(r.prixRemise, 620);
});

verifier('plafond global 60 %', () => {
  const r = calculerPrix({ prixOfficiel: 1000, annee: 2020, date: '2026-11-29', estPack: true });
  assert.equal(r.tauxTotal, Math.min(30 + REMISE_PACK, PLAFOND_GLOBAL));
  assert.equal(r.prixRemise, 600);
});

verifier('anti-stress 10 € l’unité, offert aux abonnés', () => {
  const normal = calculerPrix({ prixOfficiel: 100, annee: 2027, date: '2027-03-15', quantiteAntiStress: 2 });
  const abonne = calculerPrix({ prixOfficiel: 100, annee: 2027, date: '2027-03-15', quantiteAntiStress: 2, abonne: true });
  assert.equal(normal.antiStressBrut, 2 * PRIX_ANTISTRESS);
  assert.equal(normal.prixFinal, normal.prixRemise + 20);
  assert.equal(abonne.antiStressPaye, 0);
  assert.equal(abonne.prixFinal, abonne.prixRemise);
});

verifier('prix officiel manquant : aucun prix fabriqué', () => {
  const r = calculerPrix({ prixOfficiel: null, annee: 2020, estPack: true });
  assert.equal(r.statut, 'prix-officiel-manquant');
  assert.equal(r.prixFinal, null);
});

verifier('pack : somme des composants puis remise', () => {
  const r = calculerPack({
    composants: [
      { id: 'a', prixOfficiel: 600, devise: 'EUR', annee: 2020 },
      { id: 'b', prixOfficiel: 400, devise: 'EUR', annee: 2026 }
    ],
    options: { date: '2027-03-15', quantiteAntiStress: 1 }
  });
  assert.equal(r.statut, 'ok');
  assert.equal(r.prixOfficiel, 1000);
  assert.equal(r.annee, 2020); // l'année la plus ancienne commande la décroissance
  assert.equal(r.prixRemise, 620);
  assert.equal(r.prixFinal, 630); // 620 + 10 € d'anti-stress
});

verifier('pack : refus des devises mixtes', () => {
  const r = calculerPack({
    composants: [
      { id: 'a', prixOfficiel: 600, devise: 'EUR', annee: 2020 },
      { id: 'b', prixOfficiel: 400, devise: 'USD', annee: 2026 }
    ]
  });
  assert.equal(r.statut, 'devises-mixtes');
  assert.equal(r.prixFinal, null);
});

verifier('calendrier 2027 complet (6 fenêtres)', () => {
  assert.equal(SAISONS_2027.length, 6);
});

console.log(`${tests} tests de prix réussis.`);
