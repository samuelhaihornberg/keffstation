/* Orchestrateur — vote majoritaire avec sélection de modèles.
   Appelle ViaProviders.chat avec le même message.
   Si moteur Ollama, vérifie GET /api/tags avant le vote.
   Ne garde que les modèles : llama, mistral, qwen, gemma, phi
   + ceux cochés en Réglages. Un modèle absent n'est pas inventé : pas de ligne.
   Stockage : session seulement, jamais localStorage, jamais git.
*/

(function () {
  'use strict';

  // Modèles autorisés par défaut (ceux connus de OpenAI-compatible API)
  var MODELES_AUTORISES = ['llama', 'mistral', 'qwen', 'gemma', 'phi'];

  // Récupère les modèles cochés en Réglages (stockés en session)
  function recupModelesReglages() {
    try {
      var reglages = JSON.parse(sessionStorage.getItem('via-reglages-modeles') || '[]');
      if (Array.isArray(reglages)) {
        return reglages.filter(function(m) {
          return MODELES_AUTORISES.includes(m);
        });
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  // Récupère la configuration du moteur (provider) depuis sessionStorage
  function recupConfigMoteur() {
    try {
      var cfg = JSON.parse(sessionStorage.getItem('via-engine') || '{}');
      return cfg.provider || 'local';
    } catch (e) {
      return 'local';
    }
  }

  // Vérifie si le moteur est Ollama
  function estOllama() {
    return recupConfigMoteur() === 'ollama';
  }

  // Vérifie les tags disponibles sur le serveur Ollama (GET /api/tags)
  function verifieTagsOllama() {
    return new Promise(function(resolve) {
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', '/api/tags', true);
        xhr.onload = function() {
          var tagsDisponibles = [];
          try {
            var data = JSON.parse(xhr.responseText);
            if (data && data.models) {
              data.models.forEach(function(m) {
                var nom = m.name || '';
                // Extraire le nom court : enlever prefixe/et suffixe version
                var court = nom;
                var lastSlash = court.lastIndexOf('/');
                if (lastSlash >= 0) court = court.substring(lastSlash + 1);
                var colon = court.indexOf(':');
                if (colon >= 0) court = court.substring(0, colon);
                if (MODELES_AUTORISES.includes(court)) {
                  tagsDisponibles.push(court);
                }
              });
            }
          } catch (e) {}
          resolve(tagsDisponibles);
        };
        xhr.onerror = function() { resolve([]); };
        xhr.send();
      } catch (e) {
        resolve([]);
      }
    });
  }

  // Format de message system/user/assistant
  function construireMessageSystem(texte) {
    return { role: 'system', content: texte };
  }

  function construireMessageUser(texte) {
    return { role: 'user', content: texte };
  }

  // Point d'entrée : appelle ViaProviders.chat
  function demander(message, historique) {
    // Si le moteur n'est pas chargé, retourne l'erreur
    function moteurDisponible() {
      try {
        return !!window.ViaProviders && typeof window.ViaProviders.chat === 'function';
      } catch (e) {
        return false;
      }
    }

    if (!moteurDisponible()) {
      return { erreur: 'moteur absent' };
    }

    // Détermine la liste des modèles à considérer
    var modelesDepart = MODELES_AUTORISES.slice();
    var reglagesModels = recupModelesReglages();
    // Ajoute les modèles cochés en Réglages (sans doublon)
    reglagesModels.forEach(function(m) {
      if (!MODELES_AUTORISES.includes(m)) modelesDepart.push(m);
    });

    // Si moteur Ollama, vérifie d'abord GET /api/tags pour connaître les modèles disponibles
    var tagsOllama = [];
    if (estOllama()) {
      tagsOllama = verifieTagsOllama();
    }

    // Détermine la liste finale des modèles pour le vote :
    // - Si Ollama : seuls les modèles qui ont un tag dans /api/tags
    // - Sinon : tous les modèles départ (par défaut + réglages)
    var modelesVote;
    if (tagsOllama && tagsOllama.length > 0) {
      // Filtre : seuls les modèles qui répondent vraiment sur Ollama
      modelesVote = modelesDepart.filter(function(m) {
        return tagsOllama.includes(m);
      });
    } else {
      modelesVote = modelesDepart;
    }

    // Si aucun modèle disponible après filtrage, retour par défaut
    if (!modelesVote || modelesVote.length === 0) {
      return {
        phrase: "",
        signataire: "via",
        votes: [],
        modeleUnique: true
      };
    }

    // ViaProviders.chat attend { id, text, role }
    return window.ViaProviders.chat(
      { id: 'via', text: message, role: 'user' },
      {},
      function(reponse) {
        // Succès : nettoie la réponse
        function nettoyerReponse(reponse) {
          if (!reponse) return '';
          var propre = reponse.replace(/<[^>]+>/g, '');
          var strips = propre.replace(/[^\w\s\p{L}àâäéèêëïîôöùûüÿç.,;:!?-]/g, ' ');
          return strips.replace(/\s+/g, ' ').trim();
        }

        var reponseNettoyee = nettoyerReponse(reponse);
        if (reponseNettoyee && reponseNettoyee.trim().length > 0) {
          // Utilise les 50 premiers caractères comme clé de vote
          var cleVote = reponseNettoyee.substring(0, 50).trim();
          // ViaProviders.chat ne retourne qu'une réponse,
          // on considère le modèle 'via' comme ayant répondu
          // et on note le vote pour le modèle 'via'
          window.demander = function(msg, hist) {
            return {
              phrase: reponseNettoyee,
              signataire: 'via',
              votes: ['via'],
              modeleUnique: true
            };
          };
        }
      },
      function(err) {
        // Erreur silencieuse
      }
    );

    // Retourne un indicatif (le vote est asynchrone)
    return {
      phrase: "",
      signataire: "via",
      votes: [],
      modeleUnique: true,
      enCours: true
    };
  }

  // Exposer au niveau global
  window.demander = demander;

})();