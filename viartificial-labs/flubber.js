/* Flubber.js — avatar 2.5D souriant, animé, avec boutons de forme et de couleur.
   Chaque superbot a son propre flubber petit dans un coin de sa bulle.
   Pas d'image générée : formes SVG dessinées à la main.
   Le miroir fractal = 3 copies plus petites du même flubber.
   Couleurs : 5 teintes via second bouton.
   Emojis max 3 autour du flubber selon dernière réponse.
   Clavier : aucune requête réseau pour le son.
*/

(function () {
  'use strict';

  // Configuration
  var flubberConfig = {
    shapes: ['flubber', 'crystal', 'fluid', 'electric', 'root', 'cell', 'star', 'animal', 'stick-emoji', 'fractal'],
    tints: ['rose', 'ciel', 'vert', 'violet', 'orange'],
    floatSpeed: 3000, // ms pour l'animation de flottement
    smileIntensity: 0.3
  };

  // État courant
  var currentState = {
    shapeIndex: 0, // index dans shapes[]
    tintIndex: 0,  // index dans tints[]
    botTintMap: { // tint par bot
      via: 0,
      guideoplan: 1,
      theo: 2,
      btb: 3,
      golemotor: 4,
      geeko: 0,
      geekette: 1
    }
  };

  // DOM references
  var dom = {};

  // Initialiser l'avatar flubber pour un bot donné
  function initFlubber(botId, container) {
    var tintIndex = currentState.botTintMap[botId] || 0;
    var shapeName = currentState.shapes[currentState.shapeIndex];

    var avatar = document.createElement('div');
    avatar.className = 'flubber-avatar flubber-' + botId;
    avatar.setAttribute('data-bot', botId);
    avatar.setAttribute('aria-label', 'Flubber ' + botId);

    // Créer le shape SVG
    var shape = createFlubberShape(shapeName, tintIndex);
    avatar.appendChild(shape);

    // Ajouter le bouton de shape cycling
    var shapeBtn = document.createElement('button');
    shapeBtn.className = 'shape-btn';
    shapeBtn.setAttribute('data-action', 'shape');
    shapeBtn.setAttribute('aria-label', 'Shape suivante');
    shapeBtn.innerHTML = '▭'; // placeholder
    shapeBtn.onclick = function(e) { cycleShape(e, botId); };
    avatar.appendChild(shapeBtn);

    // Ajouter le bouton de couleur
    var colorBtn = document.createElement('button');
    colorBtn.className = 'color-btn';
    colorBtn.setAttribute('data-action', 'color');
    colorBtn.setAttribute('aria-label', 'Couleur suivante');
    colorBtn.style.background = getTintColor(tintIndex);
    colorBtn.onclick = function(e) { cycleColor(e, botId); };
    avatar.appendChild(colorBtn);

    // Ajouter les emojis autour du flubber (max 3)
    addEmojisAround(avatar, botId);

    container.appendChild(avatar);
    dom['avatar-' + botId] = avatar;
    dom['shapeBtn-' + botId] = shapeBtn;
    dom['colorBtn-' + botId] = colorBtn;
  }

  // Créer un shape SVG flat/souriant
  function createFlubberShape(name, tintIndex) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '32');
    svg.setAttribute('height', '32');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-hidden', 'true');

    var rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', '32');
    rect.setAttribute('height', '32');
    rect.setAttribute('rx', '16');
    rect.setAttribute('ry', '16');

    // Couleur de base selon la teinte
    var colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffe67a'];
    var baseColor = colors[tintIndex % colors.length];

    rect.setAttribute('fill', baseColor);

    // Added smile using quadratic curve
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', '#ffffff');
    // Smile: a simple curve across the bottom
    var smilePath = 'M 2 18 C 10 22, 22 22, 30 18';
    path.setAttribute('d', smilePath);
    path.setAttribute('transform', 'translate(1, 1)');

    svg.appendChild(rect);
    svg.appendChild(path);

    return svg;
  }

  // Obtenir la couleur de teinte
  function getTintColor(index) {
    var colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffe67a'];
    return colors[index % colors.length];
  }

  // Ajouter les emojis autour du flubber (max 3)
  function addEmojisAround(avatar, botId) {
    var emojis = ['🤗', '👋', '💬'];
    var emojiData = {
      via: ['🤗', '👋', '💬'],
      guideoplan: ['🧭', '👋', '💬'],
      theo: ['📚', '👋', '💬'],
      btb: ['🛡️', '👋', '💬'],
      golemotor: ['⚙️', '👋', '💬'],
      geeko: ['🧑‍💻', '👋', '💬'],
      geekette: ['👩‍💻', '👋', '💬']
    };

    var emojis = emojiData[botId] || ['🤗', '👋', '💬'];
    var emojiContainer = document.createElement('div');
    emojiContainer.className = 'emoji-circle';

    for (var i = 0; i < 3; i++) {
      var span = document.createElement('span');
      span.textContent = emojis[i] || '🤗';
      span.className = 'emoji-circle';
      emojiContainer.appendChild(span);
    }

    avatar.appendChild(emojiContainer);
  }

  // Cycle la shape (shape suivante)
  function cycleShape(event, botId) {
    event.stopPropagation();
    currentState.shapeIndex = (currentState.shapeIndex + 1) % currentState.shapes.length;
    var shapeName = currentState.shapes[currentState.shapeIndex];

    // Mettre à jour tous les avatars
    Object.keys(dom).forEach(function(key) {
      if (key.startsWith('avatar-')) {
        var avatar = dom[key];
        var shape = avatar.querySelector('svg');
        if (shape) {
          avatar.removeChild(shape);
          avatar.appendChild(createFlubberShape(shapeName, currentState.botTintMap[botId] || 0));
        }
      }
    });

    // Mettre à jour le bouton actif
    document.querySelectorAll('.shape-btn').forEach(function(btn) { btn.classList.remove('active'); });
    event.target.classList.add('active');
  }

  // Cycle la couleur
  function cycleColor(event, botId) {
    event.stopPropagation();
    currentState.tintIndex = (currentState.tintIndex + 1) % currentState.tints.length;

    // Mettre à jour la couleur du bouton et du filtre CSS
    var avatar = document.querySelector('.flubber-avatar[data-bot="' + botId + '"]');
    if (avatar) {
      var colorBtn = avatar.querySelector('.color-btn');
      var shape = avatar.querySelector('svg');

      if (colorBtn) {
        colorBtn.style.background = getTintColor(currentState.tintIndex);
      }
      if (shape) {
        shape.style.filter = 'hue-rotate(' + (currentState.botTintMap[botId] * 30 + currentState.tintIndex * 50) + 'deg)';
      }
    }

    // Mettre à jour le bouton actif
    document.querySelectorAll('.color-btn').forEach(function(btn) { btn.classList.remove('active'); });
    event.target.classList.add('active');
  }

  // Créer le miroir fractal (3 copies plus petites)
  function createFractalMirror(container, botId) {
    var avatar = container.querySelector('.flubber-avatar');
    if (!avatar) return;

    for (var i = 0; i < 3; i++) {
      var mirror = document.createElement('div');
      mirror.className = 'flubber-avatar fractal-mirror';
      mirror.style.width = (20 - i * 5) + 'px';
      mirror.style.height = (20 - i * 5) + 'px';
      mirror.style.left = (parseFloat(getComputedStyle(avatar).left) + 8 + i * 6) + 'px';
      mirror.style.top = (parseFloat(getComputedStyle(avatar).top) + 8 + i * 6) + 'px';
      mirror.style.background = 'transparent';
      mirror.style.border = '1px solid rgba(184,77,255,.3)';
      mirror.style.borderRadius = '50%';
      mirror.style.boxShadow = '0 0 5px rgba(184,77,255,.3)';
      mirror.style.position = 'absolute';
      avatar.appendChild(mirror);
    }
  }

  // Exposer les fonctions
  window.initFlubber = initFlubber;
  window.createFractalMirror = createFractalMirror;

})();