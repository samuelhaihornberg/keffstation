/* KiffStation — code couleurs typé pour mots clés et phrases clés dans tous les articles (PWA).
   Vanilla JS + CSS injecté. Compatible contenu statique et articles rendus dynamiquement. */
(function () {
  'use strict';

  if (window.ksKeywordColorize) return;

  var STYLE_ID = 'ks-keyword-colorize-style';

  var TYPES = {
    keyword: 'ks-kw--keyword',
    'key-phrase': 'ks-kw--key-phrase',
    app: 'ks-kw--app',
    feature: 'ks-kw--feature',
    price: 'ks-kw--price',
    privacy: 'ks-kw--privacy',
    action: 'ks-kw--action',
    code: 'ks-kw--code'
  };

  /* Typage : mots clés + phrases clés. Les expressions longues sont matchées en priorité. */
  var TERMS = [
    // Applications / marques KiffStation
    ['KiffStation', 'app'], ['KifStation', 'app'], ['KeffStation', 'app'], ['Kiff Station', 'app'], ['Keff Station', 'app'], ['Kif Station', 'app'],
    ['Keftech', 'app'], ['KeffTech', 'app'], ['Kifftech', 'app'], ['Kifftech.store', 'app'], ['Kefftech.store', 'app'], ['GifTech', 'app'], ['KiffTech', 'app'],
    ['ViArtificial Labs', 'app'], ['Vie Artificial Labs', 'app'], ['Vie Artificielle', 'app'], ['ViArtificial labs', 'app'], ['ViA', 'app'],
    ['Videogames', 'app'], ['Video Games', 'app'], ['Blogum', 'app'], ['Blogom', 'app'],
    ['Progressive Web App', 'feature'], ['PWA', 'feature'], ['web-app', 'feature'],

    // Briques / fonctionnalités
    ['Matrix Logic Blocks', 'feature'], ['Matrix Logic Blocks (BLM)', 'feature'], ['SuperBots', 'feature'], ['BLM', 'feature'],
    ['Co/Cos', 'feature'], ['COS', 'feature'], ['cos', 'feature'], ['cos-cockpit', 'feature'], ['cos-editor', 'feature'],
    ['local-first', 'privacy'], ['IA local-first', 'privacy'], ['intelligence artificielle local-first', 'privacy'],
    ['langage déclaratif', 'feature'], ['moteurs linguistiques', 'feature'], ['tokenisation', 'feature'], ['tokenizer', 'feature'], ['embeddings', 'feature'], ['GGUF', 'feature'], ['quantification GGUF', 'feature'],
    ['blog personnel', 'feature'], ['forum communautaire', 'feature'], ['blog-forum', 'feature'], ['réseau social', 'feature'],
    ['sphères', 'feature'], ['sphère', 'feature'], ['cercles relationnels', 'feature'], ['audience choisie', 'feature'],
    ['votes +1 / −1', 'feature'], ['vote +1 / −1', 'feature'], ['+1 / −1', 'feature'], ['+1', 'feature'], ['−1', 'feature'],
    ['cloud gaming', 'feature'], ['émulation console', 'feature'], ['émulation', 'feature'], ['mods', 'feature'], ['benchmarks', 'feature'], ['FPS', 'feature'], ['frametime', 'feature'],
    ['accessoires de charge', 'feature'], ['câbles lumineux', 'feature'], ['casques de réalité virtuelle', 'feature'], ['réalité virtuelle', 'feature'], ['casques VR', 'feature'],
    ['smartphones', 'feature'], ['ordinateurs PC', 'feature'], ['PC', 'feature'], ['achats groupés', 'feature'], ['achat groupé', 'feature'], ['liste d’attente', 'feature'], ['liste d\'attente', 'feature'],

    // Prix / promotions
    ['offres de lancement', 'price'], ['offre de lancement', 'price'], ['prix promotionnel', 'price'], ['prix officiel', 'price'], ['prix final', 'price'],
    ['promotion', 'price'], ['promotions', 'price'], ['promo', 'price'], ['offre', 'price'], ['offres', 'price'], ['remise', 'price'], ['réduction', 'price'],
    ['−10 %', 'price'], ['−25 %', 'price'], ['-10 %', 'price'], ['-25 %', 'price'], ['10 %', 'price'], ['25 %', 'price'],
    ['prix', 'price'], ['PayPal', 'price'], ['paiement', 'price'], ['achat', 'price'], ['achats', 'price'], ['panier', 'price'], ['EUR', 'price'], ['euros', 'price'], ['€', 'price'],

    // Confidentialité / local / données
    ['RGPD', 'privacy'], ['confidentialité', 'privacy'], ['données personnelles', 'privacy'], ['données', 'privacy'], ['mémoire', 'privacy'],
    ['navigateur', 'privacy'], ['sans serveur d’inférence distant', 'privacy'], ['serveur d’inférence distant', 'privacy'], ['dans le navigateur', 'privacy'],
    ['cercle qui consulte', 'privacy'], ['audience', 'privacy'], ['profils évolutifs', 'privacy'], ['profil évolutif', 'privacy'],

    // Actions
    ['Lire l’article', 'action'], ['Lire l\'article', 'action'], ['Lire', 'action'], ['Ouvrir', 'action'], ['Ouvrir Keftech', 'action'], ['Ouvrir ViArtificial Labs', 'action'],
    ['Acheter', 'action'], ['Ajouter', 'action'], ['Ajouter à la caisse', 'action'], ['Installer', 'action'], ['Télécharger', 'action'], ['Configurer', 'action'],
    ['Rejoindre', 'action'], ['Publier', 'action'], ['Voter', 'action'], ['Créer', 'action'], ['Choisir', 'action'], ['Partager', 'action'], ['Explorer', 'action'], ['Explorer le rayon', 'action'],

    // Phrases clés transverses
    ['local-first', 'key-phrase'], ['IA local-first', 'key-phrase'], ['blog et forum', 'key-phrase'], ['blog + forum', 'key-phrase'],
    ['KiffStation est une plateforme web', 'key-phrase'], ['KiffStation est la plateforme web', 'key-phrase'], ['plateforme web', 'key-phrase'],
    ['PWA installable', 'key-phrase'], ['installable sur Android et iOS', 'key-phrase'], ['Android et iOS', 'key-phrase'],
    ['quatre applications', 'key-phrase'], ['4 applications', 'key-phrase'], ['Keftech, ViArtificial Labs, Videogames et Blogum', 'key-phrase'],
    ['réseau social hybride', 'key-phrase'], ['hybride blog/forum', 'key-phrase'], ['hybride blog et forum', 'key-phrase'],
    ['vote sans algorithme opaque', 'key-phrase'], ['sans algorithme opaque', 'key-phrase'], ['vous gardez la main', 'key-phrase'], ['garder la main', 'key-phrase'],
    ['les données, les modèles et les circuits de décision', 'key-phrase'], ['données, modèles et circuits', 'key-phrase']
  ];

  var TERM_TYPES = {};
  TERMS.forEach(function (row) {
    var key = row[0].toLocaleLowerCase('fr');
    if (!TERM_TYPES[key]) TERM_TYPES[key] = row[1];
  });

  var PATTERN = TERMS
    .map(function (row) { return row[0]; })
    .filter(function (term, index, list) { return list.indexOf(term) === index; })
    .sort(function (a, b) { return b.length - a.length; })
    .map(escapeRegExp)
    .join('|');

  var MATCHER = new RegExp('(^|[^\\p{L}\\p{N}_])(' + PATTERN + ')(?=$|[^\\p{L}\\p{N}_])', 'giu');

  var SKIP_SELECTOR = [
    'script', 'style', 'noscript', 'textarea', 'template', 'code', 'pre', 'kbd', 'samp',
    'a', 'strong', 'em', 'mark', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', '[data-ks-kw-skip]', '.ks-kw'
  ].join(',');

  var EXCLUDED_ARTICLES = [
    '.catalog-product', '.rayon-card', '.pack-card', '.sub-card', '.settings-card', '.setting-card',
    '.bilan-tile', '.import-card', '.product-card', '.novelty-card', '.ks-no-keyword'
  ].join(',');

  function escapeRegExp(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function termType(term) {
    return TERM_TYPES[String(term || '').toLocaleLowerCase('fr')] || 'keyword';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      'article .ks-kw,.ks-article .ks-kw,.article-block .ks-kw,.article-card .ks-kw,.article-about .ks-kw{',
      '  --ks-kw-color:#8fc0ff;',
      '  display:inline;',
      '  margin:0 .04em;',
      '  padding:.03em .30em;',
      '  border:1px solid color-mix(in srgb,var(--ks-kw-color) 36%,transparent);',
      '  border-radius:.45em;',
      '  background:color-mix(in srgb,var(--ks-kw-color) 13%,transparent);',
      '  color:var(--ks-kw-color);',
      '  font-weight:750;',
      '  text-decoration:inherit;',
      '  overflow-wrap:break-word;',
      '}',
      'article .ks-kw--keyword,.ks-article .ks-kw--keyword{--ks-kw-color:#8fc0ff;} /* classic */',
      'article .ks-kw--key-phrase,.ks-article .ks-kw--key-phrase{--ks-kw-color:#fff3b8;font-weight:800;} /* clair */',
      'article .ks-kw--app,.ks-article .ks-kw--app{--ks-kw-color:#c77dff;} /* vif */',
      'article .ks-kw--feature,.ks-article .ks-kw--feature{--ks-kw-color:#5ff2ff;} /* cyan vif */',
      'article .ks-kw--price,.ks-article .ks-kw--price{--ks-kw-color:#ffb347;} /* chaleureux */',
      'article .ks-kw--privacy,.ks-article .ks-kw--privacy{--ks-kw-color:#3dffd0;} /* jade */',
      'article .ks-kw--action,.ks-article .ks-kw--action{--ks-kw-color:#ff7fb6;} /* rose */',
      'article .ks-kw--code,.ks-article .ks-kw--code{--ks-kw-color:#00ffa3;}',
      'article strong.ks-kw,.ks-article strong.ks-kw{font-weight:850;}',
      'article em.ks-kw,.ks-article em.ks-kw{font-style:italic;}',
      /* Multicolor parfois : pas de noir, lisible sur fond clair/sombre. */
      'article .ks-kw--multicolor,.ks-article .ks-kw--multicolor{',
      '  color:transparent;-webkit-text-fill-color:transparent;',
      '  background:linear-gradient(90deg,#ffffff,#fff3b8,#5ff2ff,#ffb347,#ff7fb6,#c77dff,#8fc0ff,#ffffff);',
      '  background-size:320% 100%;',
      '  -webkit-background-clip:text;background-clip:text;',
      '  border-color:rgba(255,255,255,.32);',
      '}',
      '@supports not (background-clip:text){article .ks-kw--multicolor,.ks-article .ks-kw--multicolor{color:#ffffff;-webkit-text-fill-color:currentColor;}}',
      '@media (prefers-reduced-motion:no-preference){article .ks-kw--multicolor,.ks-article .ks-kw--multicolor{animation:ks-kw-multi 8s linear infinite;}}',
      '@keyframes ks-kw-multi{to{background-position:320% 0;}}',
      '@media (prefers-reduced-motion:reduce){article .ks-kw--multicolor,.ks-article .ks-kw--multicolor{animation:none!important;}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function isSkippedText(node) {
    var parent = node.parentNode;
    if (!parent || parent.nodeType !== 1) return true;
    if (parent.closest(SKIP_SELECTOR)) return true;
    if (!node.nodeValue || !node.nodeValue.trim()) return true;
    return false;
  }

  function markTerm(term, type, multicolor) {
    var mark = document.createElement('mark');
    mark.className = 'ks-kw ks-kw--' + (TYPES[type] ? type : 'keyword') + (multicolor ? ' ks-kw--multicolor' : '');
    mark.setAttribute('data-ks-kw-type', type);
    mark.textContent = term;
    return mark;
  }

  function colorizeTextNode(node, counter) {
    var text = node.nodeValue;
    var fragment = document.createDocumentFragment();
    var lastIndex = 0;
    var match;
    MATCHER.lastIndex = 0;

    while ((match = MATCHER.exec(text))) {
      var prefix = match[1] || '';
      var term = match[2];
      var start = match.index + prefix.length;
      var type = termType(term);
      var multicolor = (counter.value % 11 === 0);

      fragment.appendChild(document.createTextNode(text.slice(lastIndex, start)));
      fragment.appendChild(markTerm(term, type, multicolor));
      counter.value += 1;
      lastIndex = match.index + match[0].length;
    }

    if (!lastIndex) return;
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    if (node.parentNode) node.parentNode.replaceChild(fragment, node);
  }

  function classifyExisting(article) {
    article.querySelectorAll('strong').forEach(function (el) {
      if (el.classList.contains('ks-kw')) return;
      el.classList.add('ks-kw', TYPES[termType(el.textContent)] || 'ks-kw--keyword');
    });
    article.querySelectorAll('em').forEach(function (el) {
      if (el.classList.contains('ks-kw')) return;
      el.classList.add('ks-kw', 'ks-kw--key-phrase');
    });
    article.querySelectorAll('code').forEach(function (el) {
      if (el.classList.contains('ks-kw')) return;
      el.classList.add('ks-kw', 'ks-kw--code');
    });
  }

  function processArticle(article) {
    if (!article || article.nodeType !== 1 || article.matches(EXCLUDED_ARTICLES)) return;
    classifyExisting(article);

    var counter = { value: 0 };
    var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        return isSkippedText(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) { colorizeTextNode(node, counter); });
  }

  function findArticles(root) {
    var scope = root && root.nodeType === 1 ? root : document;
    var list = Array.prototype.slice.call(scope.querySelectorAll('article, .ks-article, .article-block, .article-card, .article-about'));
    return list.filter(function (el, index, arr) {
      if (el.matches(EXCLUDED_ARTICLES)) return false;
      return arr.indexOf(el) === index;
    });
  }

  function scan(root) {
    findArticles(root || document).forEach(processArticle);
  }

  function init() {
    injectStyle();
    scan(document);

    if (window.MutationObserver) {
      var observer = new MutationObserver(function (mutations) {
        var shouldScan = mutations.some(function (mutation) {
          return mutation.addedNodes && mutation.addedNodes.length;
        });
        if (shouldScan) scan(document);
      });
      observer.observe(document.documentElement || document.body, { childList: true, subtree: true });
    }
  }

  window.ksKeywordColorize = { scan: scan, processArticle: processArticle };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
