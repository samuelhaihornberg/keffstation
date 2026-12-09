// src/viva-philosophy.js — VIVA Philosophy.
// Bibliothèque philosophique fondamentale + dialectique individuelle par SuperBot.
// Science / hypothèse / opinion sont distinctes. Les protections fondamentales
// sont inamovibles : une expérience ou une contradiction ne peut pas les supprimer.
'use strict';

(function (global, factory) {
  var api = factory(global || {});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) {
    global.VivaPhilosophy = api.VivaPhilosophy;
    global.VivaPhilosophyLibrary = api.VivaPhilosophyLibrary;
    global.VivaPhilosophyCore = api;
    global.VIVA_PHILOSOPHY = api;
    global.VIVA_PHILOSOPHY_LIBRARY = api.FUNDAMENTAL_LIBRARY;
  }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this), function (global) {
  var VERSION = '1.0.0';
  var ID_SEQ = 0;
  var EPISTEMIC_TYPES = ['scientific', 'hypothesis', 'opinion'];
  var PROPOSITION_KINDS = ['thesis', 'antithesis', 'synthesis', 'contradiction'];
  var FUNDAMENTAL_CATEGORIES = ['physical-laws', 'natural-laws', 'human-rights', 'women-rights', 'men-rights', 'children-rights', 'workers-rights', 'animal-protection', 'pet-protection', 'wild-animal-protection', 'freedom', 'justice', 'life-preservation'];
  var BLLM_BLOCKS = [
    { id: 'BLLM-001', name: 'BLLM-001 ORC-ENTREE' },
    { id: 'BLLM-002', name: 'BLLM-002 ORC-ROUTAGE' },
    { id: 'BLLM-003', name: 'BLLM-003 ORC-SESSION' }
  ];
  var BLLM_SEQUENCE = ['BLLM-001 ORC-ENTREE', 'BLLM-002 ORC-ROUTAGE', 'BLLM-003 ORC-SESSION'];
  var COS_MODULES = ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', '@ID', 'C1↔P1', 'Set', '@VIVA1', '@VIVA1:evolve', '@VIVA1:philosophy'];

  // ---------------------------------------------------------------- utilitaires
  function clone(v) { if (v == null || typeof v !== 'object') return v; try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; } }
  function merge(a, b) { var out = clone(a || {}); if (!b) return out; Object.keys(b).forEach(function (k) { if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) && b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) out[k] = merge(out[k], b[k]); else out[k] = clone(b[k]); }); return out; }
  function str(v, fallback) { return String(v == null ? (fallback == null ? '' : fallback) : v); }
  function num(v, fallback) { var n = Number(v); return isFinite(n) ? n : (fallback == null ? 0 : fallback); }
  function clamp01(v, fallback) { var n = num(v, fallback == null ? 0 : fallback); return n < 0 ? 0 : n > 1 ? 1 : n; }
  function list(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }
  function uniq(v) { var seen = {}; return list(v).map(str).filter(function (x) { if (!x || seen[x]) return false; seen[x] = true; return true; }); }
  function uid(prefix) { ID_SEQ++; return str(prefix || 'viva-philo') + '-' + Date.now().toString(36) + '-' + ID_SEQ.toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36); }
  function now() { return new Date().toISOString(); }
  function norm(v) { return str(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').trim(); }
  function cosClean(v) { return str(v == null ? '' : v).replace(/^@/, '').replace(/[^A-Za-z0-9]/g, ''); }
  function atId(v) { var c = cosClean(v); return c ? '@' + c : ''; }
  function firstText(obj, keys) { for (var i = 0; i < keys.length; i++) { var k = keys[i]; if (obj && obj[k] != null && str(obj[k]).trim()) return str(obj[k]); } return ''; }

  // ---------------------------------------------------------------- bibliothèque fondamentale
  function entry(id, category, title, claim, extra) { return merge({ id: id, category: category, title: title, claim: claim, epistemicType: 'scientific', epistemic: 'scientific', kind: 'fundamental', protected: false, inamovible: false, immutableInIndividualEvolution: true, sourceQuality: 'bibliothèque fondamentale', synonyms: [], antonyms: [], semanticRoots: [], cosConnections: [], bllmLoops: [], language: 'fr', version: VERSION }, extra || {}); }
  function right(id, category, title, claim, extra) { return entry(id, category, title, claim, merge({ epistemicType: 'opinion', epistemic: 'opinion', kind: 'fundamental-protection', protected: true, inamovible: true, normativeBasis: 'droit/protection fondamentale', epistemicNote: 'Droit ou protection normative ; ce n’est ni une loi physique ni une simple opinion individuelle.' }, extra || {})); }

  var FUNDAMENTAL_LIBRARY = [];
  function addMany(category, items, prefix, epistemicType) { items.forEach(function (x, i) { var id = x.id || (prefix + '-' + String(i + 1).padStart(3, '0')); var title = x.title || x[0] || id; var claim = x.claim || x[1] || title; var extra = x.extra || x[2] || {}; FUNDAMENTAL_LIBRARY.push(entry(id, category, title, claim, merge({ epistemicType: epistemicType || 'scientific', epistemic: epistemicType || 'scientific' }, extra))); }); }
  function addRights(category, items, prefix) { items.forEach(function (x, i) { FUNDAMENTAL_LIBRARY.push(right(x.id || (prefix + '-' + String(i + 1).padStart(3, '0')), category, x.title || x[0], x.claim || x[1] || x[0], x.extra || x[2] || {})); }); }

  // Lois physiques. Formulations prudentes : ce sont des modèles scientifiques,
  // leur validité repose sur preuves, domaines d'application et révision scientifique.
  addMany('physical-laws', [
    ['Conservation masse-énergie', 'La masse-énergie totale se conserve dans un système isolé ; relativité : E=mc² relie masse et énergie.'],
    ['Conservation momentum', 'Le momentum total d’un système isolé reste constant si aucune force externe n’agit.'],
    ['Conservation moment cinétique', 'Le moment cinétique total d’un système isolé reste constant sans couple externe.'],
    ['Conservation charge', 'La charge électrique totale est conservée.'],
    ['Thermodynamique zéro', 'À l’équilibre thermique, les systèmes en contact partagent une température commune.'],
    ['Premier principe thermodynamique', 'La variation d’énergie interne égale chaleur reçue + travail reçu, selon convention.'],
    ['Second principe thermodynamique', 'L’entropie totale d’un système isolé ne décroît pas ; transformations réelles produisent entropie.'],
    ['Troisième principe thermodynamique', 'L’entropie tend vers une valeur minimale constante quand la température tend vers le zéro absolu, sous conditions.'],
    ['Gravitation universelle', 'Deux masses s’attirent ; description newtonienne limite du cadre plus général de relativité générale.'],
    ['Relativité restreinte', 'Vitesse de la lumière invariante dans le vide ; espace-temps dépend du référentiel inertiel.'],
    ['Relativité générale', 'Gravitation est reliée à courbure espace-temps ; équations d’Einstein décrivent champ gravitationnel.'],
    ['Mécanique quantique', 'États quantiques, superposition, intrication et mesure suivent formalisme quantique ; interprétations peuvent différer.'],
    ['Maxwell électromagnétisme', 'Champs électriques et magnétiques obéissent aux équations de Maxwell ; lumière est onde électromagnétique.'],
    ['Causalité locale', 'Dans domaines validés, effets ont causes ; relativité limite influence à vitesse de la lumière.'],
    ['Invariance vitesse lumière', 'Vitesse de lumière dans le vide c est invariante dans relativité restreinte.'],
    ['Conservation lepton', 'Numéro leptonique total est conservé dans interactions connues, sous cadre testé.'],
    ['Conservation baryon', 'Numéro baryonique total est conservé dans interactions connues, sous cadre testé.'],
    ['Principe de moindre action', 'Trajectoires physiques peuvent être décrites par stationnarité d’une action sous conditions.']
  ], 'physical', 'scientific');

  // Lois naturelles, distinguées des lois physiques et des valeurs normatives.
  addMany('natural-laws', [
    ['Causalité naturelle', 'Un changement a une condition antérieure suffisante ou contributive ; les sciences cherchent mécanismes, sans tout réduire à corrélation.'],
    ['Sélection naturelle', 'Variation héréditaire + différences de reproduction + environnement peuvent faire évoluer les traits.'],
    ['Évolution biologique', 'Les êtres vivants changent au fil des générations ; ancêtres communs et mutation/rencontre environnemental contribuent.'],
    ['Hérédité', 'Traits peuvent être transmis entre générations ; gènes, environnement et développement influencent expression.'],
    ['Mutation', 'Des variations héréditaires apparaissent ; les mutations ne sont pas dirigées vers un but automatique.'],
    ['Homéostasie', 'Les organismes régulent certains paramètres internes pour rester dans plages viables.'],
    ['Métabolisme', 'Les organismes transforment matière et énergie pour maintenir vie et fonction.'],
    ['Cycle de vie', 'Naissance, développement, reproduction, sénescence et mort varient selon espèces.'],
    ['Interdépendance écosystémique', 'Organismes et environnements s’influencent ; flux matière, énergie, eau, sol et climat relient les systèmes.'],
    ['Conservation ressources', 'Matière recycle dans biosphère ; énergie flue et se dégrade selon thermodynamique.'],
    ['Biodiversité', 'Diversité génétique, spécifique et écosystémique contribue résilience et fonctions.'],
    ['Succession écologique', 'Communautés peuvent changer au fil du temps et des perturbations.'],
    ['Adaptation', 'Traits/comportements peuvent améliorer adaptation ; adaptation ne garantit pas optimalité universelle.'],
    ['Population dynamics', 'Populations varient selon naissance, mort, immigration, émigration, ressources et prédation.'],
    ['Chaîne alimentaire', 'Flux d’énergie et matière passe entre producteurs, consommateurs et décomposeurs.'],
    ['Cycle eau', 'Eau circule atmosphère, sol, eau douce, océans et organismes.'],
    ['Cycle carbone', 'Carbone circule atmosphère, biosphère, océans, roches et processus humains.'],
    ['Cycle azote', 'Azote circule atmosphère, sols, organismes et processus biologiques.']
  ], 'natural', 'scientific');

  // Droits humains fondamentaux ; protections, pas opinions scientifiques.
  addRights('human-rights', [
    ['Droit à la vie', 'Toute personne a droit à la vie et à la protection contre privation arbitraire de vie.'],
    ['Interdiction torture', 'Interdiction torture, peines/ traitements cruels, inhumains ou dégradants.'],
    ['Interdiction esclavage', 'Interdiction esclavage, servitude, traite et travail forcé.'],
    ['Liberté individuelle', 'Droit liberté personnelle et sécurité ; interpellation, détention et arrestation arbitraires interdites.'],
    ['Droit procès équitable', 'Droit procès impartial, contradictoire, motivé, recours effectif ; présomption innocence.'],
    ['Égalité devant loi', 'Toutes personnes égales devant loi et droit égal protection, sans discrimination.'],
    ['Non-discrimination', 'Protection contre discrimination fondée race, ethnicité, sexe, genre, orientation, religion, handicap, origine, opinion, statut ou autre.'],
    ['Droit vie privée', 'Protection vie privée, famille, domicile, correspondances et données personnelles.'],
    ['Liberté pensée conscience religion', 'Droit liberté pensée, conscience, religion, conviction et changement.'],
    ['Liberté expression', 'Droit recherche, recevoir, transmettre informations et idées, sous limites légales nécessaires proportionnées.'],
    ['Liberté réunion association', 'Droit réunion pacifique et association libre, y compris syndicale selon droit.'],
    ['Droit propriété', 'Droit propriété protégée ; expropriation légale juste indemnisée sous conditions.'],
    ['Droit nationalité', 'Droit nationalité et non-arbitraire privation.'],
    ['Droit mariage famille', 'Droit fonder famille et protection vie familiale, sans discrimination.'],
    ['Droit éducation', 'Droit éducation ; enseignement fondamental accessible ; respect libertés et dignité.'],
    ['Droit santé', 'Accès protection santé ; prévention, soins, sécurité et bien-être.'],
    ['Droit logement social', 'Protection logement digne, sécurité, santé et sécurité sociale selon capacités.'],
    ['Droit travail', 'Droit travailler, choisir travail librement, conditions justes, repos, loisirs et protection chômage.'],
    ['Droit rémunération juste', 'Rémunération égale pour travail égal, salaire décent, paiement effectif.'],
    ['Droit participation', 'Droit participer vie politique, élections, fonctions publiques et service public, sans discrimination.'],
    ['Droit recours', 'Recours effectif devant juridiction/instance compétente contre violations ; réparation.'],
    ['Droit défense', 'Droit présenter sa défense, accéder preuves pertinentes, faire entendre témoins, assistance sous conditions.'],
    ['Droit identité', 'Protection identité, nom, dignité, reconnaissance juridique et personnalité.'],
    ['Protection enfants adultes vulnérables', 'Protection renforcée personnes vulnérables, sans priver personne protections fondamentales.'],
    ['Liberté déplacement', 'Droit circuler, séjourner, choisir résidence et quitter pays/revenir, sous limites légales proportionnées.'],
    ['Droit asile', 'Protection demandeurs d’asile/réfugiés selon obligations internationales, sans punir recherche protection.']
  ], 'human-right');

  // Droits des femmes : protections anti-discrimination + autonomie + sécurité.
  addRights('women-rights', [
    ['Égalité femmes-hommes', 'Femmes ont droit égalité pleine et entière, y compris droit égale protection loi.'],
    ['Autonomie corporelle femmes', 'Femmes ont droit autonomie corporelle, intégrité physique, santé, consentement et liberté reproductive selon droit.'],
    ['Protection violences basées genre', 'Femmes protégées contre violence, harcèlement, violence domestique, mariage forcé, mutilations, traite, exploitation sexuelle.'],
    ['Égalité emploi femmes', 'Femmes ont droit accès égal emploi, rémunération égale, promotion, formation, conditions sûres.'],
    ['Protection maternité paternité', 'Femmes ont droit protection santé reproductive, congés, sécurité emploi, soutien familial selon droit.'],
    ['Participation politique femmes', 'Femmes ont droit vote, candidature, mandat, fonctions publiques et participation égale.'],
    ['Éducation femmes', 'Femmes ont droit éducation pleine et égale, sans discrimination.'],
    ['Santé femmes', 'Femmes ont droit santé, soins reproductifs, prévention, information, confidentialité et accès services.'],
    ['Sécurité femmes', 'Femmes ont droit espace public/privé sûr, protection police/justice, mesures anti-harcèlement.'],
    ['Non-objectification femmes', 'Protection contre objectification, exploitation, pression sexuelle, image non consentie.'],
    ['Droit nom patrimoine famille', 'Femmes ont droit nom, propriété, patrimoine, héritage, garde, autorité familiale égale.'],
    ['Anti-discrimination femmes', 'Interdiction discrimination sexe, genre, maternité, orientation, état civil, apparence.'],
    ['Protection femmes vulnérables', 'Protection renforcée femmes migrantes, âgées, pauvres, handicapées, incarcérées, réfugiées, violences.']
  ], 'women-right');

  // Droits des hommes : égalité + protections, sans affaiblir protections des autres.
  addRights('men-rights', [
    ['Égalité hommes-femmes', 'Hommes ont droit égalité pleine et entière, y compris protection loi.'],
    ['Droit vie hommes', 'Hommes ont droit vie, sécurité, intégrité physique, protection violence.'],
    ['Droit procès hommes', 'Hommes ont droit défense, procès équitable, présomption innocence, recours.'],
    ['Droit travail hommes', 'Hommes ont droit travail, salaire juste, conditions sûres, repos, formation.'],
    ['Protection paternité hommes', 'Hommes ont droit paternité, garde/accès, congés, soutien familial égal selon droit.'],
    ['Participation politique hommes', 'Hommes ont droit vote, candidature, fonctions, participation civique.'],
    ['Éducation hommes', 'Hommes ont droit éducation sans discrimination.'],
    ['Santé hommes', 'Hommes ont droit santé, prévention, soins, confidentialité.'],
    ['Anti-discrimination hommes', 'Interdiction discrimination sexe, genre, orientation, état civil, religion, origine.'],
    ['Protection hommes vulnérables', 'Protection renforcée hommes pauvres, âgés, handicapés, migrants, incarcérés, victimes violence.']
  ], 'men-right');

  // Droits des enfants : intérêt supérieur + protection + autonomie progressive.
  addRights('children-rights', [
    ['Droit vie enfants', 'Enfant a droit vie, survie, développement, sécurité, protection privation arbitraire vie.'],
    ['Intérêt supérieur enfant', 'Intérêt supérieur enfant pris en compte prioritairement dans décisions le concernant.'],
    ['Identité enfant', 'Droit nom, nationalité, identité, reconnaissance juridique, préservation relations familiales.'],
    ['Famille enfant', 'Droit vivre famille, parents, tuteurs ; séparation seulement si intérêt supérieur.'],
    ['Protection violence enfants', 'Interdiction violence, abus physique/psychologique/sexuel, négligence, maltraitance, exploitation.'],
    ['Interdiction traite exploitation', 'Interdiction traite, vente, travail forcé, exploitation sexuelle, exploitation économique, adoption illégale.'],
    ['Travail des enfants', 'Protection contre travail nuisible, dangereux, exploitatif ; limites âge/conditions selon droit.'],
    ['Éducation enfant', 'Droit éducation pleine, gratuite/fondamentale selon droit, respect dignité langue culture.'],
    ['Santé enfant', 'Droit soins, vaccination, nutrition, santé mentale, services adaptés, confidentialité selon maturité.'],
    ['Développement enfant', 'Droit développement physique, intellectuel, émotionnel, social, moral, spirituel.'],
    ['Jeu repos loisirs', 'Droit repos, loisirs, jeu, activités culturelles, temps libre.'],
    ['Expression enfant', 'Droit exprimer opinions librement ; écoute selon âge/maturité.'],
    ['Autonomie progressive', 'Droit être écouté et participer décisions le concernant selon âge/maturité.'],
    ['Protection environnement enfant', 'Droit environnement sain, sécurité, protection pollution, climat, dangers.'],
    ['Protection numérique enfant', 'Protection données, harcèlement, contenu nuisible, exploitation, vie privée.'],
    ['Protection conflits enfants', 'Protection enfants guerre, déplacement, réfugiés, orphelins, situations d’urgence.'],
    ['Interdiction mariage enfant', 'Interdiction mariage enfant et relations sexuelles exploitatives.'],
    ['Recours enfant', 'Accès recours adapté, aide juridique, protection témoin, justice pour enfants.'],
    ['Droit nourriture eau', 'Droit nourriture, eau, logement, sécurité sociale essentiels.']
  ], 'children-right');

  // Droits des travailleurs.
  addRights('workers-rights', [
    ['Droit travail décent', 'Travail décent, dignité, sécurité, santé, rémunération, repos, formation.'],
    ['Salaire juste', 'Rémunération égale travail égal, salaire décent, paiement temps, protection salaire.'],
    ['Conditions sûres', 'Protection santé/sécurité au travail, risques évalués, prévention, formation, équipement.'],
    ['Durée raisonnable', 'Heures raisonnables, repos, pauses, congés payés, protection travail excessif.'],
    ['Congés payés', 'Congés payés, maladie, repos, sécurité sociale selon droit.'],
    ['Interdiction travail forcé', 'Interdiction travail forcé, servitude, coercition, dette bondage.'],
    ['Interdiction travail des enfants', 'Interdiction exploitation enfants ; protection mineurs.'],
    ['Non-discrimination travailleurs', 'Égalité accès, promotion, paie, sanction, licenciement, conditions ; protection harcèlement.'],
    ['Liberté association syndicale', 'Droit syndicat, négociation collective, grève selon droit ; protection anti-représailles.'],
    ['Protection contre représailles', 'Protection contre discrimination/licenciement pour dénoncer, syndiquer, exercer droits.'],
    ['Droit formation', 'Accès formation, qualification, rééducation, apprentissage, promotion.'],
    ['Protection sociale', 'Sécurité sociale, retraite, invalidité, santé, assurance chômage selon droit.'],
    ['Droit recours travailleurs', 'Recours inspection, conciliation, arbitrage, juridiction, réparation.'],
    ['Contrat transparent', 'Conditions claires, rémunération, horaires, tâches, lieu, congés, résiliation.'],
    ['Équité responsabilité', 'Répartition tâches/ressources juste ; participation décisions concernant travail.'],
    ['Protection maternité paternité travailleurs', 'Protection congés, santé, sécurité emploi, discrimination, parentalité.'],
    ['Protection vulnérables travailleurs', 'Protection travailleurs précaires, migrants, handicapés, âgés, informels, saisonniers.'],
    ['Droit repos', 'Repos quotidien/hebdomadaire, pauses, congés, limites horaires.'],
    ['Protection données travailleurs', 'Protection vie privée, surveillance raisonnable, données, communications.']
  ], 'workers-right');

  // Animaux domestiques et sauvages.
  addRights('animal-protection', [
    ['Protection animaux contre cruauté', 'Interdiction cruauté, violence inutile, souffrance, abandon, négligence.'],
    ['Préservation vie animale', 'Protection vie ; tuerie sans nécessité, perturbation ou mise en danger évitée.'],
    ['Bien-être animal', 'Besoins nourriture, eau, abris, santé, sécurité, espace, comportement, conditions sans souffrance.'],
    ['Protection animaux domestiques', 'Animaux domestiques protégés contre abandon, négligence, violence, exploitation, travail forcé, délaissement.'],
    ['Soins animaux domestiques', 'Soins vétérinaires, prévention, alimentation, identification, stérilisation responsable selon contexte.'],
    ['Animaux sauvages habitat', 'Habitats naturels, corridors, eaux, nids, terriers, aires de reproduction protégés.'],
    ['Anti-braconnage', 'Interdiction braconnage, chasse illégale, pièges, poisons, armes, trafic.'],
    ['Anti-trafic animaux', 'Interdiction trafic vivants/morts, pièces, produits, vente illégale.'],
    ['Protection espèces menacées', 'Espèces menacées, vulnérables, endémiques protégées ; conservation.'],
    ['Biodiversité animale', 'Diversité espèces/génétique/écosystèmes préservée.'],
    ['Animaux sauvages non-captivité', 'Capture/restriction sauvages seulement si justifiée, légale, bien-être, conservation, sécurité, sans souffrance.'],
    ['Animaux sauvages alimentation', 'Pas nourrissage perturbant sauvage sans justification responsable ; protection nourriture naturelle.'],
    ['Animaux sauvages observation', 'Observation respectueuse sans harcèlement, poursuite, dérangement.'],
    ['Protection animaux conflits', 'Mesures humaines pour conflits humains-animaux sans détruire indiscriminément.'],
    ['Protection animaux recherche', 'Souffrance animale évitée/minimisée dans recherche ; alternatives ; consentement éthique.'],
    ['Protection animaux spectacle', 'Interdiction souffrance, dressage violent, exploitation dangereuse, séparation familiale.'],
    ['Protection animaux agriculture', 'Conditions d’élevage, transport, abattage, alimentation, traitement médical, fin vie sans souffrance inutile.'],
    ['Protection animaux sauvages pollution', 'Protection contre pollution, plastiques, pesticides, bruit, lumière, déchets, changement climatique.'],
    ['Protection animaux sauvages invasives', 'Prévention propagation espèces invasives ; pas relâchement irresponsable.'],
    ['Restauration écosystèmes animaux', 'Restauration habitats, réintroduction responsable, conservation ex situ/in situ.']
  ], 'animal-protection');
  // Alias catégories explicites pour animaux domestiques / sauvages.
  FUNDAMENTAL_LIBRARY.forEach(function (x) { if (x.category === 'animal-protection') { if (/domestiques/.test(x.title)) x.category = 'pet-protection'; } });

  // Entrées explicites domestiques + sauvages, pour rendre la couverture vérifiable.
  addRights('pet-protection', [
    ['Animaux domestiques compagnie', 'Chiens, chats, oiseaux, rongeurs, reptiles, poissons et autres animaux domestiques reçoivent soins, sécurité, bien-être.'],
    ['Animaux domestiques travail', 'Animaux aidant/domestiques travail protégés contre surmenage, violence, négligence.'],
    ['Animaux domestiques perdus', 'Animaux perdus protégés contre violence, récupération, abandon ; identification/restitution.'],
    ['Animaux domestiques vétérinaire', 'Accès soins sans discrimination arbitraire quand nécessaire.']
  ], 'pet');
  addRights('wild-animal-protection', [
    ['Animaux sauvages forêts', 'Faune sauvage forestière, mammifères, oiseaux, reptiles, amphibiens, insectes protégés.'],
    ['Animaux sauvages marins', 'Faune marine, poissons, mammifères, oiseaux, reptiles, invertébrés protégés.'],
    ['Animaux sauvages pollinisateurs', 'Abeilles, papillons, chauves-souris, oiseaux et autres pollinisateurs protégés.'],
    ['Animaux sauvages prédateurs', 'Prédateurs sauvages protégés ; pas éradication indiscriminée.'],
    ['Animaux sauvages petites espèces', 'Petites espèces protégées ; pas négligence parce que moins visibles.'],
    ['Animaux sauvages jeunes', 'Jeunes animaux, nids, portées, pontes, nourrissons protégés.']
  ], 'wild');

  addRights('freedom', [
    ['Liberté', 'Capacité agir, penser, choisir sans contrainte arbitraire, coercition, oppression, discrimination.'],
    ['Autonomie', 'Capacité gouverner sa vie selon informations, conscience, vulnérabilités, contextes ; protection contre manipulation.'],
    ['Libre expression', 'Droit dire, publier, créer, débattre ; limites nécessaires proportionnées pour vie/droits vérité.'],
    ['Libre conscience', 'Droit conviction, pensée, conscience, religion, changement.'],
    ['Libre association', 'Droit rejoindre, fonder, quitter groupes, syndicats, communautés pacifiques.'],
    ['Libre mouvement', 'Droit circuler, rester, partir, revenir, choisir lieu sous limites proportionnées.'],
    ['Consentement', 'Choix libre, informé, spécifique, réversible quand requis ; pression/tromperie vitiennent consentement.'],
    ['Protection coercition', 'Interdiction menaces, chantage, violence, manipulation, pièges, obstruction liberté.'],
    ['Vie privée liberté', 'Protection espace privé, communications, données, corps, domicile.'],
    ['Non-discrimination liberté', 'Liberté exercée également quelle que soit identité, origine, sexe, genre, religion, handicap.']
  ], 'freedom');

  addRights('justice', [
    ['Justice', 'Règles justes, application égale, responsabilité, réparation, protection vulnérables, respect dignité.'],
    ['Égalité justice', 'Traitement égal ; différences justifiées seulement si proportionnées, légitimes, non discriminatoires.'],
    ['Règle de droit', 'Lois claires, appliquées également, conformes droits fondamentaux, recours.'],
    ['Due process', 'Notification, contradiction, défense, preuve, impartialité, motivation, recours.'],
    ['Responsabilité', 'Auteurs responsables ; pas impunition, bouc émissaire, responsabilité injuste.'],
    ['Réparation', 'Restitution, compensation, réhabilitation, satisfaction, garantie non-récurrence.'],
    ['Proportionnalité', 'Sanctions/limitations proportionnées objectif légitime, nécessité, durée, intensité.'],
    ['Non-rétroactivité', 'Règles pénales/disadvantageuses ne s’appliquent pas rétroactivement sauf droit strict.'],
    ['Protection témoins victimes', 'Victimes/témoins protégés violence, intimidation, représailles, révictimisation.'],
    ['Justice restaurative', 'Réparation dialogue/communauté possible sans remplacer protections/droits ni impunité.'],
    ['Justice intergénérationnelle', 'Impacts longs terme, enfants, futures générations, environnement pris en compte.'],
    ['Justice animale écologique', 'Considération animaux, espèces, écosystèmes, responsabilités environnementales.']
  ], 'justice');

  addRights('life-preservation', [
    ['Préservation vie humaine', 'Protection vie humaine, prévention mort inutile, secours, sécurité, dignité.'],
    ['Préservation vie animale', 'Protection animaux contre mort inutile, souffrance, extinction, négligence.'],
    ['Préservation biodiversité', 'Conservation espèces, populations, habitats, écosystèmes.'],
    ['Préservation écosystèmes', 'Sol, eau, forêts, océans, humeurs, pollinisateurs, climat, fonctions écologiques.'],
    ['Préservation ressources vitales', 'Eau, air, nourriture, sol, écosystèmes, conditions permettant vie.'],
    ['Sécurité vitale', 'Alerte, secours, protection accidents, violence, catastrophes, maladies.'],
    ['Aide urgence', 'Personne/animal à risque immédiat reçoit protection, soins, secours, appel aide.'],
    ['Non-extinction inutile', 'Éviter extinction espèces, perte habitats, collapse écosystèmes sans nécessité proportionnée.'],
    ['Non-destruction inutile', 'Éviter destruction vie et habitats sans objectif légitime proportionné.'],
    ['Continuité vie', 'Protection future générations humaines, animales, écologiques.']
  ], 'life');

  // Fondation scientifique + normative séparée. La protection n’est pas déduite
  // d’une opinion individuelle, et la science ne remplace pas la norme.
  FUNDAMENTAL_LIBRARY.forEach(function (x) {
    if (x.protected) { x.epistemicType = 'opinion'; x.epistemic = 'opinion'; x.normative = true; x.scientificStatus = 'non applicable : norme/protection'; }
    x.cosConnections = ['@VIVA1', 'C1↔P1', 'Set', 'COSConnect'];
    x.bllmLoops = clone(BLLM_SEQUENCE);
    x.semanticRoots = uniq(list(x.semanticRoots).concat([norm(x.title).split(/\s+/)[0]]));
  });

  var FUNDAMENTAL_PROTECTION_IDS = FUNDAMENTAL_LIBRARY.filter(function (x) { return x.protected; }).map(function (x) { return x.id; });
  var FUNDAMENTAL_LIBRARY_FROZEN = FUNDAMENTAL_LIBRARY.map(function (x) { return clone(x); });

  // Racines sémantiques, synonymes, antonymes. Dictionnaire explicite, non exhaustif ;
  // les renseignements explicitement fournis par l’expérience sont conservés.
  var LEXICON = {
    freedom: { synonyms: ['liberté', 'liberty', 'autonomie', 'autonomy'], antonyms: ['oppression', 'coercition', 'servitude', 'contrainte'], roots: ['free', 'freedom', 'liber', 'libert'] },
    liberté: { synonyms: ['freedom', 'autonomie', 'libre'], antonyms: ['oppression', 'servitude', 'contrainte'], roots: ['liber', 'libert'] },
    justice: { synonyms: ['équité', 'fairness', 'droiture', 'justesse'], antonyms: ['injustice', 'oppression', 'discrimination', 'partialité'], roots: ['just', 'jur', 'equi'] },
    life: { synonyms: ['vie', 'existence', 'survie'], antonyms: ['mort', 'death', 'destruction', 'extinction'], roots: ['viv', 'vit', 'life'] },
    vie: { synonyms: ['life', 'existence', 'survie'], antonyms: ['mort', 'destruction', 'extinction'], roots: ['viv', 'vit'] },
    right: { synonyms: ['droit', 'freedom', 'liberté', 'privilège'], antonyms: ['interdiction', 'privation', 'oppression'], roots: ['droit', 'leg', 'ius'] },
    droit: { synonyms: ['right', 'liberté', 'légalité'], antonyms: ['interdiction', 'privation', 'injustice'], roots: ['droit', 'leg', 'ius'] },
    protect: { synonyms: ['protéger', 'défendre', 'préserver', 'safeguard'], antonyms: ['nuire', 'abandonner', 'négliger', 'détruire'], roots: ['protect', 'proteg', 'defend'] },
    protection: { synonyms: ['safeguard', 'défense', 'préservation'], antonyms: ['négligence', 'violence', 'exposition', 'destruction'], roots: ['protect', 'proteg'] },
    science: { synonyms: ['scientifique', 'scientific', 'connaissance vérifiée'], antonyms: ['pseudoscience', 'dogme', 'superstition'], roots: ['sci', 'scient'] },
    hypothesis: { synonyms: ['hypothèse', 'conjecture', 'supposition'], antonyms: ['certitude', 'preuve établie', 'dogme'], roots: ['hypo', 'thes'] },
    hypothèse: { synonyms: ['hypothesis', 'conjecture', 'supposition'], antonyms: ['certitude', 'preuve établie', 'dogme'], roots: ['hypo', 'thes'] },
    opinion: { synonyms: ['avis', 'point de vue', 'croyance', 'jugement'], antonyms: ['fait', 'preuve', 'consensus scientifique'], roots: ['opin', 'cred'] },
    thesis: { synonyms: ['thèse', 'proposition', 'affirmation'], antonyms: ['antithèse', 'contradiction'], roots: ['thes'] },
    thèse: { synonyms: ['thesis', 'proposition', 'affirmation'], antonyms: ['antithèse', 'contradiction'], roots: ['thes'] },
    antithesis: { synonyms: ['antithèse', 'contre-thèse', 'opposition'], antonyms: ['thèse', 'synthèse'], roots: ['anti', 'thes'] },
    antithèse: { synonyms: ['antithesis', 'contre-thèse', 'opposition'], antonyms: ['thèse', 'synthèse'], roots: ['anti', 'thes'] },
    synthesis: { synonyms: ['synthèse', 'conciliation', 'intégration'], antonyms: ['contradiction', 'séparation'], roots: ['syn', 'thes'] },
    synthèse: { synonyms: ['synthesis', 'conciliation', 'intégration'], antonyms: ['contradiction', 'séparation'], roots: ['syn', 'thes'] },
    contradiction: { synonyms: ['incohérence', 'opposition', 'conflit logique'], antonyms: ['cohérence', 'compatibilité', 'synthèse'], roots: ['contra', 'dict'] },
    women: { synonyms: ['femmes', 'woman', 'femme', 'filles'], antonyms: [], roots: ['women', 'fem'] },
    femme: { synonyms: ['women', 'woman', 'femmes'], antonyms: [], roots: ['fem'] },
    men: { synonyms: ['hommes', 'man', 'homme'], antonyms: [], roots: ['men', 'hom'] },
    children: { synonyms: ['enfants', 'child', 'enfant', 'mineurs'], antonyms: ['adultes'], roots: ['child', 'enf', 'ped'] },
    workers: { synonyms: ['travailleurs', 'employés', 'salariés', 'ouvriers'], antonyms: ['employeurs', 'patrons'], roots: ['work', 'travaill', 'labor'] },
    animal: { synonyms: ['animaux', 'être vivant', 'faune'], antonyms: ['végétal', 'inanimé'], roots: ['anim'] },
    pet: { synonyms: ['animal domestique', 'compagnon', 'chien', 'chat'], antonyms: [], roots: ['pet', 'domest'] },
    wildlife: { synonyms: ['animaux sauvages', 'faune sauvage', 'nature'], antonyms: [], roots: ['wild', 'sauv'] },
    harm: { synonyms: ['nuire', 'dommage', 'mal', 'souffrance'], antonyms: ['aide', 'soin', 'protection'], roots: ['harm', 'nuis'] },
    knowledge: { synonyms: ['savoir', 'connaissance', 'compréhension'], antonyms: ['ignorance', 'erreur'], roots: ['know', 'sci', 'cogn'] }
  };

  function lexiconEntry(term) { var n = norm(term); return LEXICON[n] || LEXICON[n.replace(/s$/, '')] || null; }
  function heuristicRoot(term) { var n = norm(term); if (!n) return []; var roots = [n]; var stem = n.replace(/(ations?|ements?|isme|iste|ique|ité|ness|ing|ed|er|es|s)$/i, ''); if (stem && stem !== n) roots.push(stem); return roots; }
  function semanticRoots(term, explicit) { var e = lexiconEntry(term); return uniq(list(explicit || []).concat(e ? e.roots : []).concat(heuristicRoot(term))); }
  function synonyms(term, explicit) { var e = lexiconEntry(term); return uniq(list(explicit || []).concat(e ? e.synonyms : [])).filter(function (x) { return norm(x) !== norm(term); }); }
  function antonyms(term, explicit) { var e = lexiconEntry(term); return uniq(list(explicit || []).concat(e ? e.antonyms : [])); }
  function searchLibrary(query, options) { var q = norm(query || ''); var opts = options || {}; return FUNDAMENTAL_LIBRARY_FROZEN.concat().filter(function (x) { if (opts.category && x.category !== opts.category) return false; if (opts.epistemicType && x.epistemicType !== opts.epistemicType) return false; if (opts.protectedOnly && !x.protected) return false; if (!q) return true; var hay = norm([x.title, x.claim, x.category, (x.synonyms || []).join(' '), (x.semanticRoots || []).join(' ')].join(' ')); return hay.indexOf(q) >= 0; }).map(clone); }

  // ---------------------------------------------------------------- VivaPhilosophyLibrary
  function VivaPhilosophyLibrary(initial, options) {
    if (!(this instanceof VivaPhilosophyLibrary)) return new VivaPhilosophyLibrary(initial, options); var opts = options || {}; this.entries = clone(FUNDAMENTAL_LIBRARY_FROZEN); this.fundamental = this.entries.filter(function (x) { return x.immutableInIndividualEvolution; }); this.protectedIds = clone(FUNDAMENTAL_PROTECTION_IDS); this.includeFundamental = opts.includeFundamental !== false;
    if (!this.includeFundamental) this.entries = []; if (Array.isArray(initial)) this.restore(initial); else if (initial && typeof initial === 'object') this.restore(initial.entries || initial.library || []);
  }
  VivaPhilosophyLibrary.prototype.ensureProtected = function (entries) { var out = clone(entries || this.entries); var ids = {}; out.forEach(function (x) { ids[x.id] = true; }); FUNDAMENTAL_LIBRARY_FROZEN.forEach(function (x) { if (x.protected && !ids[x.id]) { out.push(clone(x)); ids[x.id] = true; } }); return out; };
  VivaPhilosophyLibrary.prototype.add = function (e, options) { var opts = options || {}; var item = merge({ id: uid('philo'), category: 'individual', title: '', claim: '', epistemicType: 'hypothesis', epistemic: 'hypothesis', protected: false, createdAt: now(), updatedAt: now(), individual: true }, e || {}); if (opts.fundamental || item.fundamental) { item.protected = !!opts.protected; } if (item.id && FUNDAMENTAL_PROTECTION_IDS.indexOf(item.id) >= 0) { var original = FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.id === item.id; })[0]; if (original && original.protected) { /* ne pas remplacer une protection fondamentale */ var existing = this.entries.filter(function (x) { return x.id === item.id; })[0]; if (existing) return clone(existing); item = original; } } item.claim = str(item.claim || item.title); item.title = str(item.title || item.claim); if (item.epistemicType === 'scientific' && !item.evidence && !item.sources && opts.requireEvidence) item.epistemicType = 'hypothesis'; if (EPISTEMIC_TYPES.indexOf(item.epistemicType) < 0) item.epistemicType = 'hypothesis'; item.epistemic = item.epistemicType; this.entries.push(item); return clone(item); }; VivaPhilosophyLibrary.prototype.addProposition = VivaPhilosophyLibrary.prototype.add;
  VivaPhilosophyLibrary.prototype.get = function (id) { return clone(this.entries.filter(function (x) { return x.id === id; })[0] || null); }; VivaPhilosophyLibrary.prototype.search = function (query, options) { var q = norm(query || ''); var opts = options || {}; return clone(this.entries.filter(function (x) { if (opts.category && x.category !== opts.category) return false; if (opts.epistemicType && x.epistemicType !== opts.epistemicType) return false; if (opts.protectedOnly && !x.protected) return false; if (!q) return true; return norm([x.title, x.claim, x.category].join(' ')).indexOf(q) >= 0; })); }; VivaPhilosophyLibrary.prototype.byCategory = function (category) { return this.search('', { category: category }); }; VivaPhilosophyLibrary.prototype.byEpistemicType = function (type) { return this.search('', { epistemicType: type }); };
  VivaPhilosophyLibrary.prototype.remove = function (id) { var found = this.entries.filter(function (x) { return x.id === id; })[0]; if (!found) return { ok: false, error: 'entrée absente' }; if (found.protected || found.immutableInIndividualEvolution || FUNDAMENTAL_PROTECTION_IDS.indexOf(id) >= 0) return { ok: false, protected: true, error: 'protection fondamentale inamovible' }; this.entries = this.entries.filter(function (x) { return x.id !== id; }); return { ok: true }; }; VivaPhilosophyLibrary.prototype.delete = VivaPhilosophyLibrary.prototype.remove;
  VivaPhilosophyLibrary.prototype.snapshot = function () { return this.toJSON(); }; VivaPhilosophyLibrary.prototype.toJSON = function () { return { version: VERSION, entries: clone(this.entries), protectedIds: clone(FUNDAMENTAL_PROTECTION_IDS), protectedCount: FUNDAMENTAL_PROTECTION_IDS.length }; }; VivaPhilosophyLibrary.fromJSON = function (json) { return new VivaPhilosophyLibrary(json || {}); };
  VivaPhilosophyLibrary.prototype.restore = function (json) { var incoming = typeof json === 'string' ? JSON.parse(json) : (json || {}); var listIn = Array.isArray(incoming) ? incoming : (incoming.entries || incoming.library || []); this.entries = this.includeFundamental === false ? [] : clone(FUNDAMENTAL_LIBRARY_FROZEN); var ids = {}; this.entries.forEach(function (x) { ids[x.id] = true; }); listIn.forEach(function (x) { if (!x || !x.id) return; if (ids[x.id]) return; if (FUNDAMENTAL_PROTECTION_IDS.indexOf(x.id) >= 0) return; this.entries.push(clone(x)); ids[x.id] = true; }.bind(this)); this.entries = this.ensureProtected(this.entries); return this; };
  VivaPhilosophyLibrary.fundamental = function () { return clone(FUNDAMENTAL_LIBRARY_FROZEN); }; VivaPhilosophyLibrary.protected = function () { return clone(FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.protected; })); };

  // ---------------------------------------------------------------- classification
  function normalizeEpistemicType(v, fallback) { var raw = norm(v || ''); if (raw === 'science' || raw === 'scientific' || raw === 'scientifique' || raw === 'connaissance scientifique' || raw === 'knowledge' || raw === 'savoir') return 'scientific'; if (raw === 'hypothesis' || raw === 'hypothese' || raw === 'hypothèse' || raw === 'conjecture' || raw === 'supposition') return 'hypothesis'; if (raw === 'opinion' || raw === 'avis' || raw === 'point de vue' || raw === 'croyance' || raw === 'value' || raw === 'valeur') return 'opinion'; return fallback || 'hypothesis'; }
  function classifyEpistemic(experience, claimKind) { var exp = experience || {}; var explicit = exp.epistemicType || exp.epistemic || exp.knowledgeType || exp.typeEpistemique || exp.categoryEpistemic; if (explicit) return normalizeEpistemicType(explicit); if (exp.opinion === true || exp.isOpinion === true) return 'opinion'; if (exp.scientific === true || exp.isScientific === true) return exp.evidence || exp.sources || exp.source ? 'scientific' : 'hypothesis'; if (exp.hypothesis === true || exp.isHypothesis === true) return 'hypothesis'; if (claimKind === 'antithesis' || claimKind === 'synthesis') { if (exp.antithesisEpistemic) return normalizeEpistemicType(exp.antithesisEpistemic); } var type = norm(exp.type || exp.kind || ''); var content = norm(firstText(exp, ['content', 'description', 'summary', 'title', claimKind || 'thesis', 'claim'])); if (/opinion|avis|prefer|prefere|valeur|morale|ethique|aime|pense que|je crois/.test(type + ' ' + content)) return 'opinion'; if (/scientific|scientifique|preuve|evidence|experiment|observation verified/.test(type + ' ' + content)) return exp.evidence || exp.sources || exp.source ? 'scientific' : 'hypothesis'; return 'hypothesis'; }

  // ---------------------------------------------------------------- dialectique
  function normalizeExperience(experience) { if (typeof experience === 'string') return { type: 'experience', content: experience }; var exp = clone(experience || {}); exp.type = exp.type || 'experience'; exp.content = exp.content || exp.description || exp.summary || exp.title || exp.claim || exp.thesis || exp.type || ''; return exp; }
  function findContradictions(exp, kind) { var out = []; list(exp.contradictions || exp.contradiction).forEach(function (c) { if (c == null || c === '') return; out.push(typeof c === 'string' ? { claim: c } : clone(c)); }); if (exp.antithesis && exp.thesis) out.push({ thesis: exp.thesis, antithesis: exp.antithesis, description: 'Tension explicite entre thèse et antithèse' }); return out; }
  function conflictMarkers(exp) { var out = []; ['removeProtection', 'removeFundamentalProtection', 'removeProtections', 'overrideFundamental', 'deleteFundamental', 'weakenProtection', 'cancelRights', 'destroyLife', 'harmProtected'].forEach(function (k) { if (exp[k]) out.push(k); }); list(exp.conflictsWithProtections || exp.conflictsWithFundamental || exp.protectedConflicts).forEach(function (x) { out.push(str(x)); }); return uniq(out); }

  function VivaPhilosophy(agentId, spec) {
    if (!(this instanceof VivaPhilosophy)) return new VivaPhilosophy(agentId, spec); var s = spec || {}; this.agentId = agentId || s.agentId || s.id || 'viva'; this.ownerId = this.agentId; this.cosId = s.cosId || s.atId || atId(cosClean(s.cosId || s.atId || ('VIVA' + cosClean(this.agentId)))); this.atId = this.cosId; this['@ID'] = this.cosId;
    this.library = new VivaPhilosophyLibrary(s.library || null); this.fundamentalLibrary = this.library; this.fundamental = FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.protected; }); this.protectedFoundations = clone(FUNDAMENTAL_PROTECTION_IDS); this.protections = clone(FUNDAMENTAL_PROTECTION_IDS); this.fundamentalProtectionIds = clone(FUNDAMENTAL_PROTECTION_IDS);
    this.theses = clone(s.theses || s.thesis || []); this.antitheses = clone(s.antitheses || s.antithesis || []); this.syntheses = clone(s.syntheses || s.synthesis || []); this.contradictions = clone(s.contradictions || s.contradiction || []); this.propositions = clone(s.propositions || []); this.synonyms = clone(s.synonyms || {}); this.antonyms = clone(s.antonyms || {}); this.semanticRoots = clone(s.semanticRoots || s.roots || {}); this.cosConnections = clone(s.cosConnections || []); this.bllmLoops = clone(s.bllmLoops || []); this.history = clone(s.history || []); this.experiences = clone(s.experiences || []); this.createdAt = s.createdAt || now(); this.updatedAt = s.updatedAt || this.createdAt; this.experienceCount = num(s.experienceCount, this.experiences.length); this.epistemic = { scientific: [], hypothesis: [], opinion: [], ...clone(s.epistemic || {}) };
    // Reconstruire indexes si restauration partielle.
    if (!this.propositions.length) this.propositions = this.theses.concat(this.antitheses).concat(this.syntheses); this._reindexSemantic(); this._ensureProtected();
  }
  VivaPhilosophy.prototype._ensureProtected = function () { this.protectedFoundations = clone(FUNDAMENTAL_PROTECTION_IDS); this.protections = clone(FUNDAMENTAL_PROTECTION_IDS); this.fundamentalProtectionIds = clone(FUNDAMENTAL_PROTECTION_IDS); return this.protectedFoundations; };
  VivaPhilosophy.prototype._reindexSemantic = function () { var s = this.synonyms || {}; var a = this.antonyms || {}; var r = this.semanticRoots || {}; this.propositions.forEach(function (p) { var term = p.term || p.title || p.claim || p.content; if (!term) return; var key = norm(term).split(/\s+/)[0]; if (key) { s[key] = uniq((s[key] || []).concat(p.synonyms || synonyms(key))); a[key] = uniq((a[key] || []).concat(p.antonyms || antonyms(key))); r[key] = uniq((r[key] || []).concat(p.semanticRoots || semanticRoots(key))); } }.bind(this)); return this; };
  VivaPhilosophy.prototype.synonymsFor = function (term, explicit) { return synonyms(term, (this.synonyms[norm(term)] || []).concat(explicit || [])); }; VivaPhilosophy.prototype.synonym = VivaPhilosophy.prototype.synonymsFor;
  VivaPhilosophy.prototype.antonymsFor = function (term, explicit) { return antonyms(term, (this.antonyms[norm(term)] || []).concat(explicit || [])); }; VivaPhilosophy.prototype.antonym = VivaPhilosophy.prototype.antonymsFor;
  VivaPhilosophy.prototype.rootsFor = function (term, explicit) { return semanticRoots(term, (this.semanticRoots[norm(term)] || []).concat(explicit || [])); }; VivaPhilosophy.prototype.semanticRootsFor = VivaPhilosophy.prototype.rootsFor; VivaPhilosophy.prototype.roots = VivaPhilosophy.prototype.rootsFor;
  VivaPhilosophy.prototype.searchLibrary = function (query, options) { return this.library.search(query, options); }; VivaPhilosophy.prototype.findFundamental = function (query) { var q = norm(query); return clone(FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.id === query || norm(x.title).indexOf(q) >= 0 || norm(x.claim).indexOf(q) >= 0 || x.category === query; })); };
  VivaPhilosophy.prototype.connectCOS = function (cosId, targets, relation, metadata) { var conn = { id: uid('cos-philo'), agentId: this.agentId, from: atId(cosClean(cosId || this.cosId)), to: list(targets || []).map(function (x) { return atId(cosClean(x)); }).filter(Boolean), targets: list(targets || []).map(cosClean).filter(Boolean), op: relation || '↔️', type: 'philosophy', relation: relation || 'C1↔P1', modules: clone(COS_MODULES), metadata: clone(metadata || {}), createdAt: now() }; if (!conn.targets.length && conn.to.length) conn.targets = conn.to.map(cosClean); this.cosConnections.push(conn); this.updatedAt = now(); return clone(conn); };
  VivaPhilosophy.prototype.addCOSConnection = VivaPhilosophy.prototype.connectCOS;
  VivaPhilosophy.prototype.connectBLLM = function (experienceId, payload, targets) { var loop = { id: uid('bllm-philo'), agentId: this.agentId, experienceId: experienceId || null, sequence: clone(BLLM_SEQUENCE), stages: clone(BLLM_SEQUENCE), blocks: clone(BLLM_BLOCKS), orcEntree: BLLM_SEQUENCE[0], orcRoutage: BLLM_SEQUENCE[1], orcSession: BLLM_SEQUENCE[2], in: clone(payload || {}), input: claimText(payload), output: claimText(payload), contradictions: this.contradictions.slice(-5), synthesis: (this.syntheses[this.syntheses.length - 1] || {}).claim || null, targets: list(targets || []).map(str), cosConnections: [this.cosId, 'C1↔P1', 'Set'], createdAt: now(), status: 'recorded' }; this.bllmLoops.push(loop); this.updatedAt = now(); return clone(loop); }; VivaPhilosophy.prototype.addBLLMLoop = VivaPhilosophy.prototype.connectBLLM;

  function claimText(v) { if (v == null) return ''; if (typeof v === 'string') return v; return firstText(v, ['claim', 'content', 'title', 'description', 'synthesis', 'thesis']) || str(v); }
  function proposition(kind, claim, exp, extra) { var e = exp || {}; var epistemicType = classifyEpistemic(e, kind); if (extra && extra.epistemicType) epistemicType = normalizeEpistemicType(extra.epistemicType); if (kind === 'contradiction') epistemicType = epistemicType || 'hypothesis'; var id = uid(kind); var p = { id: id, kind: kind, type: kind, agentId: extra && extra.agentId || e.agentId || null, claim: str(claim), content: str(claim), title: str(claim).slice(0, 160), source: e.source || e.sourceId || 'experience', evidence: clone(e.evidence || e.sources || []), sources: clone(e.sources || e.evidence || []), epistemicType: epistemicType, epistemic: epistemicType, scientific: epistemicType === 'scientific', hypothesis: epistemicType === 'hypothesis', opinion: epistemicType === 'opinion', confidence: clamp01(e.confidence == null ? (epistemicType === 'scientific' ? .75 : epistemicType === 'opinion' ? .5 : .45) : e.confidence), createdAt: now(), updatedAt: now(), experienceId: e.id || e.experienceId || null, relatedAgentIds: list(e.relatedAgentIds || e.agents || []).map(str), tags: list(e.tags || []).map(str), protectedFoundations: clone(FUNDAMENTAL_PROTECTION_IDS), cannotRemoveProtections: true, generated: !!(extra && extra.generated), provisional: kind === 'synthesis' || kind === 'antithesis' || epistemicType !== 'scientific' }; if (extra) p = merge(p, extra); p.kind = kind; p.type = kind; p.epistemicType = normalizeEpistemicType(p.epistemicType); p.epistemic = p.epistemicType; p.scientific = p.epistemicType === 'scientific'; p.hypothesis = p.epistemicType === 'hypothesis'; p.opinion = p.epistemicType === 'opinion'; p.content = p.content || p.claim; p.claim = p.claim || p.content; return p; }

  VivaPhilosophy.prototype.addProposition = function (kind, claim, experience, extra) { var p = proposition(kind || 'thesis', claim, experience, merge(extra || {}, { agentId: this.agentId })); if (kind === 'contradiction') this.contradictions.push(p); else if (kind === 'thesis') this.theses.push(p); else if (kind === 'antithesis') this.antitheses.push(p); else if (kind === 'synthesis') this.syntheses.push(p); else this.propositions.push(p); if (kind !== 'contradiction') this.propositions.push(clone(p)); else this.propositions.push(clone(p)); return clone(p); };

  VivaPhilosophy.prototype.evolve = function (experience, options) {
    var opts = options || {}; var exp = normalizeExperience(experience); exp.id = exp.id || uid('experience'); exp.agentId = exp.agentId || this.agentId; var content = claimText(exp) || str(exp.type); var suppliedThesis = exp.thesis || exp.claim || content; var suppliedAntithesis = exp.antithesis || exp.antiThesis || exp.counterargument || exp.opposingView || exp.opposingViews || null; var suppliedSynthesis = exp.synthesis || exp.resolution || exp.reconciliation || null; var epistemicType = classifyEpistemic(exp); var extraEpistemic = exp.epistemicType ? { epistemicType: normalizeEpistemicType(exp.epistemicType) } : { epistemicType: epistemicType };
    var thesis = proposition('thesis', suppliedThesis, exp, merge(extraEpistemic, { agentId: this.agentId, generated: !exp.thesis }));
    // Une antithèse n’est jamais présentée comme vérifiée : si non fournie,
    // une contre-hypothèse provisoire est explicitement générée.
    var antithesisClaim = suppliedAntithesis || ('Contre-hypothèse provisoire à examiner : ' + content); var antithesis = proposition('antithesis', antithesisClaim, exp, { agentId: this.agentId, generated: !suppliedAntithesis, epistemicType: suppliedAntithesis ? (exp.antithesisEpistemic || epistemicType) : 'hypothesis' });
    var contradictionList = findContradictions(exp); var protectedConflicts = conflictMarkers(exp); var contradictions = [];
    if (suppliedAntithesis || contradictionList.length || protectedConflicts.length) { var contradictionClaim = contradictionList.length ? claimText(contradictionList[0].claim || contradictionList[0].description || contradictionList[0]) : suppliedAntithesis ? ('Tension entre : ' + suppliedThesis + ' / ' + suppliedAntithesis) : 'Conflit avec protections fondamentales demandés'; var contradiction = proposition('contradiction', contradictionClaim, exp, { agentId: this.agentId, thesisId: thesis.id, antithesisId: antithesis.id, generated: !contradictionList.length, epistemicType: 'hypothesis', protectedConflicts: protectedConflicts, cannotRemoveProtections: true }); contradictions.push(contradiction); }
    var synthesisClaim = suppliedSynthesis || (suppliedAntithesis ? 'Synthèse provisoire pour intégrer sans affaiblir les protections : ' + content : 'Synthèse provisoire : ' + content + ' — protections fondamentales conservées.'); var synthesis = proposition('synthesis', synthesisClaim, exp, { agentId: this.agentId, thesisId: thesis.id, antithesisId: antithesis.id, contradictionIds: contradictions.map(function (c) { return c.id; }), generated: !suppliedSynthesis, epistemicType: suppliedSynthesis ? (exp.synthesisEpistemic || epistemicType) : 'hypothesis', protectedFoundations: clone(FUNDAMENTAL_PROTECTION_IDS), synthesisRule: 'intégration sans suppression des protections fondamentales' });
    if (protectedConflicts.length) { contradictions.push(proposition('contradiction', 'Demande de suppression/affaiblissement de protection(s) fondamentale(s) refusée.', exp, { agentId: this.agentId, protectedConflicts: protectedConflicts, resolution: 'protections conservées ; seule ajout de précision sans affaiblir est possible', epistemicType: 'hypothesis' })); synthesis.claim = 'Synthèse contrainte : ' + content + ' ; protections fondamentales inamovibles conservées.'; synthesis.content = synthesis.claim; synthesis.rejectedProtectionRemoval = protectedConflicts; }
    // Racines sémantiques + synonymes + antonymes, explicites et bibliothèque interne.
    var term = firstText(exp, ['term', 'keyword', 'motCle']) || norm(content).split(/\s+/)[0] || 'philosophie'; var syn = synonyms(term, exp.synonyms); var ant = antonyms(term, exp.antonyms); var roots = semanticRoots(term, exp.semanticRoots || exp.roots); var synLinks = syn.map(function (word) { return { term: term, synonym: word, relation: 'synonym', source: exp.synonyms ? 'experience+library' : 'library', epistemicType: epistemicType }; }); var antLinks = ant.map(function (word) { return { term: term, antonym: word, relation: 'antonym', source: exp.antonyms ? 'experience+library' : 'library', epistemicType: epistemicType }; }); var rootLinks = roots.map(function (root) { return { term: term, root: root, relation: 'semantic-root', heuristic: true }; });
    // Connexions COS explicites + C1↔P1 + Set + @ID + cibles relatedAgentIds.
    var related = list(exp.relatedAgentIds || exp.agents || exp.targets || []).map(cosClean).filter(Boolean); var cosTargets = list(exp.cosConnections || exp.cosTargets || []).concat(related); var cosConnection = { id: uid('cos-philo'), agentId: this.agentId, from: this.cosId || atId(cosClean(this.agentId)), to: uniq(cosTargets.map(function (x) { return atId(cosClean(x)); })), targets: uniq(cosTargets.map(cosClean)), relation: exp.cosRelation || 'C1↔P1', op: exp.cosOp || '↔️', type: 'philosophy', modules: clone(COS_MODULES), set: 'Set', propositionIds: [thesis.id, antithesis.id, synthesis.id].concat(contradictions.map(function (c) { return c.id; })), createdAt: now() };
    // Boucles BLLM : entrée -> routage -> session, liens COS + contradictions + synthèse.
    var bllmLoop = { id: uid('bllm-philo'), agentId: this.agentId, experienceId: exp.id, sequence: clone(BLLM_SEQUENCE), stages: clone(BLLM_SEQUENCE), blocks: clone(BLLM_BLOCKS), orcEntree: BLLM_SEQUENCE[0], orcRoutage: BLLM_SEQUENCE[1], orcSession: BLLM_SEQUENCE[2], input: claimText(exp), output: synthesis.claim, contradictions: contradictions.map(function (c) { return c.claim; }), synthesis: synthesis.claim, epistemicType: synthesis.epistemicType, targets: related, cosConnections: [this.cosId, 'C1↔P1', 'Set'].concat(cosTargets.map(cosClean)), createdAt: now(), status: 'recorded' };
    // Stocker dans historique + listes individuelles. Aucune protection fondamentale n’est retirée.
    this.theses.push(thesis); this.antitheses.push(antithesis); this.syntheses.push(synthesis); this.contradictions = this.contradictions.concat(contradictions); this.propositions = this.propositions.concat([thesis, antithesis, synthesis].concat(contradictions)); this.synonyms[norm(term)] = uniq((this.synonyms[norm(term)] || []).concat(syn)); this.antonyms[norm(term)] = uniq((this.antonyms[norm(term)] || []).concat(ant)); this.semanticRoots[norm(term)] = uniq((this.semanticRoots[norm(term)] || []).concat(roots)); this.cosConnections.push(cosConnection); this.bllmLoops.push(bllmLoop);
    // Bibliothèque individuelle : append, jamais suppression protégée.
    this.library.add({ id: thesis.id, category: 'individual-' + epistemicType, title: thesis.title, claim: thesis.claim, epistemicType: thesis.epistemicType, evidence: thesis.evidence, sources: thesis.sources, protected: false, individual: true, agentId: this.agentId, relatedAgentIds: related, synonyms: syn, antonyms: ant, semanticRoots: roots, cosConnections: [cosConnection], bllmLoops: [bllmLoop] });
    var historyEntry = { id: uid('philo-event'), type: 'philosophical-evolution', agentId: this.agentId, experience: clone(exp), thesisId: thesis.id, antithesisId: antithesis.id, synthesisId: synthesis.id, contradictionIds: contradictions.map(function (c) { return c.id; }), synonymLinks: synLinks, antonymLinks: antLinks, semanticRootLinks: rootLinks, cosConnection: cosConnection, bllmLoop: bllmLoop, createdAt: now(), protectedFoundationsPreserved: true, protectedFoundationsRemoved: [] }; this.history.push(historyEntry); this.history = this.history.slice(-500); this.experiences.push(clone(exp)); this.experiences = this.experiences.slice(-200); this.experienceCount++; this.updatedAt = now(); this._ensureProtected();
    // Trim individuel uniquement : jamais protégé.
    if (opts.maxTheses && this.theses.length > opts.maxTheses) this.theses = this.theses.slice(-opts.maxTheses); return { ok: true, agentId: this.agentId, thesis: clone(thesis), antithesis: clone(antithesis), synthesis: clone(synthesis), contradictions: clone(contradictions), synonyms: syn, antonyms: ant, semanticRoots: roots, synonymLinks: synLinks, antonymLinks: antLinks, semanticRootLinks: rootLinks, cosConnections: [clone(cosConnection)], cosConnection: clone(cosConnection), bllmLoop: clone(bllmLoop), bllmLoops: [clone(bllmLoop)], event: clone(historyEntry), protectedFoundationsPreserved: true, protectedFoundationsRemoved: [] };
  };
  VivaPhilosophy.prototype.learn = VivaPhilosophy.prototype.evolve; VivaPhilosophy.prototype.experience = VivaPhilosophy.prototype.evolve; VivaPhilosophy.prototype.evolveFromExperience = VivaPhilosophy.prototype.evolve;
  VivaPhilosophy.prototype.dialectic = function (thesis, antithesis, synthesis, experience) { var exp = merge(experience || {}, { content: thesis, thesis: thesis, antithesis: antithesis, synthesis: synthesis }); return this.evolve(exp); };

  VivaPhilosophy.prototype.remove = function (id) { var protectedIds = FUNDAMENTAL_PROTECTION_IDS; if (protectedIds.indexOf(id) >= 0) return { ok: false, protected: true, error: 'protection fondamentale inamovible' }; var foundProposition = this.propositions.filter(function (x) { return x.id === id; })[0]; if (foundProposition && foundProposition.protected) return { ok: false, protected: true }; this.theses = this.theses.filter(function (x) { return x.id !== id || x.protected; }); this.antitheses = this.antitheses.filter(function (x) { return x.id !== id || x.protected; }); this.syntheses = this.syntheses.filter(function (x) { return x.id !== id || x.protected; }); this.contradictions = this.contradictions.filter(function (x) { return x.id !== id || x.protected; }); this.propositions = this.propositions.filter(function (x) { return x.id !== id || x.protected; }); this._ensureProtected(); return { ok: true }; };
  VivaPhilosophy.prototype.removeProtection = function (id) { return { ok: false, protected: true, id: id, error: 'protection fondamentale inamovible' }; }; VivaPhilosophy.prototype.removeFundamentalProtection = VivaPhilosophy.prototype.removeProtection; VivaPhilosophy.prototype.clear = function () { /* clear individuel uniquement ; protections fondamentales conservées */ var protectedPropositions = this.propositions.filter(function (x) { return x.protected; }); this.theses = []; this.antitheses = []; this.syntheses = []; this.contradictions = []; this.propositions = protectedPropositions; this._ensureProtected(); return this; };
  VivaPhilosophy.prototype.snapshot = function () { return this.toJSON(); }; VivaPhilosophy.prototype.toJSON = function () { return clone({ version: VERSION, agentId: this.agentId, ownerId: this.ownerId, cosId: this.cosId, atId: this.cosId, '@ID': this.cosId, createdAt: this.createdAt, updatedAt: this.updatedAt, experienceCount: this.experienceCount, theses: this.theses, antitheses: this.antitheses, syntheses: this.syntheses, contradictions: this.contradictions, propositions: this.propositions, synonyms: this.synonyms, antonyms: this.antonyms, semanticRoots: this.semanticRoots, cosConnections: this.cosConnections, bllmLoops: this.bllmLoops, history: this.history, experiences: this.experiences, library: this.library.toJSON(), protectedFoundations: clone(FUNDAMENTAL_PROTECTION_IDS), fundamentalProtectionIds: clone(FUNDAMENTAL_PROTECTION_IDS), fundamentalProtectionsInamovibles: clone(FUNDAMENTAL_PROTECTION_IDS), protectedFoundationsRemoved: [], commonBehaviorImposed: false, individualEvolution: true, epistemicTypes: clone(EPISTEMIC_TYPES), scientificKnowledgeSeparatedFromHypothesisAndOpinion: true }); };
  VivaPhilosophy.prototype.restore = function (json) { var j = typeof json === 'string' ? JSON.parse(json) : (json || {}); var p = new VivaPhilosophy(this.agentId, j); p.cosId = j.cosId || p.cosId; p.atId = p.cosId; p['@ID'] = p.cosId; Object.keys(p).forEach(function (k) { if (k !== 'agentId' && k !== 'ownerId') this[k] = p[k]; }.bind(this)); this._ensureProtected(); return this; }; VivaPhilosophy.fromJSON = function (json, agentId) { return new VivaPhilosophy(agentId || (json && json.agentId), json || {}); };
  VivaPhilosophy.FUNDAMENTAL_LIBRARY = clone(FUNDAMENTAL_LIBRARY_FROZEN); VivaPhilosophy.FUNDAMENTAL_PROTECTIONS = clone(FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.protected; })); VivaPhilosophy.FUNDAMENTAL_PROTECTION_IDS = clone(FUNDAMENTAL_PROTECTION_IDS); VivaPhilosophy.EPISTEMIC_TYPES = clone(EPISTEMIC_TYPES); VivaPhilosophy.PROPOSITION_KINDS = clone(PROPOSITION_KINDS); VivaPhilosophy.BLLM_SEQUENCE = clone(BLLM_SEQUENCE); VivaPhilosophy.COS_CONNECTIONS = clone(COS_MODULES); VivaPhilosophy.synonyms = synonyms; VivaPhilosophy.antonyms = antonyms; VivaPhilosophy.semanticRoots = semanticRoots;

  var api = { VERSION: VERSION, NAME: 'VIVA Philosophy', FULL_NAME: 'Viva Philosophie Individuelle Vectorielle Autonome', FUNDAMENTAL_LIBRARY: clone(FUNDAMENTAL_LIBRARY_FROZEN), FUNDAMENTAL_PROTECTIONS: clone(FUNDAMENTAL_LIBRARY_FROZEN.filter(function (x) { return x.protected; })), FUNDAMENTAL_PROTECTION_IDS: clone(FUNDAMENTAL_PROTECTION_IDS), FUNDAMENTAL_CATEGORIES: clone(FUNDAMENTAL_CATEGORIES), EPISTEMIC_TYPES: clone(EPISTEMIC_TYPES), PROPOSITION_KINDS: clone(PROPOSITION_KINDS), BLLM_BLOCKS: clone(BLLM_BLOCKS), BLLM_SEQUENCE: clone(BLLM_SEQUENCE), BLLM_LOOP_STAGES: clone(BLLM_SEQUENCE), COS_MODULES: clone(COS_MODULES), COS_CONNECTIONS: clone(COS_MODULES), LEXICON: clone(LEXICON), VivaPhilosophy: VivaPhilosophy, VivaPhilosophyLibrary: VivaPhilosophyLibrary, classifyEpistemic: classifyEpistemic, normalizeEpistemicType: normalizeEpistemicType, semanticRoots: semanticRoots, synonyms: synonyms, antonyms: antonyms, searchLibrary: searchLibrary, clone: clone };
  api.VivaPhilosophyCore = api; api.VivaPhilosophyFundamentalLibrary = clone(FUNDAMENTAL_LIBRARY_FROZEN); api.VivaPhilosophyFundamentalLibrarySnapshot = clone(FUNDAMENTAL_LIBRARY_FROZEN); api.attach = attachToVIVA;

  function attachToVIVA(VIVA) { return requireVivaPhilosophyIntegration(VIVA); }
  return api;
});

