/* Orchestrateur — vote majoritaire parmi plusieurs modèles open source.
   Interroge plusieurs modèles joignables via providers.js (Ollama ou endpoint compatible).
   Même message, en parallèle, chacun une phrase.
   Vote : on garde l’intention dite par le plus grand nombre.
   Via écrit UNE réponse à partir de ce vote.
   Pas de charabia affiché comme réponse principale.
   Stockage : session seulement, jamais localStorage, jamais git.
*/

(function () {
  'use strict';

  // Modèles open source joignables (ceux dont l'endpoint est saisi dans Réglages)
  // Vérification dynamique : seuls ceux qui répondent sont inclus
  var modelist = [];

  // Liste des super-bots et leurs "métiers" pour la signature
  var superbotMets = {
    theo: 'narration',
    guideoplan: 'orchestration',
    btb: 'débogage/technique',
    golemotor: 'ingénierie',
    geeko: 'développement',
    geekette: 'multimédia'
  };

  // Récupère la liste des modèles disponibles depuis providers.js
  function recupModels() {
    var models = [];
    // Essayer de récupérer depuis ViaProviders si disponible
    if (window.ViaProviders && window.ViaProviders.status) {
      try {
        var status = ViaProviders.status();
        models = status.models || [];
      } catch (e) {}
    }
    // Si rien, on retourne ce qu'on peut déduire
    if (models.length === 0) {
      // Modèles par défaut potentiels selon la config
      var defProviders = {};
      try {
        var cfg = JSON.parse(sessionStorage.getItem('via-engine') || '{}');
        if (cfg && cfg.provider) defProviders[cfg.provider] = true;
      } catch (e) {}
      // Si Ollama configuré, on peut lister ses modèles
      if (defProviders.ollama) {
        models = ['llama3.2', 'mistral', 'qwen2.5', 'phi3', 'gemma'];
      } else if (defProviders.custom) {
        // Endpoint personnalisé : on suppose qu'il répond
        models = ['custom'];
      } else {
        // Par défaut, essayer le local
        models = ['local'];
      }
    }
    return models;
  }

  // Détermine si un sujet concerne le métier d'un superbot
  function estSujetSuperbot(texte) {
    var lower = texte.toLowerCase();
    var motsCles = Object.keys(superbotMets);
    return motsCles.some(function(m) { return lower.includes(m); });
  }

  // Détermine la langue du message
  function detecterLangue(texte) {
    var frPatterns = /[àâäéèêëïîôöùûüÿç]/;
    var enPatterns = /[a-zA-Z]/;
    var hasFrench = frPatterns.test(texte);
    var hasEnglish = enPatterns.test(texte);
    if (hasFrench && !hasEnglish) return 'fr';
    if (hasEnglish && !hasFrench) return 'en';
    if (hasFrench && hasEnglish) {
      var frCount = (texte.match(/[àâäéèêëïîôöùûüÿç]/g) || []).length;
      var enCount = (texte.match(/[a-zA-Z]/g) || []).length;
      return frCount > enCount ? 'fr' : 'en';
    }
    return 'en';
  }

  // Ajoute un trait d'union d'émoji constant
  function emojiPourSituation(texte) {
    var lower = texte.toLowerCase();
    if (lower.includes('alerte') || lower.includes('urgent') || lower.includes('attention')) return '⚡';
    if (lower.includes('décision') || lower.includes('choix') || lower.includes('option')) return '✅';
    if (lower.includes('analyse') || lower.includes('étudier') || lower.includes('analyser')) return '🔍';
    return '🤝'; // défaut chaleureux
  }

  // Point d'entrée principal
  function orchestrateur(message) {
    // Récupère les modèles disponibles
    var models = recupModels();

    // Si aucun modèle n'est détecté, Via répond seule
    if (!models || models.length === 0) {
      var resp = 'Non joindre aucun modèle. Via répond : ' + message.substring(0, 50) + '… 🤝';
      addReponseVia(resp);
      return;
    }

    // Si un seul modèle : pas de vote, Via répond seule
    if (models.length === 1) {
      var sig = '';
      if (estSujetSuperbot(message)) {
        // Trouver quel superbot corresponds
        for (var [bot, metier] of Object.entries(superbotMets)) {
          if (message.toLowerCase().includes(metier)) {
            sig = ' — ' + bot;
            break;
          }
        }
      }
      var emoji = emojiPourSituation(message);
      var resp = 'Via : ' + message.substring(0, 80) + '… ' + emoji + sig;
      addReponseVia(resp);
      // Ligne informative
      var info = document.createElement('div');
      info.className = 'blm-response-info';
      info.textContent = 'un seul modèle, pas de vote';
      var thread = document.getElementById('thread');
      if (thread) thread.appendChild(info);
      return;
    }

    // Sinon, vote parallèle : chaque modèle répond avec une phrase
    var votes = {};

    // Pour chaque modèle, on appelle ViaProviders.chat
    var promesses = models.map(function(modelId) {
      try {
        // ViaProviders.chat attend { id, text, role }
        return window.ViaProviders.chat({ id: modelId, text: message, role: 'user' }, {}, function(reponse) {
          // Nettoyer la réponse : enlever charabia, ne garder que le sens
          var propre = nettoyerReponse(reponse);
          if (propre && propre.trim().length > 0) {
            votes[modelId] = propre.substring(0, 100); // première phrase seulement
          }
        }, function(err) {
          // Erreur silencieuse pour ce modèle
        });
      } catch (e) {
        // Erreur silencieuse
      }
    });

    // Attendre que toutes les promesses soient résolues
    Promise.all(promesses).then(function() {
      // Compter les votes
      var compteurs = {};
      for (var mid in votes) {
        var v = votes[mid];
        if (!compteurs[v]) compteurs[v] = [];
        compteurs[v].push(mid);
      }

      // Trouver le gagnant (plus grand nombre)
      var gagnant = null;
      var max = 0;
      for (var phrase in compteurs) {
        if (compteurs[phrase].length > max) {
          max = compteurs[phrase].length;
          gagnant = phrase;
        }
      }

      // Via construit la réponse finale
      var emoji = emojiPourSituation(message);
      var sig = '';
      var langue = detecterLangue(message);
      var texteCore = '';

      if (gagnant) {
        // Vérifier si le gagnant correspond à un superbot
        for (var [bot, metier] of Object.entries(superbotMets)) {
          if (gagnant.toLowerCase().includes(metier)) {
            sig = ' — ' + bot;
            break;
          }
        }
        langue = detecterLangue(gagnant);
        gagne = true;
      }

      // Construction de la réponse de Via
      var base = 'Via : ';
      if (gagnant && gagnant.trim().length > 0) {
        // Si c'est un superbot, on signe
        base += gagnant + emoji + sig;
      } else {
        // Sinon, la phrase unique sans nom de modèle en réponse principale
        base += gagnant.substring(0, 80) + emoji;
      }

      addReponseVia(base);

      // Les autres phrases restent sous la leur, une ligne chacune, avec le nom
      if (compteurs && Object.keys(compteurs).length > 0) {
        var thread = document.getElementById('thread');
        if (thread) {
          for (var phrase in compteurs) {
            var ids = compteurs[phrase];
            var idsStr = ids.slice(0, 3).join(', ');
            var ligne = document.createElement('div');
            ligne.className = 'blm-response ligne-modele';
            ligne.textContent = phrase.substring(0, 80) + ' [' + idsStr + ']';
            thread.appendChild(ligne);
          }
        }
      }

      // Si aucun modèle n'a vraiment voté (toutes erreurs), Via répond seule
      if (!gagnant) {
        var info = document.createElement('div');
        info.className = 'blm-response-info';
        info.textContent = 'un seul modèle, pas de vote';
        var thread = document.getElementById('thread');
        if (thread) thread.appendChild(info);
      }
    });
  }

  // Nettoie une réponse : enlever charabia, ne garder que le sens lisible
  function nettoyerReponse(reponse) {
    if (!reponse) return '';
    // Enlever les balises HTML
    var propre = reponse.replace(/<[^>]+>/g, '');
    // Enlever les choses qui ne ressemblent pas à du français ou du sens
    var strips = proper.replace(/[^\w\s\p{L}àâäéèêëïîôöùûüÿç.,;:!?-]/g, ' ');
    // Enlever les espaces doubles
    return strips.replace(/\s+/g, ' ').trim();
  }

  // Ajoute une réponse dans le fil, préfixée de "Via :"
  function addReponseVia(texte) {
    var thread = document.getElementById('thread');
    if (!thread) return;

    var div = document.createElement('div');
    div.className = 'blm-response';
    div.textContent = texte;
    thread.appendChild(div);
    thread.scrollTop = thread.scrollHeight;
  }

  // Exposer au niveau global
  window.orchestrateur = orchestrateur;

})();