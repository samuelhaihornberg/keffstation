(function (global) {
  'use strict';
  var CYCLES = ['actif', 'passif', 'dormant', 'zombie', 'fantôme', 'fantome', 'abstrait'];
  var POLARITES = ['positif', 'negatif', 'abstrait'];
  var TYPES = ['outil', 'gadget', 'bloc', 'connexion', 'code', 'payload'];
  var SEUIL_CRITIQUE = 262144;
  function enChaine(data, etat) {
    if (typeof data === 'string') return data;
    if (typeof Blob !== 'undefined' && data instanceof Blob) return data;
    try { return JSON.stringify(data == null ? '' : data); } catch (e) { etat.corrompu = true; return String(data || ''); }
  }
  function byteHealth(data, options) {
    var etat = { corrompu: false };
    var valeur = enChaine(data, etat);
    var octets;
    if (typeof Blob !== 'undefined' && valeur instanceof Blob) octets = valeur.size;
    else if (typeof Blob !== 'undefined') octets = new Blob([valeur]).size;
    else if (typeof Buffer !== 'undefined') octets = Buffer.byteLength(String(valeur), 'utf8');
    else octets = String(valeur).length;
    var critique = octets === 0 || octets > ((options && options.seuil) || SEUIL_CRITIQUE) || etat.corrompu;
    if (typeof valeur === 'string' && /^\s*[[{]/.test(valeur)) {
      try { JSON.parse(valeur); } catch (e) { etat.corrompu = true; critique = true; }
    }
    return { octets: octets, corrompu: etat.corrompu, critique: critique, seuil: (options && options.seuil) || SEUIL_CRITIQUE };
  }
  function brancheDe(polarite) {
    if (polarite === 'positif') return 'OUI';
    if (polarite === 'negatif') return 'NON';
    return 'ABSTRAIT';
  }
  function recyclerElement(descripteur) {
    if (!global.ViaRecyclor) return { ok: false, erreur: 'recycleur-indisponible' };
    var cycleAvant = descripteur.cycle;
    var r = global.ViaRecyclor.recyclerCycle
      ? global.ViaRecyclor.recyclerCycle(descripteur)
      : (global.ViaRecyclor.cacheAttente
        ? global.ViaRecyclor.cacheAttente(descripteur.id, descripteur.donnees == null ? '' : descripteur.donnees, { source: 'typage-etat', type: 'parametre', polarite: descripteur.polarite === 'positif' ? 'positive' : descripteur.polarite === 'negatif' ? 'negative' : 'abstraite' })
        : null);
    descripteur.recycle = r || { ok: false, erreur: 'cache-indisponible' };
    descripteur.cycleAvantRecyclage = descripteur.cycle;
    descripteur.cycle = 'passif';
    descripteur.polarite = 'abstrait';
    descripteur.branche = 'ABSTRAIT';
    descripteur.donnees = null;
    return descripteur.recycle;
  }
  function decrire(spec, overrides) {
    var s = spec || {}, options = Object.assign({}, s.options || {}, overrides || {});
    var sante = byteHealth(s.donnees, options);
    var cycle = CYCLES.indexOf(s.cycle) >= 0 ? s.cycle : 'actif';
    var polarite = POLARITES.indexOf(s.polarite) >= 0 ? s.polarite : 'positif';
    var type = TYPES.indexOf(s.type) >= 0 ? s.type : 'payload';
    var branche = brancheDe(polarite);
    var finCycle = cycle === 'zombie' || cycle === 'fantôme' || cycle === 'fantome' || (cycle === 'abstrait' && options.finCycle !== false);
    var aRecycler = sante.critique || (finCycle && options.recycler !== false);
    if (sante.critique) {
      cycle = 'zombie';
      polarite = 'negatif';
      branche = 'NON';
    }
    var id = s.id || (type + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8));
    var desc = {
      id: id, type: type, cycle: cycle, polarite: polarite, branche: branche,
      byteHealth: sante, source: s.source || 'typage-etat', donnees: s.donnees,
      aRecycler: aRecycler, recycle: null, cycleAvantRecyclage: null
    };
    if (global.ViaRegistreCorps && global.ViaRegistreCorps.enregistrerCorps && options.registre !== false) {
      try {
        global.ViaRegistreCorps.enregistrerCorps({
          id: id, type: TYPES.indexOf(type) >= 0 ? type : 'parametre', source: desc.source,
          etat: cycle === 'fantôme' ? 'fantome' : cycle,
          polarite: polarite === 'positif' ? 'positive' : polarite === 'negatif' ? 'negative' : 'abstraite',
          sante: sante.critique ? 'corrompu' : 'a-jour',
          ref: { type: 'inline', valeur: typeof s.donnees === 'string' ? s.donnees : '' }
        });
      } catch (e) {}
    }
    if (aRecycler && options.recycler !== false) recyclerElement(desc);
    return desc;
  }
  function evaluerPipeline(liste, options) {
    return (Array.isArray(liste) ? liste : []).map(function (element) { return decrire(element, options); });
  }
  function appliquerAuDOM(root, options) {
    var source = root || (typeof document !== 'undefined' ? document : null);
    if (!source || !source.querySelectorAll) return [];
    var noeuds = source.querySelectorAll('[data-outil],[data-gadget],[data-bloc],[data-connexion],[data-code],[data-pipeline]');
    return Array.prototype.map.call(noeuds, function (noeud) {
      var type = noeud.hasAttribute('data-code') ? 'code' : noeud.hasAttribute('data-connexion') ? 'connexion' : noeud.hasAttribute('data-gadget') ? 'gadget' : noeud.hasAttribute('data-outil') ? 'outil' : 'bloc';
      var cycle = noeud.getAttribute('data-cycle') || 'actif';
      var polarite = noeud.getAttribute('data-polarite') || 'positif';
      var desc = decrire({
        id: noeud.getAttribute('data-id') || (type + '-' + Math.random().toString(36).slice(2, 10)),
        type: type, cycle: cycle, polarite: polarite,
        donnees: noeud.getAttribute('data-donnees') || noeud.textContent || '',
        source: (options && options.source) || 'dom-pipeline',
        options: options
      });
      noeud.setAttribute('data-etat', desc.cycle);
      noeud.setAttribute('data-byte-health', String(desc.byteHealth.octets));
      noeud.setAttribute('data-branche', desc.branche);
      return desc;
    });
  }
  var api = {
    CYCLES: CYCLES, POLARITES: POLARITES, TYPES: TYPES, SEUIL_CRITIQUE: SEUIL_CRITIQUE,
    byteHealth: byteHealth, brancheDe: brancheDe, decrire: decrire,
    evaluerPipeline: evaluerPipeline, appliquerAuDOM: appliquerAuDOM, recyclerElement: recyclerElement
  };
  global.ViaTypageEtat = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { appliquerAuDOM(document); });
    else appliquerAuDOM(document);
  }
})(typeof window !== 'undefined' ? window : globalThis);
