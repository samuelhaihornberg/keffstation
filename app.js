/* ===== KeffStation Cube App Module ===== */

// ============ DATA ============
const APPS = [
  {
    num: "Kifftech",
    title: "Kifftech",
    desc: "KiffTech.store — catalogue PWA jeux vidéo & smart tech (fiches produits, médias vérifiés, panier). Paiement PayPal via les fonctions Supabase lorsque configuré et offres vendables.",
    short: "Catalogue high-tech : fiches produits vérifiées, panier et paiement PayPal lorsque le service de paiement est configuré.",
    tags: ["PWA", "Catalogue", "KiffTech.store"],
    appUrl: "./kifftech.store/",
    embedUrl: "./kifftech.store/",
    embedLabel: "Ouvrir Kifftech.store",
    embedded: true,
    color: "#1e6bff",
    subArticles: [
      { title: "Catalogue & fiches produits", desc: "Fiches modèles 2020–2026, médias sous licence vérifiée, caractéristiques et états catalogue/achetable.", tags: ["Catalogue", "Fiches"] },
      { title: "Panier & paiement (Node)", desc: "Panier côté client, calculs/montants recalculés côté serveur (Node). Paiement actif uniquement si backend PayPal configuré et offre vendable.", tags: ["Panier", "PayPal", "Node"] }
    ]
  },
  {
    num: "ViArtificial labs",
    title: "ViArtificial Labs",
    desc: "Plateforme IA local-first : SuperBots, conversation, moteurs linguistiques, éditeur cos, tokenizer, embeddings, génération contrôlée, quantization GGUF. Inférence zéro serveur dans le navigateur.",
    short: "Plateforme IA local-first : SuperBots, conversation, moteurs linguistiques et éditeur cos.",
    tags: ["cos", "SuperBots", "BLM", "motor.s", "NLP", "LLM", "Local-first"],
    appUrl: "./viartificial-labs/",
    embedUrl: "./viartificial-labs/",
    embedLabel: "Ouvrir SuperBots",
    color: "#b84dff",
    subArticles: [
      { title: "Syntaxe cos", desc: "Référence complète : connexions, sandwich, adresses, CSM.", tags: ["cos", "Syntax", "Référence"] },
      { title: "SuperBots", desc: "ViA, BTB+Golem, Geeko, Guideoplan — personnalités et rôles.", tags: ["SuperBots", "IA", "Personnalité"] },
      { title: "BLM & BLSM", desc: "Blocs de logique matricielle et bloc de création médias.", tags: ["BLM", "BLSM", "Logique", "Création"] },
      { title: "motor.s", desc: "Bibliothèque emojis, COS, EMOJI, MS, FENETRE, RECYCLOR, BOOST, SUPERSTREAM.", tags: ["motor.s", "Moteurs", "Injection"] },
      { title: "Guide cos : connexions & adresses", desc: "Syntaxe A1 ➡️ B2, adresses alphanum, sandwich miroir. Exemples prêts à l'emploi pour devs.", tags: ["cos", "Tutoriel", "Connexions", "Dev"] },
      { title: "ViA : configurer votre miroir IA", desc: "Personnalité, ton, limites, mémoire. Exemples prompts système pour assistant personnel, coach, analyste.", tags: ["ViA", "Config", "Prompt", "IA"] },
      { title: "BTB + Golem : sécurité & moteur", desc: "BTB valide, Golem exécute. Pipeline CI/CD, tests auto, rollback auto. Architecture zero-trust.", tags: ["BTB", "Golem", "Sécurité", "CI/CD"] },
      { title: "Geeko Geekette : dev companion", desc: "Revues code, debug, doc auto, tests unitaires. Intégration VS Code, GitHub, GitLab. Pair programming IA.", tags: ["Geeko", "Dev", "Code", "IDE"] },
      { title: "Guideoplan : plan perso → pro", desc: "Matrice 15/28, budget, timeline, risques. Export PDF/Notion. Sync bidirectionnel vie pro/perso.", tags: ["Guideoplan", "Planification", "Budget", "Sync"] },
      { title: "BLM : blocs logiques réutilisables", desc: "Créer, versionner, composer blocs. Marketplace communautaire, tests auto, rollback 1-clic. Gouvernance code.", tags: ["BLM", "Blocs", "Réutilisable", "Gouvernance"] },
      { title: "BLSM : générer images/sons/3D", desc: "Prompts structurés, seeds reproductibles, variations contrôlées. Export assets jeu/web/app. Pipeline créatif.", tags: ["BLSM", "Génératif", "Assets", "Pipeline"] },
      { title: "motor.s injection : noyau partiel", desc: "MOTOR.noyau(['COS','FENETRE']) — 50KB gzippé. CDN global, cache éternel, versioning sémantique. Zéro config.", tags: ["motor.s", "Injection", "CDN", "Performance"] },
      { title: "ERN : mémoire distribuée", desc: "Entités-Relations-Nœuds, graphe persistant, requêtes locales. Mémoire IA souveraine.", tags: ["ERN", "Mémoire", "Graphe", "Souveraineté"] },
      { title: "Moteurs linguistiques : NLP local", desc: "Tokenisation, embeddings, génération contrôlée, fine-tuning LoRA, quantization GGUF — le tout local-first.", tags: ["NLP", "LLM", "Local-First"] },
      { title: "Tokenizer Visualizer", desc: "Visualisation interactive BPE/WordPiece/Unigram, vocabulaire, merges, compression ratio.", tags: ["Tokenizer", "Visualisation", "NLP"] },
      { title: "Embedding Explorer", desc: "Projection 2D/3D (t-SNE, UMAP), similarité cosinus, analogies vectorielles, clusters.", tags: ["Embeddings", "Projection", "NLP"] },
      { title: "Generation Playground", desc: "Sampling top-k/p, temperature, repetition penalty, logits bias, seeds reproductibles, streaming.", tags: ["Génération", "Sampling", "LLM"] },
      { title: "LoRA/QLoRA Trainer", desc: "Fine-tuning low-rank adaptatif, quantization 4-bit NF4, gradient checkpointing, export GGML/GGUF/ONNX.", tags: ["LoRA", "Fine-tuning", "Quantization"] },
      { title: "Quantization Lab", desc: "GPTQ, AWQ, GGUF q2_k→q8_0, calibration, perplexity eval, benchmark vitesse/mémoire.", tags: ["Quantization", "GPTQ", "Benchmark"] },
      { title: "Local-First Runtime", desc: "WebLLM, Transformers.js, llama.cpp WASM, ONNX Runtime Web. Zero-server inference.", tags: ["Local-First", "WASM", "Zero-Server"] },
      { title: "Éditeur cos : écrire la syntaxe", desc: "Éditeur interactif cos (connexions, sandwich, adresses, CSM). Validation temps réel, coloration, autocomplétion.", tags: ["cos", "Éditeur", "Dev"] },
      { title: "Guide de démarrage cos", desc: "Premiers pas avec l'éditeur cos : syntaxe de base, connexions A1➡️B2, mode sandwich miroir.", tags: ["Guide", "Débutant", "cos"] },
      { title: "Référence cos complète", desc: "Tous les opérateurs, adresses, motifs, CSM, exemples commentés.", tags: ["Référence", "Documentation", "cos"] },
      { title: "Snippets cos prêts à l'emploi", desc: "Templates : pipelines, boucles, conditions, parallélisme, gestion d'erreurs.", tags: ["Snippets", "Templates", "cos"] },
      { title: "Débogage visuel cos", desc: "Inspecteur de graphe, points d'arrêt, exécution pas à pas, logs colorés.", tags: ["Debug", "Inspecteur", "cos"] },
      { title: "Playground cos live", desc: "Éditeur Monaco/CodeMirror, validation temps réel, coloration, autocomplétion, export JSON.", tags: ["Playground", "Live", "Export"] },
      { title: "cos en CI/CD", desc: "GitHub Actions, GitLab CI, validation PR, tests cos unitaires, déploiement auto.", tags: ["CI/CD", "GitHub", "GitLab"] },
      { title: "Éditeur cos", desc: "Éditeur cos dans le navigateur : connexions A1 ➡️ B2, mode sandwich miroir, validation temps réel, coloration syntaxique et export JSON.", tags: ["cos", "Éditeur", "Dev"] },
      { title: "Moteurs linguistiques", desc: "Moteurs linguistiques local-first : tokenisation, embeddings, génération contrôlée, quantization GGUF. Inférence zéro serveur dans le navigateur.", tags: ["NLP", "LLM", "Local-first", "WASM"] }
    ]
  },
  {
    num: "Videogames",
    title: "Videogames",
    desc: "Catalogue jeux, emulation, cloud gaming, mods, benchmarks. PAWAW, Rolls-Crash-punch : Stick-Emojis, indés, retro, AAA.",
    short: "Catalogue jeux, émulation, cloud gaming, mods et benchmarks.",
    tags: ["Jeux", "Gaming", "Emulation", "Cloud"],
    appUrl: "./videogames/",
    embedUrl: "./videogames/",
    embedLabel: "Ouvrir Videogames",
    color: "#ff6b00",
    subArticles: [
      { title: "PAWAW", desc: "Plateforme arcade web, high-scores, tournois, replays, modding, cross-platform, PWA installable.", tags: ["PAWAW", "Arcade", "Web"] },
      { title: "Rolls-Crash-punch : Stick-Emojis", desc: "RPG tactique tour par tour, éditeur de campagnes, multijoueur async, IA maître de jeu.", tags: ["Rolls-Crash-punch : Stick-Emojis", "RPG", "Tactique"] },
      { title: "Cloud Gaming", desc: "GeForce Now, Xbox Cloud, Luna, Shadow, Boosteroid — comparatif latence/prix/bitrate.", tags: ["Cloud", "Streaming", "Latence"] },
      { title: "Emulation Station", desc: "RetroArch, Dolphin, PCSX2, Ryujinx, Cemu, PPSSPP — configs optimisées, shaders, netplay.", tags: ["Emulation", "Retro", "Shaders"] },
      { title: "Benchmarks GPU/CPU", desc: "FPS, frametime, 1% low, 0.1% low, consommation, DLSS/FSR/XeSS, frame gen.", tags: ["Benchmark", "Performance", "Upscaling"] },
      { title: "Mods & Tools", desc: "Nexus, Thunderstore, Vortex, MO2, r2modman — profils, déploiement, résolution conflits.", tags: ["Mods", "Tools", "Gestion"] }
    ]
  },
  {
    num: "Blogum",
    title: "Blogum",
    desc: "Blog maker, profil social network, rencontres, sphères d'audience, profils caméléons, échelle de proximité, espaces hybrides blog ↔ forum, réactions émotionnelles.",
    short: "Blog maker et réseau social : profils, sphères d'audience et réactions émotionnelles.",
    tags: ["Blog", "Réseau social", "Rencontres", "Feedback"],
    appUrl: "./blogum/",
    embedUrl: "./blogum/",
    embedLabel: "Ouvrir Blogum",
    color: "#ff3d9a",
    subArticles: [
      { title: "Sphères d'audience", desc: "Pro, Famille, Amis, Love, Connaissances, Loisirs — choisissez qui voit quoi.", tags: ["Sphère", "Audience", "Vie privée"] },
      { title: "Profils caméléons", desc: "Un seul compte, une bio et un avatar qui s'adaptent selon le visiteur.", tags: ["Profil", "Multi-facettes", "Caméléon"] },
      { title: "Échelle de proximité", desc: "Définissez le lien avec chaque contact, modifiable dans le temps.", tags: ["Proximité", "Connexion", "Relation"] },
      { title: "Espaces hybrides", desc: "Blog ↔ Forum : vitrine éditoriale + espace communautaire lié.", tags: ["Blog", "Forum", "Hybride"] },
      { title: "Réactions émotionnelles", desc: "👍👎❤️🤬🥵🥶🤒🥳 — feedback par contenu et commentaire.", tags: ["Réaction", "Émotion", "Feedback"] }
    ]
  }
];

