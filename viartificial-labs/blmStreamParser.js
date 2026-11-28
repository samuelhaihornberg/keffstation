(function (global) {
  'use strict';
  var SYNONYMES = [
    ['good', 'great', 'well', 'fine', 'okay', 'ok', 'super', 'bien', 'bienvenue', 'superbe', 'correct', 'correcto', 'gut', 'bene', 'bem'],
    ['hello', 'hi', 'hey', 'salut', 'bonjour', 'bonsoir', 'coucou', 'hola', 'bonjou', 'hallo', 'ciao', 'olá', 'salam'],
    ['thanks', 'thank', 'merci', 'mèsi', 'gracias', 'danke', 'grazie', 'obrigado', 'obrigada', 'tack', 'kiitos'],
    ['yes', 'oui', 'si', 'sí', 'ja', 'da', 'sim', 'ye', 'yah', 'yep'],
    ['no', 'non', 'nein', 'nej', 'no','nyet','net','não'],
    ['question', 'demande', 'pregunta', 'frage', 'domanda', 'pergunta'],
    ['help', 'aide', 'ayuda', 'hilfe', 'aiuto', 'ajuda', 'aider']
  ];
  var CANON = {};
  SYNONYMES.forEach(function (groupe) {
    groupe.forEach(function (mot) { CANON[mot] = groupe[0]; });
  });
  var LIGNES_PARASITES = [
    /^(?:assistant|bot|ai|ia|gpt|llm|superbot|systeme|système|system)\s*[:>-]/i,
    /^(?:instruction prioritaire|règle absolue|regle absolue|tu es |\[contexte|\[réfèrentiel|\[referentiel|\[consigne|\[souvenir|\[mémoire|\[memoire)/i,
    /^>>>|^---+$|^#{1,6}\s*(?:réponse|reponse|response|assistant)/i,
    /^(?:co|cos)\s*[:=>-]/i,
    /^\(?(?:note interne|prompt|system prompt|instruction interne)\)?\s*[:>-]/i
  ];
  function normaliser(texte) {
    return String(texte || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'");
  }
  function jetons(texte) {
    return normaliser(texte).replace(/[^a-z0-9\u0590-\u05ff\u0600-\u06ff\u4e00-\u9fff]+/g, ' ').split(/\s+/).filter(function (m) { return m.length > 1 || /^[a-z]$/.test(m); });
  }
  function canonique(texte) {
    return jetons(texte).map(function (m) { return CANON[m] || m; }).join(' ');
  }
  function proche(a, b) {
    var ca = canonique(a), cb = canonique(b);
    if (!ca || !cb) return false;
    if (ca === cb) return true;
    var aa = ca.split(/\s+/), bb = cb.split(/\s+/);
    if (aa.length < 2 || bb.length < 2) return false;
    var i, j, communs = 0, vu = {};
    for (i = 0; i < aa.length; i++) vu[aa[i]] = true;
    for (j = 0; j < bb.length; j++) if (vu[bb[j]]) communs++;
    var union = Object.keys(vu).length + bb.length - communs;
    return union > 0 && communs / union >= 0.82;
  }
  function decouper(texte) {
    var lignes = String(texte || '').split(/\n+/), morceaux = [];
    lignes.forEach(function (ligne) {
      var m = ligne.match(/[^.!?…]+[.!?…]*/g) || (ligne.trim() ? [ligne] : []);
      m.forEach(function (partie) { if (String(partie).trim()) morceaux.push(partie); });
    });
    return morceaux;
  }
  function nettoyerLigne(ligne) {
    var s = String(ligne || '').replace(/[\u0000-\u001F\u200B-\u200D\uFEFF\uFFFD]/g, '');
    for (var i = 0; i < LIGNES_PARASITES.length; i++) if (LIGNES_PARASITES[i].test(s.trim())) return '';
    return s
      .replace(/\[(?:Contexte BLM interne|Référentiel du Superbot|Referentiel du Superbot|Consigne BLM[^\]]*|Mémoire[^\]]*|Memoire[^\]]*)[^\]]*\]/gi, '')
      .replace(/<\/?(?:co|cos)\b[^>]*>/gi, '')
      .replace(/\[\/?(?:co|cos)[^\]]*\]/gi, '')
      .replace(/\{\{[^}]*\b(?:co|cos)\b[^}]*\}\}/gi, '')
      .replace(/\b(?:co|cos)\s*:\s*/gi, '')
      .replace(/^(?:Moteur indisponible\s*:[^\n]*|Chargement du moteur…|Chargement du moteur\.\.\.)\s*/i, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }
  function filtrer(texte, options) {
    var original = String(texte == null ? '' : texte);
    var gardees = [], suppressions = [];
    decouper(original).forEach(function (partie) {
      var propre = nettoyerLigne(partie);
      if (!propre) return;
      if (gardees.length && proche(propre, gardees[gardees.length - 1])) {
        suppressions.push(propre);
        return;
      }
      var doublonAnterieur = false;
      for (var i = 0; i < gardees.length; i++) {
        if (proche(propre, gardees[i])) { doublonAnterieur = true; break; }
      }
      if (doublonAnterieur) { suppressions.push(propre); return; }
      gardees.push(propre);
    });
    var sortie = gardees.join(' ').replace(/\s{2,}/g, ' ').trim();
    if (options && options.critaire === false) sortie = sortie || original.trim();
    return {
      texte: sortie,
      original: original,
      gardees: gardees,
      suppressions: suppressions,
      compacte: suppressions.length > 0,
      langue: (options && options.langue) || null
    };
  }
  function nettoyer(texte, options) {
    var r = filtrer(texte, options);
    return r.texte;
  }
  function creerFiltreFlux(options) {
    var tampon = '', cumul = '';
    function extraire() {
      var segments = [], reste = tampon;
      while (reste) {
        var m = /^[\s\S]*?[.!?…](?=\s|$)/.exec(reste);
        if (!m) break;
        segments.push(m[0]);
        reste = reste.slice(m[0].length).replace(/^\s+/, '');
      }
      tampon = reste;
      return segments;
    }
    return {
      pousser: function (token) {
        tampon += String(token == null ? '' : token);
        var ajout = '';
        extraire().forEach(function (segment) {
          var r = filtrer(segment, options);
          if (r.texte) ajout += (ajout ? ' ' : '') + r.texte;
        });
        cumul += ajout;
        return ajout;
      },
      finir: function () {
        if (!tampon.trim()) return '';
        var r = filtrer(tampon, options);
        tampon = '';
        cumul += r.texte;
        return r.texte;
      },
      valeur: function () { return cumul + tampon; },
      reinitialiser: function () { tampon = ''; cumul = ''; }
    };
  }
  var api = {
    filtrer: filtrer, nettoyer: nettoyer, decouper: decouper,
    creerFiltreFlux: creerFiltreFlux, proche: proche, canonique: canonique
  };
  global.ViaBlmStreamParser = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
