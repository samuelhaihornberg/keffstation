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
      image: './articles/img/keftech.svg',
      imageAlt: 'Appareils smart-tech Keftech dans une lumière bleue et cyan',
      summary: 'La boutique smart-tech de KiffStation : un catalogue suivi de 2020 à 2026, des offres de lancement de −10 % à −25 % et des achats groupés pour déclencher de meilleures conditions.',
      text: "Keftech est la boutique smart-tech de KiffStation, aussi appelée Kifftech, Kifftech.store ou GifTech. Elle réunit un catalogue de produits suivis de 2020 à 2026 : stations de charge, câbles lumineux, casques de réalité virtuelle, smartphones et ordinateurs sélectionnés pour le quotidien comme pour le jeu. Les offres de lancement vont de −10 % à −25 %, et la liste d’attente des achats groupés permet de regrouper la demande pour déclencher de meilleures conditions. Chaque fiche met en avant les caractéristiques utiles, les médias vérifiés et la disponibilité réelle du produit, avec un panier de démonstration pour préparer sa commande sans mauvaise surprise. Un point d’entrée clair pour équiper son bureau, son salon ou sa configuration gaming."
    },
    {
      id: 'viartificial-labs',
      name: 'ViArtificial Labs',
      mono: 'ViA',
      subtitle: 'IA local-first · cos, SuperBots & BLM',
      icon: './Logo%20ViA.png',
      alt: 'Logo ViA — Vie Artificial Labs',
      color: '#b84dff',
      article: 'article-viartificial-labs',
      href: './viartificial-labs/',
      image: './articles/img/viartificial-labs.svg',
      imageAlt: 'Réseau neuronal violet et cyan de ViArtificial Labs',
      summary: 'L’IA local-first dans le navigateur : le langage Co/Cos, cos-cockpit et cos-editor, les agents SuperBots et les Matrix Logic Blocks, sans serveur d’inférence distant.',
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
      image: './articles/img/videogames.svg',
      imageAlt: 'Manette, borne d’arcade et console dans une lumière orange',
      summary: 'Le pôle gaming de KiffStation : jeux rétro et modernes, émulation console et PC, cloud gaming, mods et benchmarks, avec des fiches de configuration concrètes.',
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
      image: './articles/img/blogum.svg',
      imageAlt: 'Sphères et cercles relationnels du réseau Blogum',
      summary: 'Un réseau social hybride : blog personnel et forum communautaire, sphères d’audience, cercles relationnels et votes +1 / −1 pour faire remonter les contenus utiles.',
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
  var starsCanvas = document.getElementById('ks-stars');
  var system = document.getElementById('ks-hero');

  var current = 0;
  var lastFocus = null;
  var starField = null;
  var ringHue = 0;
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    reduceMotion = false;
  }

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

  /* ------------------------------------------------------------------
     Anneaux réactifs : la teinte du dégradé tourne à chaque geste.
     ------------------------------------------------------------------ */
  var STAR_COLORS = [
    '#ffffff', '#9fd4ff', '#ffe14d', '#ff9a3d', '#ff4d5e', '#5dff9d',
    '#3dffd0', '#ff3dd8', '#ff7fb6', '#5ff2ff', '#b57bff', '#ffffff'
  ];

  function nowMs() {
    return (window.performance && typeof window.performance.now === 'function')
      ? window.performance.now()
      : Date.now();
  }

  function bumpRings(step) {
    ringHue = (ringHue + step) % 360;
    if (ringHue < 0) ringHue += 360;
    document.documentElement.style.setProperty('--ks-hue', ringHue.toFixed(1) + 'deg');
    if (system) {
      system.classList.add('is-reacting');
      window.clearTimeout(bumpRings._timer);
      bumpRings._timer = window.setTimeout(function () {
        system.classList.remove('is-reacting');
      }, 430);
    }
  }

  /* ------------------------------------------------------------------
     Ciel d'étoiles : peu d'étoiles, fondu, vagues pulsatives, réactions.
     ------------------------------------------------------------------ */
  function initStarfield() {
    var canvas = starsCanvas;
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var w = 0;
    var h = 0;
    var dpr = 1;
    var stars = [];
    var waves = [];
    var nextAuto = 0;
    var last = 0;
    var resizeTimer = 0;

    function build() {
      var count = Math.max(10, Math.min(20, Math.round((w * h) / 90000)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.55 + Math.random() * 1.3,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
          base: 0.4 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.16 + Math.random() * 0.5,
          blink: Math.random() < 0.42,
          sparkle: Math.random() < 0.18,
          boost: 0
        });
      }
    }

    function resize() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduceMotion) drawStill();
    }

    function drawStar(star, now, t, dt) {
      var x = star.x * w;
      var y = star.y * h;
      var twinkle = 0.55 + 0.45 * Math.sin(t * star.speed + star.phase);
      var alpha = star.base * twinkle;

      if (star.blink) {
        var cycle = 0.5 + 0.5 * Math.sin(t * 0.16 + star.phase * 1.9);
        alpha *= Math.pow(cycle, 1.8);
      }

      for (var k = 0; k < waves.length; k++) {
        var wave = waves[k];
        var age = (now - wave.start) / wave.duration;
        if (age < 0 || age > 1.2) continue;
        var radius = Math.min(age, 1) * wave.maxR;
        var dx = x - wave.x;
        var dy = y - wave.y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        var band = 36 + Math.min(age, 1) * 78;
        var gap = Math.abs(distance - radius);
        if (gap < band) {
          var impact = (1 - gap / band) * Math.max(0, 1 - age) * wave.strength;
          if (impact > 0) alpha = Math.min(1, alpha + impact * 0.95);
        }
      }

      if (star.boost > 0.01) {
        alpha = Math.min(1, alpha + star.boost);
        star.boost *= Math.exp(-dt * 3.2);
      }

      if (alpha < 0.025) return;

      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = star.color;
      ctx.shadowColor = star.color;
      ctx.shadowBlur = alpha > 0.6 ? 7 : 3;

      if (star.sparkle) {
        ctx.beginPath();
        ctx.arc(x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, alpha * 0.5);
        ctx.fillRect(x - star.r * 3.4, y - 0.4, star.r * 6.8, 0.8);
        ctx.fillRect(x - 0.4, y - star.r * 3.4, 0.8, star.r * 6.8);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    function drawStill() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) drawStar(stars[i], 0, 0, 0.016);
    }

    function addWave(x, y, strength) {
      var wave = {
        x: typeof x === 'number' ? x : w * 0.5,
        y: typeof y === 'number' ? y : h * 0.42,
        start: nowMs(),
        duration: 1100 + Math.random() * 550,
        maxR: Math.max(w, h) * 0.72,
        strength: strength || 0.9
      };
      waves.push(wave);
      if (waves.length > 6) waves.shift();

      for (var i = 0; i < stars.length; i++) {
        var dx = stars[i].x * w - wave.x;
        var dy = stars[i].y * h - wave.y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 175) {
          var boost = (1 - distance / 175) * wave.strength * 0.7;
          if (boost > stars[i].boost) stars[i].boost = boost;
        }
      }
    }

    function frame(now) {
      if (!last) last = now;
      var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      var t = now / 1000;

      ctx.clearRect(0, 0, w, h);

      if (now > nextAuto) {
        addWave(Math.random() * w, Math.random() * h, 0.5 + Math.random() * 0.4);
        nextAuto = now + 4200 + Math.random() * 5200;
      }

      for (var i = waves.length - 1; i >= 0; i--) {
        if (now - waves[i].start > waves[i].duration * 1.3) waves.splice(i, 1);
      }

      for (var j = 0; j < stars.length; j++) drawStar(stars[j], now, t, dt);

      window.requestAnimationFrame(frame);
    }

    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 140);
    }, { passive: true });

    resize();

    if (!reduceMotion) {
      nextAuto = nowMs() + 2400;
      window.requestAnimationFrame(frame);
    }

    return {
      pulse: function (strength) {
        addWave(Math.random() * w, Math.random() * h, strength || 0.85);
      },
      pulseAt: function (x, y, strength) {
        addWave(x, y, strength || 1);
      }
    };
  }

  function bindReactions() {
    document.addEventListener('pointerdown', function (event) {
      if (typeof event.button === 'number' && event.button !== 0) return;
      bumpRings(14);
      if (starField) starField.pulseAt(event.clientX, event.clientY, 1);
    }, { passive: true });

    var lastWheel = 0;
    window.addEventListener('wheel', function (event) {
      var stamp = Date.now();
      if (stamp - lastWheel < 170) return;
      lastWheel = stamp;
      bumpRings(6);
      if (starField) starField.pulseAt(event.clientX, event.clientY, 0.55);
    }, { passive: true });

    var lastScroll = 0;
    document.addEventListener('scroll', function () {
      var stamp = Date.now();
      if (stamp - lastScroll < 180) return;
      lastScroll = stamp;
      bumpRings(4);
      if (starField) starField.pulse(0.4);
    }, { passive: true, capture: true });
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

    if (!(options && options.silent)) {
      bumpRings(26);
      if (starField) starField.pulse(0.9);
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

  function readerPosition(index) {
    var number = String(index + 1);
    if (number.length < 2) number = '0' + number;
    var total = String(APPS.length);
    if (total.length < 2) total = '0' + total;
    return number + ' / ' + total;
  }

  function renderArticle(app, options) {
    if (!sheetBody) return;
    var source = document.getElementById(app.article);
    if (!source) return;

    var index = indexOf(app.id);
    var prevApp = APPS[(index - 1 + APPS.length) % APPS.length];
    var nextApp = APPS[(index + 1) % APPS.length];
    var dots = '';
    for (var i = 0; i < APPS.length; i++) {
      var active = i === index;
      dots += '<button type="button" class="ks-reader-dot' + (active ? ' is-active' : '') + '" data-reader-index="' + i + '"' +
        ' aria-label="Lire l’article ' + escapeHtml(APPS[i].name) + '"' +
        (active ? ' aria-current="true"' : '') + '></button>';
    }

    var appName = escapeHtml(app.name);
    var prevName = escapeHtml(prevApp.name);
    var nextName = escapeHtml(nextApp.name);

    var html = '<div class="ks-reader" style="--reader-app:' + app.color + '" tabindex="-1">' +
      '<div class="ks-reader-top"><span>Article ' + escapeHtml(readerPosition(index)) + '</span><span>' + appName + '</span></div>' +
      '<figure class="ks-reader-hero">' +
        '<img src="' + escapeHtml(app.image) + '" alt="' + escapeHtml(app.imageAlt) + '" width="1200" height="675" loading="eager" decoding="async">' +
        '<figcaption>' + escapeHtml(app.imageAlt) + '</figcaption>' +
      '</figure>' +
      '<div class="ks-reader-summary">' +
        '<span class="ks-reader-badge">L’essentiel</span>' +
        '<p>' + escapeHtml(app.summary) + '</p>' +
      '</div>' +
      '<div class="ks-reader-full"></div>' +
      '<nav class="ks-reader-nav" aria-label="Changer d’article">' +
        '<button type="button" class="ks-reader-btn" data-reader-prev aria-label="Article précédent : ' + prevName + '">← ' + prevName + '</button>' +
        '<div class="ks-reader-dots">' + dots + '</div>' +
        '<button type="button" class="ks-reader-btn" data-reader-next aria-label="Article suivant : ' + nextName + '">' + nextName + ' →</button>' +
      '</nav>' +
      '<p class="ks-reader-swipe">Lecture simple et complète dans un même panneau. Glissez <strong>à gauche ou à droite</strong> pour changer d’article.</p>' +
      '<div class="ks-reader-foot">' +
        '<a class="ks-cta" href="' + escapeHtml(app.href) + '" aria-label="Ouvrir ' + appName + '">Ouvrir ' + appName + '</a>' +
        '<button type="button" class="ks-cta ks-cta--ghost" data-reader-close>Fermer le lecteur</button>' +
      '</div>' +
    '</div>';

    sheetBody.innerHTML = html;
    if (sheetCard) sheetCard.scrollTop = 0;

    var reader = sheetBody.querySelector('.ks-reader');
    var full = sheetBody.querySelector('.ks-reader-full');
    if (full) {
      var clone = source.cloneNode(true);
      clone.removeAttribute('id');
      full.appendChild(clone);
    }
    if (sheetTitle) sheetTitle.textContent = 'Article de référence — ' + app.name;

    var prevButton = sheetBody.querySelector('[data-reader-prev]');
    var nextButton = sheetBody.querySelector('[data-reader-next]');
    var closeButton = sheetBody.querySelector('[data-reader-close]');
    if (prevButton) {
      prevButton.addEventListener('click', function () {
        goToArticle(index - 1, { focus: true });
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () {
        goToArticle(index + 1, { focus: true });
      });
    }
    if (closeButton) closeButton.addEventListener('click', closeSheet);

    Array.prototype.forEach.call(sheetBody.querySelectorAll('[data-reader-index]'), function (dot) {
      dot.addEventListener('click', function () {
        goToArticle(Number(dot.getAttribute('data-reader-index')), { focus: true });
      });
    });

    if (reader && options && options.animate) {
      reader.classList.remove('is-swapping');
      void reader.offsetWidth;
      reader.classList.add('is-swapping');
    }
    if (reader && options && options.focus) {
      try { reader.focus({ preventScroll: true }); } catch (e) { reader.focus(); }
    }

    bumpRings(12);
    if (starField) starField.pulse(0.7);
  }

  function goToArticle(index, options) {
    if (!APPS.length) return;
    var normalized = ((index % APPS.length) + APPS.length) % APPS.length;
    var app = APPS[normalized];
    setApp(app.id, { silent: true });
    renderArticle(app, { animate: true, focus: !!(options && options.focus) });
    try { history.replaceState(null, '', '#' + app.article); } catch (e) {}
  }

  function openArticle(app) {
    if (!sheet || !sheetBody) return;
    var source = document.getElementById(app.article);
    if (!source) return;
    if (!sheet.classList.contains('is-open')) {
      lastFocus = document.activeElement;
      sheet.classList.add('is-open');
      sheet.setAttribute('aria-hidden', 'false');
    }
    kickerFor(app);
    renderArticle(app, { animate: false, focus: false });
    if (sheetClose) sheetClose.focus();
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

  if (sheetCard) {
    var sheetTouchX = null;
    var sheetTouchY = null;

    sheetCard.addEventListener('touchstart', function (event) {
      if (!sheet || !sheet.classList.contains('is-open')) return;
      if (!sheetBody || !sheetBody.querySelector('.ks-reader')) return;
      if (!event.touches || event.touches.length !== 1) return;
      sheetTouchX = event.touches[0].clientX;
      sheetTouchY = event.touches[0].clientY;
    }, { passive: true });

    sheetCard.addEventListener('touchend', function (event) {
      if (sheetTouchX === null || !event.changedTouches || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - sheetTouchX;
      var dy = event.changedTouches[0].clientY - sheetTouchY;
      sheetTouchX = null;
      sheetTouchY = null;
      if (Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      goToArticle(current + (dx < 0 ? 1 : -1), { focus: false });
    }, { passive: true });
  }

  document.addEventListener('keydown', function (event) {
    if (!sheet || !sheet.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeSheet();
      return;
    }

    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && sheetBody && sheetBody.querySelector('.ks-reader')) {
      event.preventDefault();
      goToArticle(current + (event.key === 'ArrowRight' ? 1 : -1), { focus: true });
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
    starField = initStarfield();
    bindReactions();
    setApp('keftech', { silent: true });
    openFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