// ============ UTILITIES ============
function sanitizeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

/* Met en couleur certains mots clés du texte (design kikoulol). */
function keywordify(text) {
  const map = {
    'IA': 'blue', 'intelligence': 'blue',
    'web': 'cyan', 'navigateur': 'cyan',
    'app': 'gold', 'appli': 'gold',
    'code': 'violet', 'développeur': 'violet',
    'data': 'green', 'donnée': 'green',
    'cloud': 'pink', 'serveur': 'pink',
    'jeu': 'orange', 'gaming': 'orange',
    'mobile': 'violet', 'téléphone': 'violet',
    'gratuit': 'green', 'gratuitement': 'green',
    'premium': 'violet', 'pro': 'gold',
    'rapide': 'green', 'vitesse': 'green',
    'sécurisé': 'blue', 'sécurité': 'blue',
    'nouveau': 'pink', 'nouveauté': 'pink',
    'HTML': 'gold', 'CSS': 'blue', 'JS': 'cyan',
    'Python': 'gold', 'React': 'blue',
    'local': 'green', 'local-first': 'green',
    'PWA': 'cyan', 'offline': 'green',
    '3D': 'pink'
  };
  let out = text;
  Object.keys(map).sort((a, b) => b.length - a.length).forEach(k => {
    const color = map[k];
    const regex = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    out = out.replace(regex, `<span class="keyword keyword-${color}">${k}</span>`);
  });
  return out;
}

