(function (global) {
  'use strict';
  function api() {
    if (global.ViaDetectionLangue) return global.ViaDetectionLangue;
    return {
      detecter: function (t) { return 'inconnu'; },
      detecterMelange: function () { return false; },
      REGLE_ABSOLUE: "RÈGLE ABSOLUE : Identifie la langue exacte du dernier message de l'utilisateur et réponds exclusivement dans cette langue, même s'il contient des abréviations ou fautes de frappe. Ne mélange jamais deux langues."
    };
  }
  function detecterLangue(t) { return api().detecter(t); }
  function detecterMelange(t) { return api().detecterMelange(t); }
  var sortie = { detecterLangue: detecterLangue, detecterMelange: detecterMelange };
  global.BLMLangue = sortie;
  if (typeof module !== 'undefined' && module.exports) module.exports = sortie;
})(typeof window !== 'undefined' ? window : globalThis);
