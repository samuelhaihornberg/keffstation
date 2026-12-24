/* Moteur emoji — un seul emoji en fin de chaque réponse IA.
   Choisi selon le texte du message (mots-clés détectés).
   S'applique à toutes les réponses bots (pas seulement Via).
   Stockage en session uniquement : déterminé une fois au début, conservé.
   Pas de clé API, pas de serveur, pas de compte.
   Emojis disponibles : 🤝 chaleureux, ⚡ alerte, ↔️ nuance, ✅ décision, 🔍 analyse.
*/

(function () {
  'use strict';

  // Emojis possibles avec leurs déclencheurs de mots-clés (en français)
  var emojiConfig = [
    { emoji: '🤝', mots: ['coucou', 'salut', 'bonjour', 'hello', 'hey', 'merci', 'thanks'] }, // chaleureux
    { emoji: '⚡', mots: ['alerte', 'urgent', 'attention', 'important', 'critical', 'problème', 'panique'] }, // alerte
    { emoji: '✅', mots: ['décision', 'choix', 'option', 'validé', 'accepté', 'ok', 'accepte'] }, // décision
    { emoji: '🔍', mots: ['analyse', 'étudier', 'analyser', 'recherche', 'investigation', 'comment', 'pourquoi'] }, // analyse
    { emoji: '↔️', mots: ['nuance', 'déjà', 'bien que', 'pourtant', 'toutefois', 'relative'] } // nuance
  ];

  // Détermine quel emoji afficher en fonction du texte
  function determineEmoji(text) {
    if (!text) return '🤝'; // défaut si pas de texte

    var textLower = text.toLowerCase();

    // Parcourir chaque configuration d'emoji
    for (var i = 0; i < emojiConfig.length; i++) {
      var config = emojiConfig[i];
      for (var j = 0; j < config.mots.length; j++) {
        if (textLower.includes(config.mots[j])) {
          return config.emoji; // Retourne le premier emoji correspondant
        }
      }
    }

    // Par défaut : 🤝 chaleureux
    return '🤝';
  }

  // Ajoute l'emoji en fin de réponse dans le fil de messages
  function ajouterEmojiDansReponse(thread, content) {
    var emoji = determineEmoji(content);

    // Créer l'élément de réponse
    var responseDiv = document.createElement('div');
    responseDiv.className = 'blm-response';

    // Créer le contenu avec emoji en fin
    var textWithEmoji = content + ' ' + emoji;

    responseDiv.textContent = textWithEmoji;

    // Ajouter au thread
    thread.appendChild(responseDiv);
    thread.scrollTop = thread.scrollHeight;
  }

  // Point d'entrée : appelle addBotMessage modifiée
  function run(message) {
    var thread = document.getElementById('thread');
    if (!thread) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { run(message); });
      }
      return;
    }

    // Création élément réponse avec emoji
    var div = document.createElement('div');
    div.className = 'blm-response';

    // Emoji déterminé une fois au chargement (en session)
    // On stocke le choix en sessionStorage pour ne pas le recalculer
    var storedEmoji = sessionStorage.getItem('via-emoji-choisi');
    var emoji = storedEmoji || determineEmoji(message);

    // Stocker le choix en session si pas encore fait
    if (!storedEmoji) {
      sessionStorage.setItem('via-emoji-choisi', emoji);
    }

    div.textContent = message + ' ' + emoji;
    thread.appendChild(div);
    thread.scrollTop = thread.scrollHeight;
  }

  // Exposer au niveau global
  window.ajouterEmojiDansReponse = ajouterEmojiDansReponse;
  window.runEmoji = run;

})();