// Position d'un satellite sur l'anneau (en % du conteneur carré).
// index 0 = midi, puis sens horaire. Radius 38 = anneau à 38% du centre.
function orbitPosition(index, total, radius = 36) {
  const step = 360 / total;
  const deg = -90 + step * index;
  const rad = (deg * Math.PI) / 180;
  return {
    x: 50 + radius * Math.cos(rad),
    y: 50 + radius * Math.sin(rad),
    deg,
    step
  };
}

const APP_ICONS = {
  'Kifftech': {
    src: './Logo%20KeffTech.png',
    alt: 'Logo KiffTech',
    fallback: '🛍️'
  },
  'ViArtificial labs': {
    src: 'https://raw.githubusercontent.com/samuelhaihornberg/keffstation/d7b744f05c7760d84efe1988d02e3df1a09e74ad/Logo%20ViA.png',
    alt: 'Logo ViArtificial Labs',
    fallback: '🤖'
  },
  'Videogames': {
    src: 'https://raw.githubusercontent.com/samuelhaihornberg/keffstation/c14e0e9b4ee41b51749c446840d4b19d6a88ce70/Logo%20videogames%20keffstation.png',
    alt: 'Logo Videogames',
    fallback: '🎮'
  },
  'Blogum': {
    src: 'https://raw.githubusercontent.com/samuelhaihornberg/keffstation/faf852a98bfec55a20c5bcbec2b15c19da72b980/1794400646339.jpg',
    alt: 'Logo Blogum',
    fallback: '📝'
  },
};

/* Rend une icône d'application dans un conteneur DOM.
   - Si l'icône est un objet {src, alt, fallback} : crée un vrai élément <img>
     avec un pictogramme de secours si l'image ne charge pas.
   - Si l'icône est une chaîne (emoji) : l'insère en textContent (jamais d'HTML brut).
   size : taille en px appliquée au conteneur et à l'image.
*/
function renderAppIcon(appNum, containerEl, size = 44) {
  containerEl.innerHTML = '';
  const icon = APP_ICONS[appNum];
  const fallbackText = (icon && typeof icon === 'object') ? icon.fallback : (typeof icon === 'string' ? icon : appNum.slice(0, 1));

  if (icon && typeof icon === 'object' && icon.src) {
    const img = document.createElement('img');
    img.className = 'app-icon-img';
    img.src = icon.src;
    img.alt = icon.alt || 'Logo ' + appNum;
    img.loading = 'lazy';
    img.width = size;
    img.height = size;
    img.style.width = size + 'px';
    img.style.height = size + 'px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = 'inherit';
    img.style.display = 'block';
    // Pictogramme de secours si l'image ne se charge pas
    img.onerror = function () {
      this.style.display = 'none';
      const fb = document.createElement('span');
      fb.textContent = fallbackText;
      fb.style.fontSize = (size * 0.55) + 'px';
      fb.style.lineHeight = '1';
      this.parentNode.appendChild(fb);
    };
    containerEl.appendChild(img);
  } else {
    const text = document.createElement('span');
    text.textContent = fallbackText;
    text.style.fontSize = (size * 0.55) + 'px';
    text.style.lineHeight = '1';
    containerEl.appendChild(text);
  }
}

