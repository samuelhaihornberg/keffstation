// ===== KiffTech — définition des packs / bundles 2027 =====
// Les prix des composants sont résolus à l'exécution depuis le catalogue
// et le flux généré par data/prix-boutiques.json (Shopify / Impact).

export const PACKS = [
  {
    id: 'pack-mobile-essentiel-2027',
    nom: 'Pack Mobile Essentiel 2027',
    badge: 'PACK SPÉCIAL',
    description: 'Smartphone Android ou iOS au choix + casque Bluetooth ANC + clavier + souris + porte-smartphone + station de charge magnétique robot + manette PS5 Bluetooth + cadeau anti-stress au choix.',
    smartphones: [
      'apple-iphone-17e',
      'apple-iphone-16-pro',
      'samsung-galaxy-s26-ultra',
      'samsung-galaxy-s24-ultra',
      'samsung-galaxy-s23-ultra'
    ],
    composants: [
      'kifftech-casque-bluetooth-anc',
      'kifftech-clavier-bluetooth',
      'kifftech-souris-bluetooth',
      'kifftech-porte-smartphone-magnetique',
      'kifftech-station-charge-magnetique-robot',
      'sony-dualsense-ps5'
    ],
    antiStress: Array.from({ length: 10 }, (_, i) => `kifftech-antistress-${String(i + 1).padStart(2, '0')}`),
    quantiteAntiStress: 1,
    note: 'Anti-stress offert aux abonnés KiffStation. Remise pack -10 % appliquée après la meilleure remise année/saison, plafond global 60 %.'
  },
  {
    id: 'pack-gaming-mobile-2027',
    nom: 'Pack Gaming Mobile 2027',
    badge: 'BLACK FRIDAY / NOËL',
    description: 'Smartphone compatible + manette PS5 Bluetooth (Android, iOS, PC, Mac, tablettes) + casque Bluetooth ANC + cadeau anti-stress au choix.',
    smartphones: [
      'apple-iphone-17e',
      'samsung-galaxy-s26-ultra',
      'samsung-galaxy-s25-ultra'
    ],
    composants: [
      'sony-dualsense-ps5',
      'kifftech-casque-bluetooth-anc'
    ],
    antiStress: Array.from({ length: 10 }, (_, i) => `kifftech-antistress-${String(i + 1).padStart(2, '0')}`),
    quantiteAntiStress: 1,
    note: 'Pensé pour Black Friday, After Christmas et Happy New Year 2027.'
  }
];

export const ANTI_STRESS_PRIX_UNITAIRE = 10;
