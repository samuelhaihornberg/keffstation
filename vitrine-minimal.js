/* ==========================================================================
   KiffStation — vitrine minimale
   - sélection de l'application affichée dans le cercle central
   - ouverture du tiroir d'article de référence (contenu statique de index.html)
   - panneau de statistiques locales (window.KeffStats)
   - miniature vidéo de l'en-tête
   ========================================================================== */
(function () {
  'use strict';

  var APPS = [
    {
      id: 'keftech',
      name: 'Keftech',
      mono: 'KT',
      icon: './Logo%20KeffTech.png',
      alt: 'Logo Keftech',
      color: '#1e6bff',
      article: 'article-keftech',
      href: './kifftech.store/'
    },
    {
      id: 'viartificial-labs',
      name: 'ViArtificial Labs',
      mono: 'VA',
      icon: './Logo%20ViA.png',
      alt: 'Logo ViArtificial Labs',
      color: '#b84dff',
      article: 'article-viartificial-labs',
      href: './viartificial-labs/'
    },
    {
      id: 'videogames',
      name: 'Videogames',
      mono: 'VG',
      icon: './Logo%20videogames%20keffstation.png',
      alt: 'Logo Videogames',
      color: '#ff6b00',
      article: 'article-videogames',
      href: './videogames/'
    },
    {
      id: 'blogum',
      name: 'Blogum',
      mono: 'BL',
      icon: './1794400646339.jpg',
      alt: 'Logo Blogum',
      color: '#ff3d9a',
      article: 'article-blogum',
      href: './blogum/'
    }
  ];

  var orb = document.getElementById('ks-orb');
  var orbIcon = document.getElementById('ks-orb-icon');
  var orbName = document.getElementById('ks-orb-name');
  var learnLink = document.getElementById('ks-learn');
  var prevBtn = document.getElementById('ks-prev');
  var nextBtn = document.getElementById('ks-next');
  var stage = document.getElementById('ks-stage');
  var dockLinks = Array.prototype.slice.call(document.querySelectorAll('.ks-dock-app'));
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

  function setApp(id, options) {
    var index = 0;
    for (var i = 0; i < APPS.length; i++) {
      if (APPS[i].id === id) { index = i; break; }
    }
    current = index;
    var app = APPS[current];

    if (orb) orb.style.setProperty('--ks-app', app.color);
    setIcon(orbIcon, app);
    if (orbName) orbName.textContent = app.name;

    if (learnLink) {
      learnLink.href = '#' + app.article;
      learnLink.setAttribute('aria-label', 'En savoir plus sur ' + app.name);
      learnLink.title = 'Lire l’article de référence ' + app.name;
    }

    dockLinks.forEach(function (link) {
      var active = link.getAttribute('data-app') === app.id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('data-active', 'true');
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('data-active');
        link.removeAttribute('aria-current');
      }
    });

    if (orb && !(options && options.silent)) {
      orb.classList.remove('is-changing');
      void orb.offsetWidth;
      orb.classList.add('is-changing');
    }

    return app;
  }

  function step(delta) {
    var next = (current + delta + APPS.length) % APPS.length;
    setApp(APPS[next].id);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  dockLinks.forEach(function (link) {
    link.addEventListener('mouseenter', function () { setApp(link.getAttribute('data-app')); });
    link.addEventListener('focus', function () { setApp(link.getAttribute('data-app')); });
  });

  document.addEventListener('keydown', function (event) {
    if (sheet && sheet.classList.contains('is-open')) return;
    var tag = (event.target && event.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (event.target && event.target.isContentEditable)) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  });

  if (stage) {
    var touchStartX = null;
    var touchStartY = null;
    stage.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) return;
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

  var video = document.getElementById('ks-header-video');
  var videoToggle = document.getElementById('ks-video-toggle');

  function syncVideoButton() {
    if (!video || !videoToggle) return;
    var playing = !video.paused && !video.ended;
    videoToggle.classList.toggle('is-playing', playing);
    videoToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    videoToggle.textContent = playing ? '❚❚' : '▶';
    videoToggle.setAttribute('aria-label', playing ? 'Mettre la vidéo de présentation en pause' : 'Lire la vidéo de présentation');
    videoToggle.title = playing ? 'Mettre la vidéo en pause' : 'Lire la vidéo de présentation';
  }

  if (video && videoToggle) {
    videoToggle.addEventListener('click', function () {
      if (video.paused || video.ended) {
        var play = video.play();
        if (play && typeof play.catch === 'function') play.catch(function () {});
      } else {
        video.pause();
      }
      syncVideoButton();
    });
    video.addEventListener('play', syncVideoButton);
    video.addEventListener('pause', syncVideoButton);
    video.addEventListener('ended', syncVideoButton);
    syncVideoButton();
  }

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