// ============ VITRINE RONDE ============
class KeffStation {
  constructor() {
    this.apps = APPS;
    this.current = 0;
    this.pwaCache = new Map();

    this.vitrine = document.getElementById('vitrine');
    this.orbit = document.getElementById('orbit');
    this.nav = document.getElementById('nav');
    this.ringApps = document.getElementById('ring-apps');
    this.appPrev = document.getElementById('vitrine-prev');
    this.appNext = document.getElementById('vitrine-next');
    this.btnCapture = document.getElementById('btn-capture');
    this.captureOverlay = document.getElementById('vitrine-capture');
    this.captureClose = document.getElementById('capture-close');
    this.capturePrev = document.getElementById('capture-prev');
    this.captureNext = document.getElementById('capture-next');
    this.loading = document.getElementById('loading');
    this.loadingBar = document.getElementById('loading-bar-inner');
    this.appCount = document.getElementById('app-count');

    this.panel = document.getElementById('panel');
    this.panelCard = document.getElementById('panel-card');

    this.embedOverlay = document.getElementById('embed-overlay');
    this.embedIframe = document.getElementById('embed-iframe');
    this.embedLoading = document.getElementById('embed-loading');
    this.embedTitle = document.getElementById('embed-title');
    this.embedSubtitle = document.getElementById('embed-subtitle');

    const elementsFound = {
      vitrine: !!this.vitrine, nav: !!this.nav, panel: !!this.panel, panelCard: !!this.panelCard,
      embedOverlay: !!this.embedOverlay, embedIframe: !!this.embedIframe,
      embedLoading: !!this.embedLoading
    };
    console.log('KeffStation constructor - Éléments trouvés :', elementsFound);
    const missing = Object.entries(elementsFound).filter(([, found]) => !found).map(([name]) => name);
    if (missing.length > 0) {
      const msg = 'Missing DOM elements: ' + missing.join(', ');
      console.error('KeffStation constructor - Éléments manquants :', missing);
      throw new Error(msg);
    }

    this.nodes = [];
    this.dots = [];
  }

  async init() {
    try {
      console.log('KeffStation: démarrage de l\'initialisation…');
      this.setProgress(5, '🔄 Initialisation…');

      this.setProgress(15, '🔍 Vérification endpoints…');
      // Non bloquant : la vitrine reste utilisable même si le réseau est lent.
      this.validateEndpoints()
        .then(() => this.setProgress(25, '✅ Endpoints validés'))
        .catch(() => this.setProgress(25, '⚠️ Vérification écourtée'));

      this.setProgress(40, '🪐 Construction de la vitrine…');
      this.buildVitrine();
      this.setProgress(65, '✅ Vitrine construite');

      this.setProgress(75, '⌨️ Configuration événements…');
      this.setupEventListeners();
      this.setProgress(85, '✅ Événements configurés');

      this.setProgress(95, '🎯 Presque prêt…');
      this.hideLoading();
      this.setProgress(100, '✅ KiffStation prêt');

      this.initialized = true;
      console.log('KeffStation initialisée');

      this.preloadAllEmbedded();
    } catch (error) {
      console.error('Initialization failed:', error);
      this.showError(error?.message || error?.toString() || 'Erreur inconnue');
      throw error;
    }
  }

