/* Moteur kiff — trois compteurs visibles dans la séance.
   Kiff IA : sur chaque réponse bot (compteur incrémenté).
   Kiff user : sur chaque message utilisateur (compteur incrémenté).
   Kiff de groupe : sur la séance en cours (compteur global).
   Stockage en localStorage uniquement.
   Pas de compte, pas de serveur, pas de données personnelles.
   Les compteurs sont mémorisés et s'incrémentent à chaque réponse/message.
*/

(function () {
  'use strict';

  // Noms des compteurs
  var COMPTEURS = {
    IA: 'kiff-ia',
    USER: 'kiff-user',
    GROUPE: 'kiff-groupe'
  };

  // Initialisation ou récupération des compteurs depuis localStorage
  function initialiserCompteurs() {
    var comptes = {};

    // Récupérer depuis localStorage ou initialiser à 0
    for (var key in COMPTEURS) {
      var stock = localStorage.getItem(COMPTEURS[key]);
      comptes[key] = stock ? parseInt(stock, 10) : 0;
    }

    // S'assurer que le compteur de séance existe aussi
    if (!localStorage.getItem(COMPTEURS.GROUPE)) {
      localStorage.setItem(COMPTEURS.GROUPE, '0');
    }

    return comptes;
  }

  // Compteurs en mémoire
  var compteurs = initialiserCompteurs();

  // Incrémenter le compteur Kiff IA (sur réponse bot)
  function incrementerKiffIA() {
    compteurs['IA']++;
    localStorage.setItem(COMPTEURS.IA, compteurs['IA'].toString());
    mettreAjourAffichage();
  }

  // Incrémenter le compteur Kiff user (sur message utilisateur)
  function incrementerKiffUser() {
    compteurs['USER']++;
    localStorage.setItem(COMPTEURS.USER, compteurs['USER'].toString());
    mettreAjourAffichage();
  }

  // Incrémenter le compteur Kiff de groupe (sur séance)
  function incrementerKiffGroupe() {
    compteurs['GROUPE']++;
    localStorage.setItem(COMPTEURS.GROUPE, compteurs['GROUPE'].toString());
    mettreAjourAffichage();
  }

  // Mise à jour de l'affichage visuel des compteurs
  function mettreAjourAffichage() {
    // Créer/mettre à jour la barre de compteurs
    var barre = document.getElementById('kiff-bar');
    if (!barre) {
      // Créer la barre si elle n'existe pas
      barre = document.createElement('div');
      barre.id = 'kiff-bar';
      barre.style.position = 'fixed';
      barre.style.bottom = '8px';
      barre.style.left = '50%';
      barre.style.transform = 'translateX(-50%)';
      barre.style.background = 'rgba(0,0,0,0.7)';
      barre.style.color = '#e0e0e0';
      barre.style.padding = '8px 12px';
      barre.style.borderRadius = '20px';
      barre.style.fontFamily = 'system-ui, sans-serif';
      barre.style.fontSize = '0.85rem';
      barre.style.zIndex = '9999';
      barre.style.display = 'flex';
      barre.style.gap = '20px';
      document.body.appendChild(barre);
    }

    // Mettre à jour chaque compteur
    barre.innerHTML = '';
    var labels = {
      'kiff-ia': 'Kiff IA',
      'kiff-user': 'Kiff user',
      'kiff-groupe': 'Kiff séance'
    };

    for (var key in compteurs) {
      var spanCnt = document.createElement('span');
      spanCnt.style.marginLeft = '10px';
      spanCnt.textContent = compteurs[key];
      
      var labelL = document.createElement('span');
      labelL.textContent = labels[key] || key;
      labelL.style.marginRight = '10px';

      barre.appendChild(labelL);
      barre.appendChild(spanCnt);
    }
  }

  // Exposer les fonctions globalement
  window.incrementerKiffIA = incrementerKiffIA;
  window.incrementerKiffUser = incrementerKiffUser;
  window.incrementerKiffGroupe = incrementerKiffGroupe;
  window.compteurs = compteurs; // pour debug

})();