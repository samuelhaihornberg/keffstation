// ===== KiffTech — composants des packs 2027 =====
// Ces fiches n'ont PAS de prix officiel vérifié localement.
// Le prix est renseigné par le flux Shopify/Impact généré dans data/prix-boutiques.json.
// Aucun prix barré ni remise n'est affiché tant que la source n'est pas vérifiée.

const composant = (id, marque, modele, rayon, description, manquants = []) => ({
  id,
  marque,
  modele,
  rayon,
  annee: 2027,
  dateSortie: null,
  description,
  prix: null,
  devise: 'EUR',
  sourcePrix: 'shopify',
  achetable: false,
  medias: { images: [], videos: [] },
  manquants: ['prix officiel à vérifier via Shopify/Impact', 'médias droits vérifiés à compléter', ...manquants],
  statutFiche: 'à compléter — non vendable tant que le prix et les médias ne sont pas vérifiés'
});

const antistress = (index) =>
  composant(
    `kifftech-antistress-${String(index).padStart(2, '0')}`,
    'KiffTech',
    `Cadeau anti-stress n°${index}`,
    'accessoires-gadgets',
    `Figurine anti-stress KiffTech, variante ${index} sur 10. Proposée à 10 € l'unité, offerte aux abonnés KiffStation.`,
    ['choix de la variante à confirmer au moment de la commande']
  );

export const PRODUITS_PACK = [
  composant('kifftech-casque-bluetooth-anc', 'KiffTech', 'Casque Bluetooth ANC', 'accessoires-gadgets', 'Casque sans fil à réduction de bruit active, compatible Android et iOS.'),
  composant('kifftech-clavier-bluetooth', 'KiffTech', 'Clavier Bluetooth universel', 'accessoires-gadgets', 'Clavier compact Bluetooth compatible Android, iOS, Windows, macOS et tablettes.'),
  composant('kifftech-souris-bluetooth', 'KiffTech', 'Souris Bluetooth silencieuse', 'accessoires-gadgets', 'Souris sans fil silencieuse compatible Android, iOS, Windows, macOS et tablettes.'),
  composant('sony-dualsense-ps5', 'Sony', 'Manette DualSense PS5 Bluetooth', 'jeux-video', 'Manette sans fil PlayStation 5 Bluetooth, compatible Android, iOS, PC, Mac et tablettes.'),
  composant('kifftech-porte-smartphone-magnetique', 'KiffTech', 'Porte-smartphone magnétique', 'accessoires-gadgets', 'Support magnétique pour smartphone, adapté aux usages mobiles et bureau.'),
  composant('kifftech-station-charge-magnetique-robot', 'KiffTech', 'Station de charge magnétique robot', 'accessoires-gadgets', 'Station de charge magnétique robotique pour smartphone et accessoires compatibles.'),
  ...Array.from({ length: 10 }, (_, i) => antistress(i + 1))
];
