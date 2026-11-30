/* ==========================================================================
   KiffStation — accueil spatial
   - carrousel des quatre apps : œuf central, boutons en croix et flèches
   - ouverture du tiroir d'article de référence (contenu statique de index.html)
   - panneau de statistiques locales (window.KeffStats)
   ========================================================================== */
(function () {
  'use strict';

  var APPS = [
    {
      id: 'keftech',
      name: 'Keftech',
      mono: 'KT',
      subtitle: 'Boutique smart-tech · Kifftech / GifTech',
      icon: './Logo%20KeffTech.png',
      alt: 'Logo Keftech',
      color: '#2f8bff',
      article: 'article-keftech',
      href: './kifftech.store/',
      text: "Keftech est la boutique smart-tech de KiffStation, aussi appelée Kifftech, Kifftech.store ou GifTech. Elle réunit un catalogue de produits suivis de 2020 à 2026 : stations de charge, câbles lumineux, casques de réalité virtuelle, smartphones et ordinateurs sélectionnés pour le quotidien comme pour le jeu. Les offres de lancement vont de −10 % à −25 %, et la liste d’attente des achats groupés permet de regrouper la demande pour déclencher de meilleures conditions. Chaque fiche met en avant les caractéristiques utiles, les médias vérifiés et la disponibilité réelle du produit, avec un panier de démonstration pour préparer sa commande sans mauvaise surprise. Un point d’entrée clair pour équiper son bureau, son salon ou sa configuration gaming."
    },
    {
      id: 'viartificial-labs',
      name: 'ViArtificial Labs',
      mono: 'VA',
      subtitle: 'IA local-first · cos, SuperBots & BLM',
      icon: './Logo%20ViA.png',
      alt: 'Logo ViArtificial Labs',
      color: '#b84dff',
      article: 'article-viartificial-labs',
      href: './viartificial-labs/',
      text: "ViArtificial Labs, aussi appelée Vie Artificielle, est l’écosystème d’intelligence artificielle local-first de KiffStation. Il rassemble le langage déclaratif Co/Cos, les ateliers cos-cockpit et cos-editor, les agents SuperBots et les Matrix Logic Blocks. L’idée directrice est simple : faire tourner les moteurs linguistiques, la tokenisation, les embeddings et la génération contrôlée directement dans le navigateur, sans dépendre d’un serveur d’inférence distant. Vous gardez ainsi la main sur vos données, vos modèles et vos circuits de décision. Les créateurs peuvent prototyper un agent, assembler un pipeline, tester un modèle local ou documenter une logique métier avec des blocs réutilisables. Un terrain de jeu sérieux pour comprendre et construire l’IA de demain, à votre rythme et selon vos propres règles."
    },
    {
      id: 'videogames',
      name: 'Videogames',
      mono: 'VG',
      subtitle: 'Jeux, émulation & cloud gaming',
      icon: './Logo%20videogames%20keffstation.png',
      alt: 'Logo Videogames',
      color: '#ff7a18',
      article: 'article-videogames',
      href: './videogames/',
      text: "Videogames est le pôle gaming de KiffStation, également écrit Video Games. Il rassemble un catalogue de jeux rétro, indépendants et grands titres, des ressources d’émulation pour console et PC, des repères sur le cloud gaming, des mods et des benchmarks. Chaque fiche aide à passer d’une envie de jeu à une configuration concrète : réglages d’émulateur, shaders, netplay, latence et débit des services cloud, gestion des mods ou mesure des FPS et du frametime. Les comparatifs de matériel et les conseils d’optimisation permettent de tirer le meilleur d’un PC, d’une console ou d’une manette. Que vous cherchiez une pépite rétro, un titre compétitif ou un moyen de jouer sans grosse machine, Videogames sert de point de départ clair et documenté."
    },
    {
      id: 'blogum',
      name: 'Blogum',
      mono: 'BL',
      subtitle: 'Blog-forum social · sphères & votes',
      icon: './1794400646339.jpg',
      alt: 'Logo Blogum',
      color: '#ff3d9a',
      article: 'article-blogum',
      href: './blogum/',
      text: "Blogum, aussi orthographié Blogom, est le réseau social hybride de KiffStation. Il combine un blog personnel et un forum communautaire dans un même espace, organisé en plusieurs sphères et en cercles relationnels. Chaque publication peut être adressée à l’audience de votre choix : famille, amis, relations professionnelles, connaissances ou passions communes. Les lecteurs réagissent avec des votes +1 / −1, ce qui fait remonter les contenus utiles et mesure l’intérêt d’un sujet sans algorithme opaque. Les profils évoluent selon le cercle qui les consulte, et les discussions restent reliées aux articles qui les ont déclenchées. Blogum défend un réseau social lisible, où l’on comprend qui voit quoi, où l’écrit garde sa place et où la conversation peut rester éditoriale plutôt que bruyante."
    }
  ];

  /* Ordre visuel de la croix : haut, droite, bas, gauche. */
  var ORDER = ['keftech', 'blogum', 'viartificial-labs', 'videogames'];

  var egg = document.getElementById('ks-egg');
  var eggContent = document.getElementById('ks-egg-content');
  var eggIcon = document.getElementById('ks-egg-icon');
  var eggName = document.getElementById('ks-egg-name');
  var eggSub = document.getElementById('ks-egg-sub');
  var eggKicker = document.getElementById('ks-egg-kicker');
  var eggText = document.getElementById('ks-egg-text');
  var eggOpen = document.getElementById('ks-egg-open');
  var learnLink = document.getElementById('ks-learn');
  var prevBtn = document.getElementById('ks-prev');
  var nextBtn = document.getElementById('ks-next');
  var stage = document.getElementById('ks-stage');
  var appLinks = Array.prototype.slice.call(document.querySelectorAll('.ks-app-btn'));
  var statsBtn = document.getElementById('ks-stats-btn');

  var sheet = document.getElementById('ks-sheet');
  var sheetCard = sheet ? sheet.querySelector('.ks-sheet-card') : null;
  var sheetBody = document.getElementById('ks-sheet-body');
  var sheetKicker = document.getElementById('ks-sheet-kicker');
  var sheetTitle = document.getElementById('ks-sheet-title');
  var sheetClose = document.getElementById('ks-sheet-close');

  var current = 0;
  var lastFocus = null;

  function fallbackIcon(app) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<rect width="100" height="100" rx="22" fill="' + app.color + '"/>' +
      '<text x="50" y="63" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" ' +
      'font-size="34" font-weight="800" text-anchor="middle" fill="#ffffff">' + app.mono + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function setIcon(img, app) {
    if (!img) return;
    img.onerror = function () {
      img.onerror = null;
      img.src = fallbackIcon(app);
    };
    img.src = app.icon;
    img.alt = app.alt;
  }

  function indexOf(id) {
    for (var i = 0; i < APPS.length; i++) {
      if (APPS[i].id === id) return i;
    }
    return 0;
  }

  function setText(app) {
    if (!eggText) return;
    var p = eggText.querySelector('p');
    if (!p) {
      p = document.createElement('p');
      eggText.appendChild(p);
    }
    p.textContent = app.text;
    eggText.scrollTop = 0;
  }

  function setApp(id, options) {
    var index = indexOf(id);
    current = index;
    var app = APPS[current];

    if (egg) egg.style.setProperty('--ks-app', app.color);
    setIcon(eggIcon, app);
    if (eggName) eggName.textContent = app.name;
    if (eggSub) eggSub.textContent = app.subtitle;
    if (eggKicker) {
      var orderIndex = ORDER.indexOf(app.id);
      var number = String(orderIndex + 1);
      if (number.length < 2) number = '0' + number;
      eggKicker.textContent = number + ' / 04 · KiffStation';
    }
    setText(app);

    if (eggOpen) {
      eggOpen.href = app.href;
      eggOpen.setAttribute('aria-label', 'Ouvrir ' + app.name);
      eggOpen.title = 'Ouvrir ' + app.name;
    }

    if (learnLink) {
      learnLink.href = '#' + app.article;
      learnLink.setAttribute('aria-label', 'Lire l’article de référence ' + app.name);
      learnLink.title = 'Lire l’article de référence ' + app.name;
    }

    appLinks.forEach(function (link) {
      var active = link.getAttribute('data-app') === app.id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (eggContent && !(options && options.silent)) {
      eggContent.classList.remove('is-changing');
      void eggContent.offsetWidth;
      eggContent.classList.add('is-changing');
    }

    return app;
  }

  function step(delta) {
    var position = ORDER.indexOf(APPS[current].id);
    var nextId = ORDER[(position + delta + ORDER.length) % ORDER.length];
    setApp(nextId);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  appLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (typeof event.button === 'number' && event.button !== 0) return;
      var id = link.getAttribute('data-app');
      if (event.detail === 0) {
        /* Activation clavier : on met à jour l'œuf puis on laisse le lien s'ouvrir. */
        setApp(id, { silent: true });
        return;
      }
      event.preventDefault();
      setApp(id);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (sheet && sheet.classList.contains('is-open')) return;
    var target = event.target;
    var tag = (target && target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (target && target.isContentEditable)) return;
    if (target && target.closest && target.closest('.ks-egg-text')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  });

  if (stage) {
    var touchStartX = null;
    var touchStartY = null;
    stage.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) return;
      if (event.target && event.target.closest && event.target.closest('.ks-egg-text')) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (event) {
      if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      var dy = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
      step(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function kickerFor(app) {
    if (!sheetKicker) return;
    sheetKicker.innerHTML = '';
    var img = document.createElement('img');
    img.alt = '';
    img.width = 38;
    img.height = 38;
    img.onerror = function () {
      img.onerror = null;
      img.src = fallbackIcon(app);
    };
    img.src = app.icon;
    var label = document.createElement('span');
    label.textContent = app.name;
    sheetKicker.appendChild(img);
    sheetKicker.appendChild(label);
  }

  function openSheet(options) {
    if (!sheet || !sheetBody) return;
    lastFocus = document.activeElement;
    if (sheetTitle) sheetTitle.textContent = options.title || 'Panneau KiffStation';
    if (options.kicker) {
      if (sheetKicker) sheetKicker.innerHTML = options.kicker;
    } else if (sheetKicker) {
      sheetKicker.innerHTML = '';
    }
    sheetBody.innerHTML = options.body || '';
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    if (sheetClose) sheetClose.focus();
  }

  function closeSheet() {
    if (!sheet || !sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    if (location.hash && /^#article-/.test(location.hash)) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }

  function openArticle(app) {
    var source = document.getElementById(app.article);
    if (!source || !sheetBody) return;
    openSheet({ title: 'Article de référence — ' + app.name, body: '' });
    sheetBody.innerHTML = '';
    var clone = source.cloneNode(true);
    clone.removeAttribute('id');
    sheetBody.appendChild(clone);
    kickerFor(app);
    try { history.replaceState(null, '', '#' + app.article); } catch (e) {}
  }

  function openFromHash() {
    var hash = (location.hash || '').replace(/^#/, '');
    if (!hash) return;
    for (var i = 0; i < APPS.length; i++) {
      if (APPS[i].article === hash) {
        setApp(APPS[i].id, { silent: true });
        openArticle(APPS[i]);
        return;
      }
    }
  }

  if (learnLink) {
    learnLink.addEventListener('click', function (event) {
      event.preventDefault();
      openArticle(APPS[current]);
    });
  }

  if (sheetClose) sheetClose.addEventListener('click', closeSheet);
  if (sheet) {
    sheet.addEventListener('click', function (event) {
      if (event.target && event.target.hasAttribute('data-sheet-close')) closeSheet();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (!sheet || !sheet.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeSheet();
      return;
    }

    if (event.key === 'Tab' && sheetCard) {
      var focusables = sheetCard.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  function formatDuration(seconds) {
    var total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total < 60) return total + ' s';
    var minutes = Math.floor(total / 60);
    var rest = total % 60;
    if (minutes < 60) return minutes + ' min ' + rest + ' s';
    var hours = Math.floor(minutes / 60);
    return hours + ' h ' + (minutes % 60) + ' min';
  }

  function openStats() {
    var data = null;
    try {
      if (window.KeffStats && typeof window.KeffStats.get === 'function') data = window.KeffStats.get();
    } catch (e) { data = null; }

    if (!data) {
      openSheet({
        title: 'Statistiques de KiffStation',
        kicker: '<span>Statistiques locales</span>',
        body: '<div class="ks-article"><p>Les statistiques ne sont pas disponibles dans ce navigateur.</p></div>'
      });
      return;
    }

    var pages = data.pages || {};
    var links = data.links || {};
    var buttons = data.buttons || {};
    var pageKeys = Object.keys(pages);
    var totalViews = 0;
    var totalDuration = 0;
    var totalClicks = 0;

    pageKeys.forEach(function (key) {
      var page = pages[key] || {};
      totalViews += Number(page.views) || 0;
      totalDuration += Number(page.duration) || 0;
      totalClicks += Number(page.clicks) || 0;
    });

    var topPages = pageKeys.map(function (key) {
      return { key: key, views: Number((pages[key] || {}).views) || 0, duration: Number((pages[key] || {}).duration) || 0 };
    }).sort(function (a, b) { return b.views - a.views; }).slice(0, 6);

    var html = '<div class="ks-article">' +
      '<p>Ces mesures sont enregistrées localement dans ce navigateur. Elles ne sont pas publiées ni transmises par ce panneau.</p>' +
      '<div class="ks-stats-grid">' +
      '<div class="ks-stat"><span>Pages vues</span><strong>' + escapeHtml(totalViews) + '</strong></div>' +
      '<div class="ks-stat"><span>Temps cumulé</span><strong>' + escapeHtml(formatDuration(totalDuration)) + '</strong></div>' +
      '<div class="ks-stat"><span>Clics</span><strong>' + escapeHtml(totalClicks) + '</strong></div>' +
      '<div class="ks-stat"><span>Liens suivis</span><strong>' + escapeHtml(Object.keys(links).length + Object.keys(buttons).length) + '</strong></div>' +
      '</div>';

    if (topPages.length) {
      html += '<h3>Pages les plus consultées</h3><ul class="ks-link-list">';
      topPages.forEach(function (row) {
        html += '<li>' + escapeHtml(row.key) + ' — ' + escapeHtml(row.views) + ' vue(s), ' + escapeHtml(formatDuration(row.duration)) + '</li>';
      });
      html += '</ul>';
    } else {
      html += '<p>Aucune page enregistrée pour le moment.</p>';
    }

    html += '</div>';
    openSheet({ title: 'Statistiques de KiffStation', kicker: '<span>Statistiques locales</span>', body: html });
  }

  if (statsBtn) statsBtn.addEventListener('click', openStats);

  window.addEventListener('hashchange', openFromHash);

  function init() {
    setApp('keftech', { silent: true });
    openFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