  async validateEndpoints() {
    // Best-effort et borné : ne doit JAMAIS bloquer l'initialisation.
    const endpoints = this.apps.map(app => app.appUrl).filter(Boolean);
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 6000);
    try {
      const results = await Promise.allSettled(
        endpoints.map(url => fetch(url, { method: 'HEAD', mode: 'no-cors', signal: ctl.signal }).catch(() => true))
      );
      const failed = endpoints.filter((_, i) => results[i].status === 'rejected');
      if (failed.length > 0) console.warn('Some endpoints unreachable (may be CORS):', failed);
    } finally {
      clearTimeout(to);
    }
  }

  // ---- Construction ----
  buildVitrine() {
    const total = this.apps.length;
    this.vitrine.style.setProperty('--count', total);
    if (this.appCount) this.appCount.textContent = total;

    this.nodes = [];

    this.apps.forEach((app, i) => {
      const pos = orbitPosition(i, total, 40);
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'ring-app';
      node.dataset.index = i;
      node.style.left = `${pos.x}%`;
      node.style.top = `${pos.y}%`;
      node.style.setProperty('--app-color', app.color || '#1e6bff');
      node.title = app.title;
      node.setAttribute('aria-label', `Sélectionner ${app.title}`);
      renderAppIcon(app.num, node, 52);
      node.addEventListener('click', () => this.selectApp(i));
      this.ringApps.appendChild(node);
      this.nodes.push(node);

      const label = document.createElement('span');
      label.className = 'ring-app-label';
      label.textContent = app.title;
      label.setAttribute('aria-hidden', 'true');
      label.style.left = `${pos.x}%`;
      label.style.top = `${pos.y}%`;
      label.classList.add(pos.y < 40 ? 'is-top' : (pos.y > 60 ? 'is-bottom' : 'is-side'));
      this.ringApps.appendChild(label);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.dataset.index = i;
      dot.setAttribute('aria-label', `Sélectionner ${app.title}`);
      renderAppIcon(app.num, dot, 48);
      dot.addEventListener('click', () => this.selectApp(i));
      this.nav.appendChild(dot);
    });

    this.dots = Array.from(this.nav.querySelectorAll('button'));

    this.setFocus(0, false);
  }

  setFocus(index, open = false, direction = 0) {
    this.current = index;
    this.nodes.forEach((node, i) => {
      node.classList.toggle('focused', i === index);
      node.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    this.dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    this.flipCoreLogo(direction);
    this.updateSelectCard(index);
    if (open) this.openApp(index);
  }

  selectApp(index) {
    this.setFocus(index, false, index >= this.current ? 1 : -1);
  }

  // ---- Carte de l'application sélectionnée (nom, description courte, bouton d'accès) ----
  updateSelectCard(index) {
    const app = this.apps[index];
    const card = document.getElementById('app-select-card');
    if (!app || !card) return;
    card.style.setProperty('--accent', app.color || '#1e6bff');
    const title = document.getElementById('app-select-title');
    const desc = document.getElementById('app-select-desc');
    const open = document.getElementById('app-select-open');
    if (title) title.textContent = app.title;
    if (desc) desc.textContent = app.short || app.desc;
    if (open) open.textContent = `Ouvrir ${app.title} →`;
  }

  launchApp(index) {
    const app = this.apps[index];
    if (!app) return;
    if (app.num === 'Kifftech' || app.num === 'Blogum') {
      window.location.href = app.appUrl || app.embedUrl;
    } else if (app.embedUrl) {
      this.openEmbed(app);
    } else if (app.appUrl) {
      window.location.href = app.appUrl;
    }
  }

  // ---- Retourner le logo central comme une pièce de monnaie (coin flip) ----
  flipCoreLogo(direction) {
    const flip = document.getElementById('core-app-flip');
    const logoImg = document.getElementById('core-app-logo-img');
    const appName = document.getElementById('core-app-name');
    const app = this.apps[this.current];
    if (!flip || !logoImg || !appName || !app) return;

    // Sens de rotation : 1 = droite/pièce qui part vers la droite, -1 = gauche
    flip.style.setProperty('--flip-dir', direction >= 0 ? '1' : '-1');

    // Démarrer le retournement
    flip.classList.add('flipping');

    // À mi-parcours (quand les faces sont tranchantes, invisibles), on change le contenu
    setTimeout(() => {
      // Nettoyer le contenu précédent
      logoImg.style.display = 'none';
      logoImg.src = '';
      const existingFb = logoImg.parentElement.querySelector('.emoji-fallback');
      if (existingFb) existingFb.remove();

      const icon = APP_ICONS[app.num];

      if (icon && typeof icon === 'object' && icon.src) {
        logoImg.src = icon.src;
        logoImg.alt = icon.alt || 'Logo ' + app.num;
        logoImg.style.display = 'block';
      } else {
        const fallback = typeof icon === 'string' ? icon : app.num.slice(0, 1);
        const fb = document.createElement('span');
        fb.className = 'emoji-fallback';
        fb.textContent = fallback;
        logoImg.parentElement.appendChild(fb);
      }

      appName.textContent = app.title;
      flip.classList.remove('flipping');
    }, 300);
  }

  // ---- Grand article de l'app sélectionnée ----
  updateFeaturedArticle(app) {
    const content = document.getElementById('featured-content');
    const container = document.getElementById('core-featured-article');
    if (!content || !container || !app) return;

    const icon = APP_ICONS[app.num];
    const emoji = (typeof icon === 'string') ? icon : (icon && icon.fallback ? icon.fallback : app.num.slice(0, 1));

    const firstSub = (app.subArticles || [])[0];

    content.innerHTML = `
      <h2 class="featured-title"><span class="emoji-big">${emoji}</span>${sanitizeHTML(app.title)}</h2>
      <p class="featured-desc">${keywordify(sanitizeHTML(app.desc))}</p>
      <div class="featured-tags">
        ${(app.tags || []).map(t => `<span class="featured-tag keyword-gold">${sanitizeHTML(t)}</span>`).join('')}
      </div>
      ${firstSub ? `
        <div class="article-sub">
          <h3><span class="emoji-big">🔍</span>${sanitizeHTML(firstSub.title)}</h3>
          <p>${keywordify(sanitizeHTML(firstSub.desc))}</p>
        </div>
      ` : ''}
      <button class="featured-btn" type="button" onclick="window.keffStation.openApp(${this.current})">
        Ouvrir ${sanitizeHTML(app.num)} <span class="emoji-big">🚀</span>
      </button>
    `;

    container.classList.remove('visible');
    requestAnimationFrame(() => {
      container.classList.add('visible');
    });
  }

  setupEventListeners() {
    // Carte de sélection : précédent, suivant, ouvrir.
    document.getElementById('app-select-prev')?.addEventListener('click', () => {
      this.setFocus((this.current - 1 + this.apps.length) % this.apps.length, false, -1);
    });
    document.getElementById('app-select-next')?.addEventListener('click', () => {
      this.setFocus((this.current + 1) % this.apps.length, false, 1);
    });
    document.getElementById('app-select-open')?.addEventListener('click', () => this.launchApp(this.current));

    // Flèches clavier : navigue dans l'anneau ; Entrée ouvre.
    document.addEventListener('keydown', (e) => {
      if (this.embedOverlay.classList.contains('visible')) {
        if (e.key === 'Escape') this.closeEmbed();
        return;
      }
      if (this.panel.classList.contains('open')) {
        if (e.key === 'Escape') this.closePanel();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.setFocus((this.current - 1 + this.apps.length) % this.apps.length, false, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.setFocus((this.current + 1) % this.apps.length, false, 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openApp(this.current);
      }
    });

    // Pause de la rotation pendant l'inspection.
    this.vitrine.addEventListener('pointerenter', () => this.vitrine.classList.add('paused'));
    this.vitrine.addEventListener('pointerleave', () => this.vitrine.classList.remove('paused'));

    // Panneau de détail : fermeture au clic sur le fond.
    this.panel.addEventListener('click', (e) => {
      if (e.target === this.panel) this.closePanel();
    });

    // Overlay PWA embarquée.
    document.getElementById('embed-back')?.addEventListener('click', () => this.closeEmbed());
    document.getElementById('embed-refresh')?.addEventListener('click', () => {
      if (!this.embedIframe || !this.currentEmbedApp) return;
      const base = this.currentEmbedApp.embedUrl;
      const sep = base.includes('?') ? '&' : '?';
      this.embedIframe.src = `${base}${sep}refresh=${Date.now()}`;
    });
    document.getElementById('embed-newtab')?.addEventListener('click', () => {
      if (this.currentEmbedApp) window.open(this.currentEmbedApp.embedUrl, '_blank', 'noopener,noreferrer');
    });

    // Lecteur d'app : flèches gauche / droite.
    this.appPrev?.addEventListener('click', () => {
      this.setFocus((this.current - 1 + this.apps.length) % this.apps.length, false, -1);
    });
    this.appNext?.addEventListener('click', () => {
      this.setFocus((this.current + 1) % this.apps.length, false, 1);
    });

    // Mode plein écran / fenêtre screenshot de la vitrine.
    this.btnCapture?.addEventListener('click', () => this.openCapture());
    this.captureClose?.addEventListener('click', () => this.closeCapture());

    // Flèches du mode capture.
    this.capturePrev?.addEventListener('click', () => {
      this.setFocus((this.current - 1 + this.apps.length) % this.apps.length, false, -1);
    });
    this.captureNext?.addEventListener('click', () => {
      this.setFocus((this.current + 1) % this.apps.length, false, 1);
    });

    // Échap ferme le mode capture.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.captureOverlay?.classList.contains('visible')) {
        e.preventDefault();
        this.closeCapture();
      }
    });

    // Bouton "En savoir plus" — affiche le grand article de l'app sélectionnée.
    const btnLearn = document.getElementById('core-btn-learnmore');
    const featured = document.getElementById('core-featured-article');
    const btnClose = document.getElementById('featured-close');
    if (btnLearn && featured) {
      btnLearn.addEventListener('click', () => {
        this.updateFeaturedArticle(this.apps[this.current]);
        featured.style.display = '';
        featured.classList.add('visible');
        btnLearn.style.display = 'none';
      });
    }
    if (btnClose && featured && btnLearn) {
      btnClose.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        featured.style.display = 'none';
        featured.classList.remove('visible');
        btnLearn.style.display = '';
        btnLearn.style.removeProperty('display');
      });
    }

    // Lecteur d'app : swipe gauche / droite sur la vitrine.
    let touchStartX = 0;
    this.vitrine.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    this.vitrine.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) {
          // swipe vers la gauche -> app suivante (direction droite)
          this.setFocus((this.current + 1) % this.apps.length, false, 1);
        } else {
          // swipe vers la droite -> app précédente (direction gauche)
          this.setFocus((this.current - 1 + this.apps.length) % this.apps.length, false, -1);
        }
      }
    }, { passive: true });
  }

  // ---- Panneau détail ----
  openApp(index) {
    const app = this.apps[index];
    if (!app) return;
    this.setFocus(index);

    const articles = (app.subArticles || []).map(sub => `
      <article class="article-card">
        <h3>${sanitizeHTML(sub.title)}</h3>
        <p>${sanitizeHTML(sub.desc)}</p>
        <div class="article-tags">${(sub.tags || []).map(t => `<span class="article-tag">${sanitizeHTML(t)}</span>`).join('')}</div>
      </article>
    `).join('');

    const tags = (app.tags || []).map(t => `<span class="face-tag">${sanitizeHTML(t)}</span>`).join('');

    this.panelCard.style.setProperty('--accent', app.color || '#1e6bff');
    this.panelCard.innerHTML = `
      <div class="panel-head">
        <div class="panel-badge" aria-hidden="true"></div>
        <div class="panel-heading">
          <h2 class="panel-title">${sanitizeHTML(app.title)}</h2>
          <div class="face-tags panel-tags">${tags}</div>
        </div>
        <button class="panel-close" type="button" aria-label="Fermer">×</button>
      </div>
      <p class="panel-desc">${sanitizeHTML(app.desc)}</p>
      <div class="panel-grid">${articles}</div>
      <button type="button" class="embed-btn" data-app-index="${index}">
        <span aria-hidden="true">📱</span>
        <span class="embed-btn-text">${sanitizeHTML(app.embedLabel || 'Ouvrir ' + app.num)}</span>
        <span class="embed-preload-status" aria-hidden="true"></span>
      </button>
    `;

    // Rendu du logo dans le badge du panneau détail (vrai élément , jamais de texte HTML échappé)
    renderAppIcon(app.num, this.panelCard.querySelector('.panel-badge'), 56);

    this.panelCard.querySelector('.panel-close')?.addEventListener('click', () => this.closePanel());
    this.panelCard.querySelector('.embed-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      // Sous-apps locales intégrées (pas d'iframe)
      if (app.num === 'Kifftech' || app.num === 'Blogum') {
        window.location.href = app.appUrl || app.embedUrl || (app.num === 'Blogum' ? './blogum/' : './kifftech.store/');
      } else if (app.embedUrl) {
        this.openEmbed(app);
      } else if (app.appUrl) {
        window.location.href = app.appUrl;
      }
    });