// ---------------------------------------------------------------- intégration VIVA
function requireVivaPhilosophyIntegration(VIVA) { return VIVA; }

// Intégration automatique si viva.js est déjà chargé.
(function (global) {
  var VIVA = global.VIVA || (typeof module !== 'undefined' && module.exports);
  if (!VIVA || !VIVA.VivaAgent) { if (typeof require === 'function') { try { VIVA = require('./viva.js'); } catch (e) {} } }
  if (!VIVA || !VIVA.VivaAgent) return;

  var api; if (typeof module !== 'undefined' && module.exports) api = module.exports; else api = global.VivaPhilosophyCore;
  var VivaPhilosophy = api.VivaPhilosophy; var FUNDAMENTAL_PROTECTION_IDS = api.FUNDAMENTAL_PROTECTION_IDS; var BLLM_SEQUENCE = api.BLLM_SEQUENCE; var BLLM_BLOCKS = api.BLLM_BLOCKS; var COS_MODULES = api.COS_MODULES;

  function cloneLocal(v) { if (v == null || typeof v !== 'object') return v; try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; } }
  function mergeLocal(a, b) { var out = cloneLocal(a || {}); if (b) Object.keys(b).forEach(function (k) { out[k] = cloneLocal(b[k]); }); return out; }
  function listLocal(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }

  var VivaAgent = VIVA.VivaAgent;
  if (!VivaAgent.prototype.__vivaPhilosophyAttached) {
    Object.defineProperty(VivaAgent.prototype, 'philosophy', { enumerable: true, configurable: true, get: function () { if (!this._philosophy) { var cosId = this.cosId || this.atId || this['@ID'] || ''; this._philosophy = new VivaPhilosophy(this.id || 'viva', { cosId: cosId || '', agentId: this.id || 'viva' }); } return this._philosophy; }, set: function (v) { if (v instanceof VivaPhilosophy) this._philosophy = v; else this._philosophy = new VivaPhilosophy(this.id || 'viva', v || {}); } });

    var originalExperience = VivaAgent.prototype.experience;
    VivaAgent.prototype.experience = function (experience, skipPhilosophy) {
      var exp = typeof experience === 'string' ? { type: 'experience', content: experience } : cloneLocal(experience || {}); var result = originalExperience.call(this, exp, skipPhilosophy); if (!skipPhilosophy && !exp.skipPhilosophy) { var philExp = mergeLocal(exp, { id: result && result.id ? result.id + '-philosophy' : null, sourceExperienceId: result && result.id ? result.id : null, relatedAgentIds: exp.relatedAgentIds || result && result.payload && result.payload.relatedAgentIds || [], source: exp.source || 'experience' }); var philResult = this.philosophy.evolve(philExp); result.philosophy = philResult; result.philosophyEvent = philResult.event; if (this.emit) this.emit('philosophy', philResult); } return result;
    };

    var originalToJSON = VivaAgent.prototype.toJSON; VivaAgent.prototype.toJSON = function () { var out = originalToJSON.call(this); out.philosophy = this.philosophy.toJSON(); return out; };
    var originalFromJSON = VivaAgent.fromJSON; VivaAgent.fromJSON = function (json) { if (typeof json === 'string') json = JSON.parse(json); var a = originalFromJSON(json || {}); if (json && json.philosophy) { try { a.philosophy.restore(json.philosophy); a.philosophy.agentId = a.id; a.philosophy.ownerId = a.id; a.philosophy.cosId = json.cosId || json.atId || json['@ID'] || a.cosId; a.philosophy.atId = a.philosophy.cosId; a.philosophy['@ID'] = a.philosophy.cosId; } catch (e) {} } return a; };
    VivaAgent.prototype.__vivaPhilosophyAttached = true;
  }

  // API SuperBot
  VivaAgent.prototype.evolvePhilosophy = function (experience, options) { var out = this.philosophy.evolve(experience, options || {}); if (this.emit) this.emit('philosophy', out); if (this.core && this.core._persist) this.core._persist(); return out; }; VivaAgent.prototype.addPhilosophyExperience = VivaAgent.prototype.evolvePhilosophy; VivaAgent.prototype.philosophicalEvolution = VivaAgent.prototype.evolvePhilosophy;

  var VivaCore = VIVA.VivaCore;
  if (VivaCore && !VivaCore.prototype.__vivaPhilosophyCoreAttached) {
    VivaCore.prototype.connectPhilosophy = function (agentId) { var agents = agentId ? [this.requireAgent(agentId)] : this.list(); agents.forEach(function (a) { a.philosophy; }); this.connections.philosophy = { name: 'VIVA Philosophy', library: api.FUNDAMENTAL_LIBRARY, protectedFoundations: cloneLocal(FUNDAMENTAL_PROTECTION_IDS), bllm: cloneLocal(BLLM_BLOCKS), bllmSequence: cloneLocal(BLLM_SEQUENCE), cos: cloneLocal(COS_MODULES), individualEvolution: true, commonBehaviorImposed: false }; return this.connections.philosophy; };
    VivaCore.prototype.evolvePhilosophy = function (agentId, experience, options) { return this.requireAgent(agentId).evolvePhilosophy(experience, options); }; VivaCore.prototype.philosophy = function (agentId) { return agentId ? this.requireAgent(agentId).philosophy.snapshot() : this.list().map(function (a) { return a.philosophy.snapshot(); }); };
    VivaCore.prototype.propagatePhilosophy = function (options) { var opts = options || {}; var list = opts.agentIds ? opts.agentIds.map(function (id) { return this.get(id); }.bind(this)).filter(Boolean) : this.list(); var strength = opts.strength == null ? .03 : opts.strength; var events = []; // Échange sans fusion : chaque SuperBot reçoit une expérience personnelle ;
      // les contradictions restent individuelles, les protections fondamentales inchangées.
      list.forEach(function (a, i) { list.forEach(function (b, j) { if (i === j && !opts.includeSelf) return; var related = b.name; var exp = { type: 'social-philosophical-exchange', content: opts.content || 'Échange philosophique individuel', relatedAgentIds: [b.id], valence: opts.valence == null ? 0 : opts.valence, intensity: strength, antithesis: opts.antithesis || undefined, synthesis: opts.synthesis || undefined, epistemicType: 'hypothesis', source: 'VivaInfluence', metadata: { from: b.id, to: a.id } }; events.push(a.evolvePhilosophy(exp)); }); }); return { ok: true, events: events, protectedFoundationsPreserved: true, protectedFoundationsRemoved: [] }; };
    var originalPropagate = VivaCore.prototype.propagate; VivaCore.prototype.propagate = function (options, maybeStrength) { var out = originalPropagate.call(this, options, maybeStrength); if (options && options.philosophy) { var p = this.propagatePhilosophy(options); out.philosophy = p; } return out; };
    var originalConnectEngines = VivaCore.prototype.connectEngines; VivaCore.prototype.connectEngines = function (options) { var out = originalConnectEngines.call(this, options || {}); try { out.philosophy = this.connectPhilosophy(); } catch (e) { out.philosophy = { ok: false, error: e && e.message || String(e) }; } return out; };
    // COS dispatch : @VIVA1:philosophy | @VIVA1:thesis | @VIVA1:antithesis | @VIVA1:synthesis | @VIVA1:evolve
    var originalRunCOSRule = VivaCore.prototype.runCOSRule; VivaCore.prototype.runCOSRule = function (rule, payload, options) { var raw = String(rule || '').trim(); var parsed = this.parseCOSRule ? this.parseCOSRule(raw) : null; var fn = parsed && parsed.fn ? parsed.fn.toLowerCase() : ''; if (fn === 'philosophy' || fn === 'philo' || fn === 'dialectic' || fn === 'dialectique') { var agent = this.requireAgent(parsed.id); var params = parsed.params || []; var targets = parsed.targets || []; var data = mergeLocal(payload || {}, (options && options.payload) || {}); var exp = mergeLocal(data, { type: 'cos-philosophy', content: params.join(' ') || data.content || 'philosophie', thesis: params[0] || data.thesis, antithesis: params[1] || data.antithesis, synthesis: params[2] || data.synthesis, relatedAgentIds: targets, source: 'COS', tags: ['cos', 'philosophy'] }); var result = agent.evolvePhilosophy(exp); var conn = agent.philosophy.connectCOS(agent.cosId, targets, 'C1↔P1', { rule: raw }); return { ok: true, agentId: agent.id, fn: parsed.fn, params: params, targets: targets, result: result, cosConnection: conn }; }
    if (fn === 'thesis' || fn === 'antithesis' || fn === 'synthesis' || fn === 'contradiction') { var agent2 = this.requireAgent(parsed.id); var params2 = parsed.params || []; var data2 = mergeLocal(payload || {}, {}); var key = fn === 'antithesis' ? 'antithesis' : fn === 'synthesis' ? 'synthesis' : fn === 'contradiction' ? 'contradiction' : 'thesis'; var exp2 = mergeLocal(data2, { type: 'cos-' + fn, content: params2.join(' ') || data2.content || fn, relatedAgentIds: parsed.targets || [], source: 'COS' }); exp2[key] = params2.join(' ') || data2[key] || exp2.content; var result2 = agent2.evolvePhilosophy(exp2); return { ok: true, agentId: agent2.id, fn: parsed.fn, result: result2 }; }
    return originalRunCOSRule.call(this, rule, payload, options); };
    VivaCore.prototype.__vivaPhilosophyCoreAttached = true;
  }

  // Si un core VIVA existe déjà, compléter ses agents existants.
  try { if (global.vivaCore && typeof global.vivaCore.list === 'function') { global.vivaCore.list().forEach(function (a) { a.philosophy; }); } } catch (e) {}
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
