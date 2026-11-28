// src/recyclor-pwa.js — Recyclor côté navigateur (PWA ViArtificial).
// « Matrice presse-papiers virtuelle » interne à ViArtificial : cycle copier →
// retirer de la mémoire de travail → restaurer au besoin.
// Aucune règle BLLM n'est exposée dans les logs/artefacts publics.
'use strict';
(function (global) {
  var reg = global.ViaRegistreCorps;
  var PREFIX_PRESSE = 'via-recyclor-presse:';
  var PREFIX_SAUVEGARDE = 'via-recyclor-sauve:';
  var PREFIX_CACHE = 'via-recyclor-cache:';
  var PREFIX_ATTENTE = 'via-recyclor-attente:';
  var pressePapier = new Map();      // idPresse -> { idCorps, donneesRef, empreinte, ts, version, compresse, proprietaire }
  var sauvegardes = new Map();       // idSauvegarde -> { idCorps, empreinte, ts, lisible, snapshotRef }
  var copiesCache = new Map();       // idCopie -> { idCorps, empreinte, ts, origine }
  var attentes = new Map();
  var tachesUtilisant = new Map();   // idCorps -> Set(idsTaches)
  function now(){ return Date.now(); }
  function empreinte(str){ var h = 0; for (var i = 0; i < String(str).length; i++) { h = ((h << 5) - h + String(str).charCodeAt(i)) | 0; } return h.toString(16); }
  function octetsUtf8(str){ if (typeof TextEncoder !== 'undefined') { try { return new TextEncoder().encode(String(str)).length; } catch (e) {} } return unescape(encodeURIComponent(String(str))).length; }
  function byteHealth(valeur, options){
    var etat = { corrompu: false };
    var chaine = (typeof valeur === 'string') ? valeur : (function(){ try { return JSON.stringify(valeur == null ? '' : valeur); } catch (e) { etat.corrompu = true; return String(valeur || ''); } })();
    var octets = (typeof Blob !== 'undefined') ? new Blob([chaine]).size : octetsUtf8(chaine);
    var seuil = (options && options.seuil) || 262144;
    var critique = octets === 0 || octets > seuil || etat.corrompu;
    if (typeof chaine === 'string' && /^\s*[[{]/.test(chaine)) { try { JSON.parse(chaine); } catch (e) { etat.corrompu = true; critique = true; } }
    return { octets: octets, corrompu: etat.corrompu, critique: critique, seuil: seuil, etat: critique ? 'zombie' : 'actif' };
  }
  function santeOctets(valeur){
    var str = typeof valeur === 'string' ? valeur : JSON.stringify(valeur == null ? '' : valeur);
    var octets = octetsUtf8(str), freq = {}, i, c, p, h = 0;
    for (i = 0; i < str.length; i++) { c = str.charAt(i); freq[c] = (freq[c] || 0) + 1; }
    Object.keys(freq).forEach(function (k) { p = freq[k] / Math.max(1, str.length); h -= p * (Math.log(p) / Math.LN2); });
    var entropie = octets ? h : 0;
    var pourcent = Math.max(0, Math.min(1, 1 - entropie / 8));
    return { octets: octets, entropie: +entropie.toFixed(4), pourcent: +pourcent.toFixed(4), octet: Math.max(0, Math.min(255, Math.round(pourcent * 255))) };
  }
  function santeVersEtat(octet){
    if (octet >= 240) return 'a-jour';
    if (octet >= 180) return 'integre';
    if (octet >= 120) return 'disponible';
    if (octet >= 60) return 'obsolète';
    return 'indisponible';
  }
  function typerDonnees(valeur){
    var v = valeur;
    if (typeof v === 'string' && /^[[{]/.test(v.trim())) { try { v = JSON.parse(v); } catch (e) {} }
    if (Array.isArray(v)) { return (v.length && v.every(function (x) { return x && typeof x === 'object' && 'role' in x; })) ? 'message' : 'contexte'; }
    if (v && typeof v === 'object') {
      if ('role' in v && ('content' in v || 'texte' in v || 'text' in v)) return 'message';
      if ('outil' in v || 'tool' in v) return 'outil';
      if ('modele' in v || 'model' in v) return 'modele';
      if ('resultatFinal' in v || 'sortie' in v) return 'resultat-final';
      if ('resultatIntermediaire' in v || 'intermediaire' in v) return 'resultat-intermediaire';
      if ('idDemande' in v || 'demande' in v) return 'contexte';
      if ('regles' in v || 'logique' in v) return 'logique-bllm';
      return 'parametre';
    }
    return 'contexte';
  }
  function typerElements(valeur){
    var v = valeur;
    if (typeof v === 'string' && /^[[{]/.test(v.trim())) { try { v = JSON.parse(v); } catch (e) {} }
    if (Array.isArray(v)) return v.map(typerDonnees);
    if (v && typeof v === 'object') { var out = {}; Object.keys(v).forEach(function (k) { out[k] = typerDonnees(v[k]); }); return out; }
    return [typerDonnees(v)];
  }
  function typeSelonPolarite(type, polarite){
    var table = {
      positive: { message: 'resultat-final', contexte: 'resultat-final', parametre: 'resultat-intermediaire', 'resultat-intermediaire': 'resultat-final', 'resultat-final': 'resultat-final', 'logique-bllm': 'resultat-final', outil: 'resultat-intermediaire', modele: 'resultat-final' },
      negative: { message: 'logique-bllm', contexte: 'logique-bllm', parametre: 'logique-bllm', 'resultat-intermediaire': 'logique-bllm', 'resultat-final': 'logique-bllm', 'logique-bllm': 'logique-bllm', outil: 'logique-bllm', modele: 'logique-bllm' },
      neutre: { message: 'contexte', contexte: 'contexte', parametre: 'contexte', 'resultat-intermediaire': 'contexte', 'resultat-final': 'resultat-intermediaire', 'logique-bllm': 'contexte', outil: 'contexte', modele: 'contexte' },
      abstraite: { message: 'modele', contexte: 'modele', parametre: 'modele', 'resultat-intermediaire': 'modele', 'resultat-final': 'modele', 'logique-bllm': 'modele', outil: 'modele', modele: 'modele' }
    };
    return (table[polarite] && table[polarite][type]) || type;
  }
  function lireStockage(cle, def){
    try { var v = localStorage.getItem(cle); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function ecrireStockage(cle, val){
    try { localStorage.setItem(cle, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function chargerPresse(){
    pressePapier.clear();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIX_PRESSE) === 0) {
          var v = lireStockage(cle, null);
          if (v) pressePapier.set(v.idPresse || cle.slice(PREFIX_PRESSE.length), v);
        }
      }
    } catch (e) {}
  }
  function chargerSauvegardes(){
    sauvegardes.clear();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIX_SAUVEGARDE) === 0) {
          var v = lireStockage(cle, null);
          if (v) sauvegardes.set(v.idSauvegarde || cle.slice(PREFIX_SAUVEGARDE.length), v);
        }
      }
    } catch (e) {}
  }
  function chargerCache(){
    copiesCache.clear();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIX_CACHE) === 0) {
          var v = lireStockage(cle, null);
          if (v) copiesCache.set(v.idCopie || cle.slice(PREFIX_CACHE.length), v);
        }
      }
    } catch (e) {}
  }
  function chargerAttentes(){
    attentes.clear();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIX_ATTENTE) === 0) {
          var v = lireStockage(cle, null);
          if (v) attentes.set(v.id || cle.slice(PREFIX_ATTENTE.length), v);
        }
      }
    } catch (e) {}
  }
  function init(){
    chargerPresse(); chargerSauvegardes(); chargerCache(); chargerAttentes();
  }
  // ---------- COPIER : place une copie du corps dans la presse-papiers virtuelle ----------
  function copier(idCorps, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    // Vérifier qu'aucune tâche active n'utilise ce corps avant de le préparer
    var usagers = tachesUtilisant.get(idCorps);
    if (usagers && usagers.size > 0) {
      return { ok: false, erreur: 'corps-en-usage', id: idCorps, taches: Array.from(usagers) };
    }
    var idPresse = options.idPresse || ('presse-' + now().toString(36) + '-' + Math.floor(Math.random()*10000).toString(36));
    var donnees = c.ref && c.ref.type === 'inline' ? c.ref.valeur : null;
    var emp = empreinte(donnees == null ? '' : String(donnees));
    var compresse = options.compresse === true && donnees && String(donnees).length > 1024;
    var stocke = donnees;
    if (compresse) { stocke = btoa(unescape(encodeURIComponent(String(donnees)))); } // placeholder compression légère
    var entree = {
      idPresse: idPresse,
      idCorps: idCorps,
      donneesRef: c.ref,                  // référence (pas d'embarquement des poids lourds)
      donnees: stocke,                    // copie en mémoire de travail
      compresse: compresse,
      empreinte: emp,
      version: c.version,
      ts: now(),
      proprietaire: options.proprietaire || 'inconnu',
      type: c.type,
      sante: c.sante
    };
    pressePapier.set(idPresse, entree);
    ecrireStockage(PREFIX_PRESSE + idPresse, entree);
    return { ok: true, idPresse: idPresse, idCorps: idCorps, empreinte: emp, compresse: compresse, version: c.version };
  }
  // ---------- RETIRER DE LA MÉMOIRE DE TRAVAIL : libère un corps dormant ----------
  function retirerDeTravail(idCorps, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    // Vérifier qu'aucune tâche active ne l'utilise
    var usagers = tachesUtilisant.get(idCorps);
    if (usagers && usagers.size > 0) {
      return { ok: false, erreur: 'tâche-active-utilise-le-corps', id: idCorps, taches: Array.from(usagers) };
    }
    // Si le corps est dormant, on peut le retirer de la mémoire de travail
    var etatAvant = c.etat;
    // Avant de libérer, vérifier la restauration dépendante d'un instantané
    if (options.instantaneId) {
      var snap = sauvegardes.get(options.instantaneId);
      if (!snap || !snap.lisible) {
        // écriture non réussie ou instantané illisible : garder le corps disponible
        return { ok: false, erreur: 'instantane-indisponible', id: idCorps, instantane: options.instantaneId, conserve: true };
      }
    }
    // Marquer en dormant (mis de côté, retrouvable)
    reg.transitionCorps(idCorps, 'dormant', 'retirer-memoire-travail');
    return { ok: true, idCorps: idCorps, etatAvant: etatAvant, etat: 'dormant', instantaneVerifie: !!options.instantaneId };
  }
  // ---------- SAUVEGARDER (instantané) : écriture doit réussir et être lisible ----------
  function sauvegarder(idCorps, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    var idSauvegarde = options.idSauvegarde || ('sauve-' + now().toString(36) + '-' + Math.floor(Math.random()*10000).toString(36));
    var donnees = c.ref && c.ref.type === 'inline' ? c.ref.valeur : null;
    var emp = empreinte(donnees == null ? '' : String(donnees));
    var entree = {
      idSauvegarde: idSauvegarde,
      idCorps: idCorps,
      empreinte: emp,
      ts: now(),
      version: c.version,
      etat: c.etat,
      snapshotRef: c.ref,                 // référence vers le contenu (pas de copie lourde)
      lisible: true                       // l'écriture dans localStorage a réussi
    };
    var ok = ecrireStockage(PREFIX_SAUVEGARDE + idSauvegarde, entree);
    if (!ok) {
      // écriture échouée : garder le corps disponible
      reg.setSante(idCorps, 'indisponible');
      return { ok: false, erreur: 'ecriture-echec', id: idCorps, conserves: true };
    }
    sauvegardes.set(idSauvegarde, entree);
    // Vérifier lisibilité immédiate
    var verif = lireStockage(PREFIX_SAUVEGARDE + idSauvegarde, null);
    if (!verif || verif.empreinte !== emp) {
      reg.setSante(idCorps, 'corrompu');
      return { ok: false, erreur: 'instantane-illisible', id: idCorps, conserves: true };
    }
    reg.setSante(idCorps, 'a-jour');
    return { ok: true, idSauvegarde: idSauvegarde, idCorps: idCorps, empreinte: emp, lisible: true };
  }
  // ---------- RESTAURER : depuis un instantané, attendre écriture réussie + lisible ----------
  function restaurer(idSauvegarde, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var snap = sauvegardes.get(idSauvegarde);
    if (!snap) {
      // chercher dans le stockage brut (cas recharge)
      var brut = lireStockage(PREFIX_SAUVEGARDE + idSauvegarde, null);
      if (!brut) return { ok: false, erreur: 'instantane-introuvable', id: idSauvegarde };
      snap = brut;
      sauvegardes.set(idSauvegarde, brut);
    }
    if (!snap.lisible) return { ok: false, erreur: 'instantane-illisible', id: idSauvegarde };
    var c = reg.getCorps(snap.idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: snap.idCorps };
    // Vérifier l'empreinte du contenu actuel contre l'instantané
    var donneesActuelles = c.ref && c.ref.type === 'inline' ? c.ref.valeur : null;
    var empActuelle = empreinte(donneesActuelles == null ? '' : String(donneesActuelles));
    if (empActuelle !== snap.empreinte) {
      // Restaurer la version sauvegardée
      c.ref = snap.snapshotRef || c.ref;
      c.version = snap.version || c.version;
      reg.transitionCorps(snap.idCorps, 'ressuscite', 'restaurer-instantane:' + idSauvegarde);
      reg.setSante(snap.idCorps, 'disponible');
      return { ok: true, idCorps: snap.idCorps, etat: 'ressuscite', version: c.version, restaure: true };
    }
    reg.transitionCorps(snap.idCorps, 'passif', 'restaurer-verifie:' + idSauvegarde);
    return { ok: true, idCorps: snap.idCorps, etat: 'passif', version: c.version, restaure: false };
  }
  // ---------- COLLER : rattacher une version validée à une demande ----------
  function coller(idPresse, idDemande, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var entree = pressePapier.get(idPresse);
    if (!entree) return { ok: false, erreur: 'presse-papier-vide', id: idPresse };
    var idCorps = entree.idCorps;
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    // Vérifier les dépendances du corps avant de le rattacher
    var depsOk = true, depsManquantes = [];
    (c.dependances || []).forEach(function(dep){
      if (!reg.getCorps(dep)) { depsOk = false; depsManquantes.push(dep); }
    });
    if (!depsOk) {
      return { ok: false, erreur: 'dependances-manquantes', id: idCorps, manquantes: depsManquantes };
    }
    // Rattacher à la demande
    reg.lierDemande(idDemande, idCorps);
    // Passer le corps en actif pour cette demande
    reg.transitionCorps(idCorps, 'actif', 'coller-demande:' + idDemande);
    // Marquer usage par la tâche de la demande
    enregistrerUsage(idCorps, options.idTache || idDemande);
    return { ok: true, idCorps: idCorps, idDemande: idDemande, version: c.version, employe: true };
  }
  // ---------- COPIE CACHE vs SAUVEGARDE ----------
  // Copie cache : accélère le calcul, volontairement volatile
  function miseEnCache(idCorps, origine){
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    var idCopie = 'cache-' + now().toString(36) + '-' + Math.floor(Math.random()*10000).toString(36);
    var entree = { idCopie: idCopie, idCorps: idCorps, empreinte: empreinte(String(c.ref && c.ref.valeur)), ts: now(), origine: origine || 'inconnu' };
    copiesCache.set(idCopie, entree);
    ecrireStockage(PREFIX_CACHE + idCopie, entree);
    return { ok: true, idCopie: idCopie, idCorps: idCorps };
  }
  function lireCache(idCopie){
    return copiesCache.get(idCopie) || null;
  }
  function chargerAttente(id){
    var cle = String(id), entree = attentes.get(cle);
    if (!entree) {
      var brut = lireStockage(PREFIX_ATTENTE + cle, null);
      if (brut) { attentes.set(cle, brut); entree = brut; }
    }
    return entree || null;
  }
  function supprimerAttente(id){
    var entree = chargerAttente(id);
    if (!entree) return { ok: false, erreur: 'attente-introuvable', id: String(id) };
    try { reg.transitionCorps(entree.idCorps, 'dormant', 'recyclor-supprimer:' + entree.id); } catch (e) {}
    entree.etat = 'supprime'; entree.ts = now();
    ecrireStockage(PREFIX_ATTENTE + entree.id, entree);
    return { ok: true, id: entree.id, etat: 'supprime', santeOctet: entree.sante && entree.sante.octet };
  }
  function cacheAttente(id, original, options){
    options = options || {};
    if (!id) return { ok: false, erreur: 'id-requis' };
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var cle = String(id);
    var valeur = typeof original === 'string' ? original : JSON.stringify(original == null ? '' : original);
    var sante = santeOctets(valeur);
    var santeByte = byteHealth(valeur);
    var type = options.type || typerDonnees(original);
    var typesElements = typerElements(original);
    var polarite = options.polarite || 'neutre';
    var idCorps = options.idCorps || ('attente-' + cle.replace(/[^a-zA-Z0-9_-]/g, '_'));
    var etatCorps = santeByte.critique ? 'zombie' : (options.etat === 'fantôme' || options.etat === 'abstrait' ? options.etat : 'actif');
    var c = reg.enregistrerCorps({ id: idCorps, type: type, polarite: polarite, sante: santeByte.critique ? 'corrompu' : santeVersEtat(sante.octet), ref: { type: 'inline', valeur: valeur }, source: options.source || 'recyclor-attente', etat: etatCorps });
    var idPresse = 'attente-presse-' + cle.replace(/[^a-zA-Z0-9_-]/g, '_');
    var entreePresse = { idPresse: idPresse, idCorps: idCorps, donnees: valeur, compresse: false, empreinte: empreinte(valeur), version: c.version, ts: now(), proprietaire: options.source || 'attente', type: type, sante: santeVersEtat(sante.octet), santeOctet: sante.octet, octets: sante.octets, byteHealth: santeByte };
    pressePapier.set(idPresse, entreePresse);
    ecrireStockage(PREFIX_PRESSE + idPresse, entreePresse);
    var entree = { id: cle, idCorps: idCorps, idPresse: idPresse, original: valeur, empreinte: empreinte(valeur), type: type, typesElements: typesElements, polarite: polarite, sante: sante, byteHealth: santeByte, etat: 'copie', ts: now(), source: options.source || 'attente' };
    attentes.set(cle, entree);
    ecrireStockage(PREFIX_ATTENTE + cle, entree);
    supprimerAttente(cle);
    return { ok: true, id: cle, idCorps: idCorps, idPresse: idPresse, type: type, typesElements: typesElements, polarite: polarite, santeOctet: sante.octet, octets: sante.octets, byteHealth: santeByte, etat: 'supprime' };
  }
  function changerTypeParPolarite(idCorps, options){
    options = options || {};
    if (!reg) return { ok: false, erreur: 'registre-indisponible' };
    var c = reg.getCorps(idCorps);
    if (!c) return { ok: false, erreur: 'corps-introuvable', id: idCorps };
    var polarite = options.polarite || c.polarite || 'neutre';
    var type = options.type || typeSelonPolarite(c.type, polarite);
    var rPolarite = reg.setPolarite(idCorps, polarite);
    if (!rPolarite.ok) return rPolarite;
    var rType = reg.setType(idCorps, type);
    if (!rType.ok) return rType;
    if (options.santeOctet != null) reg.setSante(idCorps, santeVersEtat(options.santeOctet));
    return { ok: true, idCorps: idCorps, type: type, polarite: polarite };
  }
  function fusionnerAttente(id, valeur, options){
    options = options || {};
    var entree = chargerAttente(id);
    if (!entree) return { ok: false, erreur: 'attente-introuvable', id: String(id) };
    var sante = santeOctets(valeur == null ? '' : (typeof valeur === 'string' ? valeur : JSON.stringify(valeur)));
    var santeByte = byteHealth(valeur);
    var ok = options.ok !== false && !santeByte.critique;
    var polarite = options.polarite || (ok ? 'positive' : 'negative');
    var type = options.type || typeSelonPolarite(entree.type, polarite);
    try {
      changerTypeParPolarite(entree.idCorps, { polarite: polarite, type: type, santeOctet: ok ? 255 : sante.octet });
      if (santeByte.critique) reg.transitionCorps(entree.idCorps, 'zombie', 'recyclor-bytehealth-critique');
    } catch (e) {}
    entree.polarite = polarite; entree.type = type; entree.sante = sante; entree.byteHealth = santeByte; entree.etat = ok ? 'fusionne' : 'degrade'; entree.ts = now();
    ecrireStockage(PREFIX_ATTENTE + entree.id, entree);
    return { ok: true, id: entree.id, type: type, polarite: polarite, santeOctet: ok ? 255 : sante.octet, octets: sante.octets, byteHealth: santeByte };
  }
  function collerAttente(id, options){
    options = options || {};
    var entree = chargerAttente(id);
    if (!entree) return { ok: false, erreur: 'attente-introuvable', id: String(id) };
    try {
      reg.transitionCorps(entree.idCorps, 'ressuscite', 'recyclor-coller:' + entree.id);
      changerTypeParPolarite(entree.idCorps, { polarite: entree.polarite, type: entree.type, santeOctet: 255 });
    } catch (e) {}
    var donnees = entree.original;
    try { donnees = JSON.parse(entree.original); } catch (e) {}
    entree.etat = 'colle'; entree.ts = now(); entree.sante = { octets: octetsUtf8(entree.original), entropie: 0, pourcent: 1, octet: 255 };
    ecrireStockage(PREFIX_ATTENTE + entree.id, entree);
    return { ok: true, id: entree.id, donnees: donnees, meta: { type: entree.type, typesElements: entree.typesElements, polarite: entree.polarite, santeOctet: 255, octets: entree.sante.octets, etat: 'colle' } };
  }
  // ---------- SUIVI DES TÂCHES ACTIVES ----------
  function enregistrerUsage(idCorps, idTache){
    if (!idTache) return;
    if (!tachesUtilisant.has(idCorps)) tachesUtilisant.set(idCorps, new Set());
    tachesUtilisant.get(idCorps).add(idTache);
    reg.incrementerUsager(idCorps);
  }

  function libererUsage(idCorps, idTache){
    if (!idTache) return;
    var usagers = tachesUtilisant.get(idCorps);
    if (usagers) { usagers.delete(idTache); if (usagers.size === 0) tachesUtilisant.delete(idCorps); }
    reg.decrementerUsager(idCorps);
  }
  function estUtilisePar(idCorps, idTache){
    var usagers = tachesUtilisant.get(idCorps);
    return !!(usagers && usagers.has(idTache));
  }
  function recyclerCycle(descripteur){
    var s = descripteur || {};
    var cycle = s.cycle || 'actif';
    var aRecycler = cycle === 'zombie' || cycle === 'fantôme' || cycle === 'fantome' || cycle === 'abstrait' || (s.byteHealth && s.byteHealth.critique);
    if (!aRecycler) return { ok: false, erreur: 'cycle-non-terminal', cycle: cycle };
    var id = s.id || ('cycle-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8));
    var copie = cacheAttente(id, s.donnees == null ? '' : s.donnees, { source: 'recyclor-cycle', type: 'parametre', polarite: 'abstraite', etat: cycle });
    try { reg.transitionCorps(s.idCorps || id, 'en-recyclage', 'recyclor-cycle:' + cycle); } catch (e) {}
    try { reg.transitionCorps(s.idCorps || id, 'ressuscite', 'recyclor-reset:' + cycle); } catch (e) {}
    return { ok: !!copie.ok, id: id, cycle: cycle, copie: copie, etat: 'passif' };
  }
  function resumer(){
    return {
      presse: pressePapier.size,
      sauvegardes: sauvegardes.size,
      copiesCache: copiesCache.size,
      attentes: attentes.size,
      tachesActives: tachesUtilisant.size
    };
  }
  init();
  global.ViaRecyclor = {
    copier: copier, retirerDeTravail: retirerDeTravail, sauvegarder: sauvegarder,
    restaurer: restaurer, coller: coller,
    miseEnCache: miseEnCache, lireCache: lireCache,
    cacheAttente: cacheAttente, supprimerAttente: supprimerAttente, collerAttente: collerAttente,
    fusionnerAttente: fusionnerAttente, changerTypeParPolarite: changerTypeParPolarite,
    santeOctets: santeOctets, byteHealth: byteHealth, typerDonnees: typerDonnees, typerElements: typerElements,
    recyclerCycle: recyclerCycle,
    enregistrerUsage: enregistrerUsage, libererUsage: libererUsage, estUtilisePar: estUtilisePar,
    resumer: resumer
  };
})(typeof window !== "undefined" ? window : global);