/* Cube3D (blm-orchestrateur) — méthodes désactivées pour syntaxe
  expandFace(index) {
    if (index !== this.current) {
      this.rotateTo(index);
      // Wait for rotation to complete then expand
      setTimeout(() => this.doExpandFace(index), 400);
    } else {
      this.doExpandFace(index);
    }
  }

  doExpandFace(index) {
    const face = this.faces[index];
    if (!face) return;
    
    this.isExpanded = true;
    this.cube.classList.add('face-expanded');
    face.classList.add('expanded');
    
    // Scroll to top
    face.scrollTop = 0;
    
    // Focus management
    setTimeout(() => face.querySelector('.face-close')?.focus(), 100);
  }

  collapseFace() {
    if (!this.isExpanded) return;
    const face = this.faces[this.current];
    if (!face) return;
    
    this.isExpanded = false;
    this.cube.classList.remove('face-expanded');
    face.classList.remove('expanded');
    face.scrollTop = 0;
  }

  onDragStart(e) {
    if (this.isExpanded) return;
    this.isDragging = true;
    this.startX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    this.cube.style.transition = 'none';
    if (e.target?.setPointerCapture) e.target.setPointerCapture(e.pointerId);
  }

  onDragMove(e) {
    if (!this.isDragging || this.isExpanded) return;
    const dx = (e.clientX ?? e.touches?.[0]?.clientX ?? 0) - this.startX;
    const angle = this.currentRotationY + dx * 0.4;
    this.cube.style.transform = `rotateY(${angle}deg)`;
  }

  onDragEnd(e) {
    if (!this.isDragging || this.isExpanded) return;
    this.isDragging = false;
    const dx = (e.clientX ?? e.changedTouches?.[0]?.clientX ?? 0) - this.startX;
    const threshold = 60;
    this.cube.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
    if (Math.abs(dx) > threshold) {
      this.rotateBy(dx > 0 ? -1 : 1);
    } else {
      this.updateCubeRotation();
    }
    if (e.target?.releasePointerCapture) e.target.releasePointerCapture(e.pointerId);
  }

  initParticles() {
    try {
      const container = document.getElementById('particules');
      if (!container) return;
      const colors = ['#1e6bff','#ff3d9a','#ffd23f','#27d17f','#8a4dff','#ff6b00','#e94560'];
      for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'particule';
        const sx = (Math.random() - .5) * window.innerWidth * .8;
        const sy = (Math.random() - .5) * window.innerHeight * .8;
        const ex = (Math.random() - .5) * window.innerWidth * .8;
        const ey = (Math.random() - .5) * window.innerHeight * .8;
        const delay = Math.random() * 15;
        const dur = 12 + Math.random() * 10;
        const op = .15 + Math.random() * .25;
        const clr = colors[Math.floor(Math.random() * colors.length)];
        p.style.cssText = `left:50%;top:50%;--sx:${sx}px;--sy:${sy}px;--ex:${ex}px;--ey:${ey}px;--op:${op};background:${clr};animation-duration:${dur}s;animation-delay:${delay}s`;
        container.appendChild(p);
      }
    });
    } catch (e) { console.warn(e); }
  }
*/
    /* fin Cube3D désactivé */

    this.panel.classList.add('open');
    this.panelCard.scrollTop = 0;
    document.body.classList.add('overlay-open');
    setTimeout(() => this.panelCard.querySelector('.panel-close')?.focus(), 60);
  }

  closePanel() {
    this.panel.classList.remove('open');
    document.body.classList.remove('overlay-open');
  }

  // ---- Mode plein écran / fenêtre screenshot de la vitrine ----
  openCapture() {
    document.body.classList.add('capture-active');
    this.captureOverlay?.classList.add('visible');
    // Mettre le focus sur le bouton fermer pour l'accessibilité
    setTimeout(() => this.captureClose?.focus(), 100);
  }

  closeCapture() {
    document.body.classList.remove('capture-active');
    this.captureOverlay?.classList.remove('visible');
  }

  // ---- PWA préchargement ----
  preloadPWA(app) {
    if (!app.embedUrl || this.pwaCache.has(app.embedUrl)) return Promise.resolve();
    return fetch(app.embedUrl, { method: 'GET', mode: 'no-cors', credentials: 'omit' })
      .then(() => {
        this.pwaCache.set(app.embedUrl, true);
        this.updatePreloadStatus(app.embedUrl, true);
      })
      .catch(() => {}); // CORS attendu
  }

  preloadAllEmbedded() {
    this.apps.filter(a => a.embedUrl).forEach(app => this.preloadPWA(app));
  }

  updatePreloadStatus(embedUrl, loaded) {
    const btns = document.querySelectorAll(`.embed-btn[data-embed-url="${embedUrl}"]`);
    btns.forEach(btn => {
      if (loaded) btn.classList.add('preloaded');
      const status = btn.querySelector('.embed-preload-status');
      if (status) status.title = loaded ? 'Préchargé ✓' : 'Préchargement…';
    });
  }

  // ---- Overlay PWA ----
  currentEmbedApp = null;

  openEmbed(app) {
    if (!app.embedUrl) return;
    console.log('Opening embed:', app.num);
    this.currentEmbedApp = app;

    this.embedTitle.textContent = app.title;
    this.embedSubtitle.textContent = app.num;
    this.embedIframe.style.display = 'none';
    this.embedIframe.classList.remove('loaded');
    this.embedLoading.style.display = 'flex';
    this.embedIframe.src = app.embedUrl;
    this.embedOverlay.classList.add('visible');
    document.body.classList.add('overlay-open');

    const onLoad = () => {
      this.embedLoading.style.display = 'none';
      this.embedIframe.style.display = 'block';
      this.embedIframe.classList.add('loaded');
      this.embedIframe.removeEventListener('load', onLoad);
      setTimeout(() => this.embedIframe?.focus(), 100);
    };
    this.embedIframe.addEventListener('load', onLoad);
  }

  closeEmbed() {
    if (!this.currentEmbedApp) return;
    this.embedOverlay.classList.remove('visible');
    this.embedIframe.src = 'about:blank';
    this.embedIframe.style.display = 'none';
    this.embedIframe.classList.remove('loaded');
    this.currentEmbedApp = null;
    document.body.classList.remove('overlay-open');
  }

  // ---- Chargement ----
  hideLoading() {
    if (this.loading) this.loading.classList.add('hidden');
  }

  showError(msg) {
    if (this.loading) {
      this.loading.innerHTML = `<div class="loading-text">❌ ${sanitizeHTML(msg)}</div>`;
      this.loading.style.color = '#ff3d9a';
    }
  }

  setProgress(percent, text) {
    if (this.loadingBar) this.loadingBar.style.width = percent + '%';
    const loadingText = this.loading?.querySelector('.loading-text');
    if (loadingText && text) loadingText.textContent = text;
  }
}

