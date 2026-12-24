/* Bot Parser — envoie le même message à chaque bot via le même moteur.
   Lit bots.json, itère sur chaque bot dont l'id est dans la liste connue,
   appelle ViaProviders.chat avec le même message, affiche la réponse immédiate
   avec les balises BLM et le métier du bot en lignes au-dessus.
   Moteur partagé : local (WASM CPU), Ollama ou endpoint session — tel quel.
   Pas de nouveau framework, pas de clé API inventée.
   Affiche l'erreur réelle de providers.js si le moteur n'est pas prêt.
   Affiche chaque réponse dans le fil dès qu'elle arrive.
   Aucun panneau caché, affichage en colonne unique.
   Les 4 blocs BLM (cohérence, décision, précision, détail) sont mémorisés
   en localStorage sous via-blocs. Le métier de chaque bot vient de bots.json.
   Ces lignes s'affichent au-dessus du texte de réponse, pas dans un second chat.
*/

(function () {
  'use strict';

  // Génération d'un ID de séance unique au chargement du parser
  var sessionId = 'ses-' + Date.now().toString(36).slice(2) + '-' + Math.random().toString(36).slice(2, 8);

  // Liste des ids de bots à traiter (dans l'ordre souhaité)
  var knownBotIds = ['via', 'guideoplan', 'theo', 'btb', 'golemotor', 'geeko', 'geekette'];

  // Récupère la liste complète depuis bots.json (pour noms/avatars/métier)
  function loadBotDescriptions() {
    var desc = {};
    try {
      var data = JSON.parse(sessionStorage.getItem('bots.json') || 'null');
      if (data && data.bots) {
        data.bots.forEach(function (b) {
          // Métier = specialty ou role, fallback sur le id
          var metier = b.specialty || b.role || b.id;
          desc[b.id] = {
            name: b.name,
            avatar: b.avatar,
            metier: metier,
            tags: b.tags || []
          };
        });
      }
    } catch (e) {}
    // Fallback : descriptions minimales par défaut
    if (Object.keys(desc).length === 0) {
      desc = {
        via: { name: 'ViA', avatar: '🪞', metier: 'Sociabilité : échanges chaleureux', tags: ['Échanges'] },
        guideoplan: { name: 'GuideoPlan', avatar: '🧭', metier: 'Orchestrateur principal : plans et organisation', tags: ['Plans', 'Organisation'] },
        theo: { name: 'Theo', avatar: '📚', metier: 'Narration, interprétation et traduction', tags: ['Narration', 'Lecture'] },
        btb: { name: 'B.T.B.', avatar: '🛡️', metier: 'Code, débogage, tests techniques', tags: ['Code', 'Tests'] },
        golemotor: { name: 'GoleMotor', avatar: '⚙️', metier: 'Ingénieur : architectures et moteurs', tags: ['Architecture', 'Moteur'] },
        geeko: { name: 'Geeko', avatar: '🧑‍💻', metier: 'Partenaire de jeu et de projets', tags: ['Jeu', 'Projets'] },
        geekette: { name: 'Geekette', avatar: '👩‍💻', metier: 'Stratégie et mise en forme multimédia', tags: ['Multimedia', 'Stratégie'] }
      };
    }
    return desc;
  }

  // Counter de messages dans la séance (stocké en session)
  function getMessageCounter() {
    var cnt = sessionStorage.getItem('cos-message-cnt');
    return cnt ? parseInt(cnt, 10) : 0;
  }
  function incrementMessageCounter() {
    var cnt = getMessageCounter() + 1;
    sessionStorage.setItem('cos-message-cnt', cnt.toString());
    return cnt;
  }

  // Stockage des balises BLM en localStorage sous via-blocs
  function loadBlocMémo() {
    var blmsStr = localStorage.getItem('via-blocs');
    var blms = [];
    try {
      blms = blmsStr ? JSON.parse(blmsStr) : [];
    } catch (e) {
      blms = [];
    }
    // S'assurer que tous les 4 blocs existent
    var blocsDefaut = ['cohérence', 'décision', 'précision', 'détail'];
    blocsDefaut.forEach(function(b) {
      if (!blms.includes(b)) blms.push(b);
    });
    return blms;
  }
  function saveBlocMémo(blmsChecked) {
    // ne garder que les valeurs valides
    var valid = ['cohérence', 'décision', 'précision', 'détail'];
    var filtered = blmsChecked.filter(function(b) { return valid.includes(b); });
    localStorage.setItem('via-blocs', JSON.stringify(filtered));
  }

  // Décide quels blocs BLM sont cochés (liés aux checkboxes de via.html)
  function getBlocCoches() {
    var checked = [];
    // Essayer de trouver les checkboxes dans le DOM (via.html peut les avoir)
    var inputs = document.querySelectorAll('input[name="blm"]:checked');
    inputs.forEach(function(r) { checked.push(r.value); });
    // Compléter avec ce qui est en localStorage au besoin
    return checked;
  }
  function setBlocCochesFromStorage() {
    var stored = loadBlocMémo();
    // Appliquer le stockage aux checkboxes si elles existent
    var inputs = document.querySelectorAll('input[name="blm"]');
    inputs.forEach(function(r) {
      r.checked = stored.includes(r.value);
    });
  }

  // Quatre noms de blocs BLM
  var blmNoms = ['cohérence', 'décision', 'précision', 'détail'];

  // Construit la chaîne de métadonnées BLM + métier à prépendre au prompt
  function buildPromptMetadata(botMetier, blmsCoches) {
    var lignes = [];

    // Ligne BLM : les cases cochées
    if (blmsCoches && blmsCoches.length > 0) {
      var blmLabels = {
        cohérence: 'cohérence',
        décision: 'décision',
        précision: 'précision',
        détail: 'détail'
      };
      var blmText = blmsCoches.map(function(b) { return blmLabels[b] || b; }).join(' | ');
      lignes.push('BLM: ' + blmText);
    } else {
      lignes.push('BLM: (aucune case cochée)');
    }

    // Ligne métier du bot
    if (botMetier) {
      lignes.push('Métier: ' + botMetier);
    } else {
      lignes.push('Métier: (non défini)');
    }

    return lignes.join(' | ');
  }

  // Ajoute un message dans le fil avec le nom du bot, les métadonnées BLM + métier,
  // et le contenu de la réponse en dessous.
  function addBotMessage(thread, botName, botMetier, content, blmsCoches) {
    var msgCounter = incrementMessageCounter();
    var id_co = botName + '-' + msgCounter;
    var id_cos = sessionId;

    // Créer l'élément de réponse principal
    var responseDiv = document.createElement('div');
    responseDiv.className = 'blm-response';
    responseDiv.setAttribute('data-id-co', id_co);
    responseDiv.setAttribute('data-id-cos', id_cos);

    // Ligne métadonnées BLM + métier (au-dessus du texte)
    var metaDiv = document.createElement('div');
    metaDiv.className = 'blm-meta';
    metaDiv.textContent = buildPromptMetadata(botMetier, blmsCoches);

    // Texte de la réponse
    var textDiv = document.createElement('div');
    textDiv.className = 'blm-response-text';
    textDiv.textContent = content;

    // Assemblage : métadonnées d'abord, puis le texte
    responseDiv.appendChild(metaDiv);
    responseDiv.appendChild(textDiv);

    // Enregistrer la balise CoS en sessionStorage
    var tags = loadBlocMémo();
    // Ajouter cette balise si elle n'existe pas déjà (basé sur id_co + id_cos)
    var tagExists = tags.some(function(t) { return t.id_co === id_co && t.id_cos === sessionId; });
    if (!tagExists) {
      tags.push({ id_co: id_co, id_cos: sessionId });
      saveBlocMémo(tags); // saveBlocMémo attend un tableau
    }

    // Ajouter au thread
    thread.appendChild(responseDiv);
    thread.scrollTop = thread.scrollHeight;
  }

  // Point d'entrée : appelle run() après que le DOM soit prêt
  function run(message) {
    var thread = document.getElementById('thread');
    if (!thread) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { run(message); });
      }
      return;
    }

    // S'assurer que les checkboxes BLM reflètent le stockage
    setBlocCochesFromStorage();

    var botDescs = loadBotDescriptions();
    var botsById = {};

    try {
      var botsData = JSON.parse(sessionStorage.getItem('bots.json') || 'null');
      if (botsData && botsData.bots) {
        botsData.bots.forEach(function (b) { botsById[b.id] = b; });
      }
    } catch (e) {}

    // Récupérer les BLM cochés depuis localStorage
    var blmsCoches = getBlocCoches();

    // Pour chaque bot connu, envoyer le même message
    knownBotIds.forEach(function (botId) {
      var bot = botsById[botId];
      if (!bot) return;

      // Métier de ce bot
      var botMetier = bot.metier || bot.specialty || bot.role || 'Non défini';

      // Vérifier si le moteur local est prêt via ViaLocalEngine
      var sm = window.ViaLocalEngine ? ViaLocalEngine.summary() : null;
      var engineReady = false;
      var engineError = null;

      try {
        if (sm && sm.state === 'ready') {
          engineReady = true;
        } else if (window.ViaLocalEngine && window.ViaLocalEngine.getLoadState) {
          var ls = window.ViaLocalEngine.getLoadState();
          if (ls && ls.state === 'ready') {
            engineReady = true;
          } else {
            engineError = ls.detail || 'Moteur non chargé';
          }
        } else {
          engineError = 'Aucun moteur local détecté';
        }
      } catch (e) {
        engineError = (e && e.message) || 'Erreur inconnue';
      }

      // Si moteur prêt, lancer l'appel
      if (engineReady) {
        try {
          ViaProviders.chat({ id: botId, text: message, role: 'user' }, {}, function (reponse) {
            // Afficher la réponse avec métadonnées BLM + métier
            addBotMessage(thread, bot.name || botId, botMetier, reponse, blmsCoches);
          }, function (err) {
            addBotMessage(thread, bot.name || botId, botMetier, 'Erreur : ' + (err && err.message || err || 'Erreur inconnue'), blmsCoches);
          });
        } catch (e) {
          addBotMessage(thread, bot.name || botId, botMetier, 'Erreur : ' + (e && e.message || e || 'Erreur inconnue'), blmsCoches);
        }
      } else {
        var errMsg = 'Erreur : ' + (engineError || 'Modèle non chargé');
        addBotMessage(thread, bot.name || botId, botMetier, errMsg, blmsCoches);
      }
    });
  }

  // Via peut appeler cette fonction pour forcer la mémorisation des BLM
  function forceSaveBlocMémo() {
    var checked = getBlocCoches();
    saveBlocMémo(checked);
  }

  // Exposer au niveau global
  window.runBotParser = run;
  window.saveBlocMémo = forceSaveBlocMémo;
  window.getBlocCoches = getBlocCoches;
  window.sessionId = sessionId;

})();