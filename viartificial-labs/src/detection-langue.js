(function (global) {
  'use strict';
  var REGLE_ABSOLUE = "RÈGLE ABSOLUE : Identifie la langue exacte du dernier message de l'utilisateur et réponds exclusivement dans cette langue, même s'il contient des abréviations ou fautes de frappe. Ne mélange jamais deux langues.";
  var NOMS = {
    fr: 'français', en: 'anglais', es: 'espagnol', ht: 'créole haïtien', de: 'allemand',
    it: 'italien', pt: 'portugais', nl: 'néerlandais', pl: 'polonais', tr: 'turc',
    vi: 'vietnamien', id: 'indonésien', ro: 'roumain', cs: 'tchèque', sv: 'suédois',
    da: 'danois', fi: 'finnois', hu: 'hongrois', he: 'hébreu', ar: 'arabe',
    ru: 'russe', uk: 'ukrainien', el: 'grec', hi: 'hindi', bn: 'bengali',
    zh: 'chinois', ja: 'japonais', ko: 'coréen', th: 'thaï', ka: 'géorgien'
  };
  var SCRIPTS = [
    { code: 'he', test: /[\u0590-\u05FF]/ },
    { code: 'ar', test: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/ },
    { code: 'ru', test: /[\u0400-\u04FF]/ },
    { code: 'el', test: /[\u0370-\u03FF]/ },
    { code: 'hi', test: /[\u0900-\u097F]/ },
    { code: 'bn', test: /[\u0980-\u09FF]/ },
    { code: 'th', test: /[\u0E00-\u0E7F]/ },
    { code: 'ka', test: /[\u10A0-\u10FF]/ },
    { code: 'ko', test: /[\uAC00-\uD7AF\u1100-\u11FF]/ },
    { code: 'ja', test: /[\u3040-\u30FF]/ },
    { code: 'zh', test: /[\u3400-\u4DBF\u4E00-\u9FFF]/ }
  ];
  var MOTS = {
    fr: [/\b(je|tu|il|elle|nous|vous|les|des|une|est|sont|avec|pour|comment|bonjour|salut|merci|oui|non|cava|cest|jai|quoit|pourquoi)\b/gi, /[àâäéèêëîïôöùûüç]/gi],
    en: [/\b(i|you|he|she|we|they|the|a|an|is|are|was|were|with|for|how|hello|hi|hey|thanks|thank|please|yes|no|what|why|do|does|wassup|thx|plz|u|r)\b/gi],
    es: [/\b(hola|que|como|estas|estoy|bien|gracias|por|para|con|el|la|los|las|un|una|si|no|tu|usted|donde|cuando|porque)\b/gi, /[ñ¿¡áíóúü]/gi],
    ht: [/\b(bonjou|bònjou|koman|komanouye|mwen|pa|sa|ki|ak|pou|tanpri|mèsi|merci|byen|lè|tout|li|yo|nou|ou|ye|kosa)\b/gi],
    de: [/\b(ich|du|er|sie|wir|ihr|der|die|das|ist|sind|mit|für|wie|hallo|danke|bitte|ja|nein|was|warum)\b/gi, /[äöüß]/gi],
    it: [/\b(io|tu|lui|lei|noi|voi|il|la|gli|le|un|una|e|con|per|come|ciao|grazie|prego|si|no|cosa|perche)\b/gi],
    pt: [/\b(eu|tu|ele|ela|nos|vos|o|a|os|as|um|uma|com|para|como|ola|obrigado|obrigada|por favor|sim|nao|não|porque)\b/gi],
    nl: [/\b(ik|jij|hij|zij|wij|jullie|de|het|een|is|zijn|met|voor|hoe|hallo|dank|alsjeblieft|ja|nee|wat|waarom)\b/gi],
    pl: [/\b(ja|ty|on|ona|my|wy|to|jest|są|z|do|jak|cześć|dziękuję|proszę|tak|nie|co|dlaczego)\b/gi],
    tr: [/\b(ben|sen|o|biz|siz|bir|ve|ile|için|nasıl|merhaba|teşekkür|lütfen|evet|hayır|ne|neden)\b/gi],
    vi: [/\b(tôi|bạn|anh|chị|nó|chúng|của|và|với|cho|không|có|gì|sao|chào|cảm ơn|vui lòng)\b/gi],
    id: [/\b(saya|kamu|dia|kami|mereka|yang|dan|dengan|untuk|bagaimana|halo|terima kasih|tolong|ya|tidak|apa|mengapa)\b/gi],
    ro: [/\b(eu|tu|el|ea|noi|voi|un|o|este|sunt|cu|pentru|cum|salut|multumesc|te rog|da|nu|ce|de ce)\b/gi],
    cs: [/\b(já|ty|on|ona|my|vy|je|jsou|s|pro|jak|ahoj|děkuji|prosím|ano|ne|co|proč)\b/gi],
    sv: [/\b(jag|du|han|hon|vi|ni|det|är|med|för|hur|hej|tack|snälla|ja|nej|vad|varför)\b/gi],
    da: [/\b(jeg|du|han|hun|vi|I|det|er|med|for|hvordan|hej|tak|venligst|ja|nej|hvad|hvorfor)\b/gi],
    fi: [/\b(minä|sinä|hän|me|te|on|ja|kanssa|varten|miten|hei|kiitos|ole hyvä|kyllä|ei|miksi)\b/gi],
    hu: [/\b(én|te|ő|mi|ti|van|és|val|hogyan|helló|köszönöm|kérem|igen|nem|miért)\b/gi],
    ru: [/\b(я|ты|он|она|мы|вы|это|и|в|для|как|привет|спасибо|пожалуйста|да|нет|почему)\b/gi],
    uk: [/\b(я|ти|він|вона|ми|ви|це|і|в|для|як|привіт|дякую|будь ласка|так|ні|чому)\b/gi]
  };
  function nom(code) {
    if (NOMS[code]) return NOMS[code];
    try { return new Intl.DisplayNames(['fr'], { type: 'language' }).of(String(code)) || String(code); } catch (e) { return String(code); }
  }
  function direction(code) { return code === 'ar' || code === 'he' ? 'rtl' : 'ltr'; }
  function resultat(code, confiance, source) {
    return { code: code, langue: nom(code), nom: nom(code), confiance: confiance, direction: direction(code), source: source };
  }
  function analyser(texte) {
    var s = String(texte == null ? '' : texte).trim();
    if (!s) return resultat('inconnu', 0, 'vide');
    for (var i = 0; i < SCRIPTS.length; i++) {
      if (SCRIPTS[i].test.test(s)) return resultat(SCRIPTS[i].code, 0.99, 'ecriture');
    }
    var norm = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'");
    var scores = {}, total = 0, meilleur = 'inconnu', max = 0;
    Object.keys(MOTS).forEach(function (code) {
      var score = 0;
      MOTS[code].forEach(function (rx) {
        var m = norm.match(new RegExp(rx.source, rx.flags));
        if (m) score += m.length * (rx.source.indexOf('\\b') === 0 ? 2 : 1);
      });
      scores[code] = score;
      total += score;
      if (score > max) { max = score; meilleur = code; }
    });
    if (!max) return resultat('inconnu', 0, 'aucun-signal');
    var autres = Object.keys(scores).filter(function (c) { return c !== meilleur; }).map(function (c) { return scores[c]; });
    var second = autres.length ? Math.max.apply(null, autres) : 0;
    var confiance = Math.min(0.99, 0.45 + (max - second) / Math.max(1, max) * 0.5 + Math.min(max, 5) * 0.01);
    return resultat(meilleur, +confiance.toFixed(2), 'mots-cles');
  }
  function detecter(texte) { return analyser(texte).code; }
  function melange(texte) {
    var r = analyser(texte);
    if (r.code === 'inconnu') return false;
    var s = String(texte || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var latines = Object.keys(MOTS).filter(function (c) { return c !== r.code && /^[a-z]{2}$/.test(c); });
    for (var i = 0; i < latines.length; i++) {
      var m = s.match(new RegExp(MOTS[latines[i]][0].source, 'gi'));
      if (m && m.length >= 2) return true;
    }
    return false;
  }
  function instructionPour(texte) {
    var r = analyser(texte);
    return REGLE_ABSOLUE + (r.code === 'inconnu' ? '' : '\nLangue détectée : ' + r.langue + ' (' + r.code + ').');
  }
  function injecter(messages, texte) {
    var liste = (messages || []).slice();
    var instruction = instructionPour(texte);
    if (liste.length && liste[0] && liste[0].role === 'system') {
      var contenu = String(liste[0].content || '');
      if (contenu.indexOf(REGLE_ABSOLUE) < 0) contenu = instruction + '\n' + contenu;
      liste[0] = { role: 'system', content: contenu };
    } else {
      liste.unshift({ role: 'system', content: instruction });
    }
    return liste;
  }
  var api = {
    REGLE_ABSOLUE: REGLE_ABSOLUE, INSTRUCTION_LANGUE_SYSTEME: REGLE_ABSOLUE,
    analyser: analyser, detecter: detecter, nom: nom, direction: direction,
    detecterMelange: melange, instructionPour: instructionPour, injecter: injecter
  };
  global.ViaDetectionLangue = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