// ============ INIT ============
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

function setLoadingText(loading, text, color) {
  if (!loading) return;
  const t = loading.querySelector('.loading-text');
  if (t) t.textContent = text;
  else loading.textContent = text;
  if (color) loading.style.color = color;
}

function initApp() {
  console.log('initApp called, readyState:', document.readyState);
  const loading = document.getElementById('loading');
  setLoadingText(loading, '🔄 Initialisation…');

  const timeoutId = setTimeout(() => {
    setLoadingText(loading, '⚠️ Initialisation lente…', '#ffd23f');
  }, 5000);

  // Garde-fou : l'écran de chargement ne doit jamais bloquer définitivement.
  const watchdogId = setTimeout(() => {
    if (window.keffStation?.initialized) return;
    clearTimeout(timeoutId);
    if (loading) {
      loading.innerHTML = '<div class="loading-text">❌ Initialisation impossible (réseau trop lent ?).<br><button type="button" id="init-retry" style="margin-top:12px;min-height:48px;padding:10px 22px;border-radius:999px;border:1px solid #ffd23f;background:transparent;color:#ffd23f;font-weight:700">↻ Réessayer</button></div>';
      loading.style.color = '#ff3d9a';
      document.getElementById('init-retry')?.addEventListener('click', () => window.location.reload());
    }
  }, 15000);

  try {
    window.keffStation = new KeffStation();
    console.log('KeffStation created, starting init...');
    window.keffStation.setProgress(2, '📦 Chargement module…');
    window.keffStation.init().then(() => {
      clearTimeout(timeoutId);
      clearTimeout(watchdogId);
      setLoadingText(loading, '✅ KiffStation prêt', '#27d17f');
      if (loading) setTimeout(() => loading.classList.add('hidden'), 1000);
    }).catch(e => {
      clearTimeout(timeoutId);
      clearTimeout(watchdogId);
      console.error('App init failed:', e);
      setLoadingText(loading, '❌ Erreur: ' + (e?.message || e?.toString() || 'Erreur inconnue'), '#ff3d9a');
    });
  } catch (e) {
    clearTimeout(timeoutId);
    clearTimeout(watchdogId);
    console.error('Constructor/InitApp sync error:', e);
    setLoadingText(loading, '❌ Erreur sync: ' + (e?.message || e?.toString() || 'Erreur inconnue'), '#ff3d9a');
  }
}

// Expose for debugging
window.KeffStation = KeffStation;
window.orbitPosition = orbitPosition;
console.log('KeffStation module loaded');
