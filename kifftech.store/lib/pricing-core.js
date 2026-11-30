// ===== KiffTech — moteur de prix 2027 =====
// Règle validée : la remise saisonnière REMPLACE la remise d'année
// (on garde la plus avantageuse), puis la remise pack -10 % s'applique.
// Plafond global : 60 %. Les prix non vérifiés ne sont jamais inventés.

export const TAUX_PAR_ANNEE_2027 = Object.freeze({
  2019: 30,
  2020: 28,
  2021: 26,
  2022: 24,
  2023: 21,
  2024: 18,
  2025: 15,
  2026: 12,
  2027: 10
});

// Fenêtres saisonnières. La date de fin est inclusive.
// Les heures ne sont pas utilisées : on compare des dates ISO (YYYY-MM-DD).
export const SAISONS_2027 = Object.freeze([
  {
    id: 'black-friday-2026',
    label: 'Black Friday 2026',
    debut: '2026-11-27',
    fin: '2026-11-30',
    taux: 30
  },
  {
    id: 'after-christmas-2026',
    label: 'After Christmas 2026',
    debut: '2026-12-26',
    fin: '2026-12-31',
    taux: 22
  },
  {
    id: 'happy-new-year-2027',
    label: 'Happy New Year 2027',
    debut: '2027-01-01',
    fin: '2027-01-15',
    taux: 18
  },
  {
    id: 'black-friday-2027',
    label: 'Black Friday 2027',
    debut: '2027-11-26',
    fin: '2027-11-29',
    taux: 30
  },
  {
    id: 'after-christmas-2027',
    label: 'After Christmas 2027',
    debut: '2027-12-26',
    fin: '2027-12-31',
    taux: 22
  },
  {
    id: 'happy-new-year-2028',
    label: 'Happy New Year 2028',
    debut: '2028-01-01',
    fin: '2028-01-15',
    taux: 18
  }
]);

export const REMISE_PACK = 10;
export const PRIX_ANTISTRESS = 10;
export const PLAFOND_GLOBAL = 60;

function arrondi2(valeur) {
  if (typeof valeur !== 'number' || !Number.isFinite(valeur)) return null;
  return Math.round(valeur * 100) / 100;
}

function normaliserDate(date) {
  if (date instanceof Date) return date.toISOString().slice(0, 10);
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);
  return null;
}

export function saisonActive(date = new Date()) {
  const jour = normaliserDate(date);
  if (!jour) return null;
  return SAISONS_2027.find((s) => jour >= s.debut && jour <= s.fin) || null;
}

/**
 * Calcule le prix d'un article ou d'un pack.
 * @param {object} options
 * @param {number|null} options.prixOfficiel prix public vérifié, dans la devise du pack
 * @param {number|null} options.annee année de sortie (décroissance technologique)
 * @param {Date|string} [options.date] date d'application de la saison
 * @param {boolean} [options.estPack] applique -10 % supplémentaires
 * @param {number} [options.quantiteAntiStress] nombre de cadeaux anti-stress
 * @param {boolean} [options.abonne] abonnement KiffStation actif -> anti-stress offert
 * @returns {object} détail du calcul, jamais de prix fabriqué si prixOfficiel est absent
 */
export function calculerPrix({
  prixOfficiel = null,
  annee = null,
  date = new Date(),
  estPack = false,
  quantiteAntiStress = 0,
  abonne = false
} = {}) {
  const officiel = arrondi2(prixOfficiel);
  const tauxAnnuel = TAUX_PAR_ANNEE_2027[Number(annee)] ?? null;
  const saison = saisonActive(date);
  const tauxSaison = saison ? saison.taux : 0;
  const tauxDeBase = Math.max(tauxAnnuel ?? 0, tauxSaison);
  const tauxPack = estPack ? REMISE_PACK : 0;
  const tauxTotal = Math.min(tauxDeBase + tauxPack, PLAFOND_GLOBAL);

  const quantite = Math.max(0, Number(quantiteAntiStress) || 0);
  const antiStressBrut = arrondi2(quantite * PRIX_ANTISTRESS);
  const antiStressPaye = abonne ? 0 : antiStressBrut;

  if (officiel === null) {
    return {
      statut: 'prix-officiel-manquant',
      prixOfficiel: null,
      tauxAnnuel,
      tauxSaison,
      saison: saison ? saison.id : null,
      tauxPack,
      tauxTotal,
      prixRemise: null,
      antiStressBrut,
      antiStressPaye,
      prixFinal: null
    };
  }

  const prixRemise = arrondi2(officiel * (1 - tauxTotal / 100));
  return {
    statut: 'ok',
    prixOfficiel: officiel,
    tauxAnnuel,
    tauxSaison,
    saison: saison ? saison.id : null,
    saisonLabel: saison ? saison.label : null,
    tauxPack,
    tauxTotal,
    prixRemise,
    antiStressBrut,
    antiStressPaye,
    prixFinal: arrondi2(prixRemise + antiStressPaye)
  };
}

/**
 * Calcule un pack à partir de ses composants.
 * Refuse de mélanger des devises : aucun total n'est fabriqué.
 */
export function calculerPack({ composants = [], options = {} } = {}) {
  const valides = composants.filter((c) => typeof c?.prixOfficiel === 'number' && Number.isFinite(c.prixOfficiel));
  const devises = [...new Set(valides.map((c) => c.devise).filter(Boolean))];
  if (valides.length !== composants.length || devises.length !== 1) {
    return {
      statut: valides.length !== composants.length ? 'prix-officiel-manquant' : 'devises-mixtes',
      prixOfficiel: null,
      prixFinal: null,
      manquants: composants.filter((c) => typeof c?.prixOfficiel !== 'number').map((c) => c.id),
      devises
    };
  }
  const prixOfficiel = arrondi2(valides.reduce((somme, c) => somme + c.prixOfficiel, 0));
  const annee = valides.reduce((min, c) => Math.min(min, Number(c.annee) || 2027), 2027);
  const resultat = calculerPrix({ ...options, prixOfficiel, annee, estPack: true });
  return { ...resultat, annee, devise: devises[0], composants: valides };
}
