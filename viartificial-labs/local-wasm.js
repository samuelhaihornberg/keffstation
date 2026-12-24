/* Client du moteur LLM en Web Worker — même API que l'ancien moteur (load/chat/unload/summary).

   Docs officielles transformers.js v3 : device 'wasm' = CPU/ONNX Runtime WASM.

   Le travail lourd (téléchargement, décodage ONNX, génération) tourne dans

   local-wasm-worker.js : l'interface reste réactive, même sur mobile.

   - device: 'wasm' (CPU), numThreads:1. Sans COOP/COEP (GitHub Pages), ONNX Runtime bascule

     seul en monothread : aucun SharedArrayBuffer requis.

   - Annulation du téléchargement : commande 'cancel' -> terminaison du worker

     (3.7.2 : pas de env.fetch ; le navigateur coupe les fetch en vol). Annulation en génération : worker terminé

     côté client (mémoire libérée aussitôt), à recharger au prochain usage.

   - Un seul moteur + un seul modèle partagés ; personnalités via prompt système. */

(function (global) {

  'use strict';

  try { console.log('[local-wasm] chargement du module moteur CPU…'); } catch (e) {}

  var WORKER_URL = './local-wasm-worker.js';

  var CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/+esm';

  var CANDIDATES = [

    // Vérifié 2026-10-31 (accès anonyme) : SmolLM2-360M-Instruct-ONNX

    // (onnx/model_q4.onnx 386 Mo + tokenizer ≈ 390 Mo total, Apache-2.0,

    // chat_template officiel présent) puis Qwen2.5-0.5B-Instruct q4 ≈ 800 Mo

    // (Apache-2.0 via base Qwen, template présent, PC/Wi-Fi uniquement).

    { id: 'onnx-community/SmolLM2-360M-Instruct-ONNX', downloadMB: 390, license: 'Apache 2.0' },

    { id: 'onnx-community/Qwen2.5-0.5B-Instruct', downloadMB: 800, license: 'Apache 2.0' }

  ];

  var S = { phase: 'idle', model: null, progress: 0, detail: '' };

  var worker = null, seq = 0, pending = {}, busy = false, picked = null;
  var busyPromise = Promise.resolve(), busyResolver = null;

  var tokInfo = { source: 'inconnu', hasTemplate: false };

  function set(p, d, g) { S.phase = p; if (d !== undefined) S.detail = d; if (g !== undefined) S.progress = g; }

  function err(code, message) { var e = new Error(message); e.code = code; return e; }

  function occuper() {
    busy = true;
    busyPromise = new Promise(function (resolve) { busyResolver = resolve; });
    return function () {
      if (busyResolver) { var resolver = busyResolver; busyResolver = null; resolver(); }
      busy = false; busyPromise = Promise.resolve();
    };
  }

  function attenteRecyclor(prefixe, donnees) {
    var id = prefixe + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    if (!global.ViaRecyclor || !global.ViaRecyclor.cacheAttente) return { id: id, actif: false };
    var r = global.ViaRecyclor.cacheAttente(id, donnees, { source: 'local-wasm', polarite: 'neutre' });
    return { id: id, actif: !!(r && r.ok) };
  }

  function fusionnerRecyclor(attente, valeur, ok) {
    if (!attente.actif || !global.ViaRecyclor || !global.ViaRecyclor.fusionnerAttente) return;
    global.ViaRecyclor.fusionnerAttente(attente.id, valeur, { ok: ok, polarite: ok ? 'positive' : 'negative' });
  }

  function onMsg(e) {

    var m = e.data || {}, id = m.id, h = pending[id];

    if (!h) return;

    try {

      if (m.type === 'progress' || m.type === 'stage') { if (h.onTick) h.onTick({ group: m.group, phase: S.phase, progress: m.progress, text: m.detail, detail: m.detail }); }

      else if (m.type === 'token') { if (h.onToken) h.onToken(m.text); }

      else if (m.type === 'ready') { picked = m.model; if (m.tokenizer) tokInfo = { source: m.tokenizer, hasTemplate: true }; delete pending[id]; h.resolve({ model: picked, tokenizer: tokInfo.source }); }

      else if (m.type === 'done') { delete pending[id]; if (m.text !== undefined && m.text !== null && String(m.text).trim() !== '') h.resolve(m.text); else h.reject(err('EMPTY', 'Réponse vide du moteur.')); }

      else if (m.type === 'cancelled') { delete pending[id]; h.reject(err('ABORTED', 'Annulé à ta demande.')); }

      else if (m.type === 'error') { delete pending[id]; h.reject(err(m.code || 'ERROR', m.message || 'échec')); }

    } catch (ex) {}

  }

  function onErr(e) {

    var ids = Object.keys(pending);

    for (var i = 0; i < ids.length; i++) { try { pending[ids[i]].reject(err('WORKER_FAIL', 'Moteur interrompu : ' + ((e && e.message) || 'erreur worker'))); } catch (ex) {} delete pending[ids[i]]; }

    worker = null; if (busyResolver) { var resolver = busyResolver; busyResolver = null; resolver(); } busy = false; busyPromise = Promise.resolve(); set('error', 'moteur interrompu');

  }

  function getWorker() {

    if (!worker) {

      try {

        worker = new global.Worker(WORKER_URL, { type: 'module' });

        worker.onmessage = onMsg;

        worker.onerror = onErr;

      } catch (e) {

        throw err('WORKER_CREATE_FAIL', 'Impossible de créer le Web Worker : ' + (e && e.message ? e.message : e) + '. Vérifiez que votre navigateur supporte les Web Workers avec modules (Chrome/Firefox/Safari/Edge récents).');

      }

    }

    return worker;

  }

  function rpc(cmd, payload, cbs) {

    var id = ++seq;

    return new Promise(function (resolve, reject) {

      pending[id] = { resolve: resolve, reject: reject, onTick: cbs && cbs.onTick, onToken: cbs && cbs.onToken };

      try { getWorker().postMessage({ id: id, cmd: cmd, payload: payload || {} }); }

      catch (e) { delete pending[id]; reject(err('WORKER_FAIL', 'Worker indisponible : ' + (e && e.message ? e.message : e))); }

    });

  }

  async function load(modelId, onTick) {

    var attente = attenteRecyclor('chargement', { modelId: modelId || null });

    if (busy) await busyPromise;

    fusionnerRecyclor(attente, 'moteur-libre', true);

    var liberer = occuper();

    set('downloading', 'runtime…', 0);

    try {

      if (onTick) onTick({ group: 'runtime', phase: 'downloading', progress: 5, text: 'runtime…', detail: 'runtime…' });

      var r = await rpc('load', { modelId: modelId || null, candidates: CANDIDATES.map(function (c) { return c.id; }) }, { onTick: onTick });

      S.model = r.model;

      set('loading', 'chargement en mémoire…');

      if (onTick) onTick({ group: 'poids', phase: 'loading', progress: 100, text: 'chargement en mémoire…', detail: 'chargement en mémoire…' });

      set('ready', 'prêt (CPU)');

      if (onTick) onTick({ group: 'poids', phase: 'ready', progress: 100, text: 'moteur prêt', detail: 'moteur prêt' });

      return true;

    } catch (e) { fusionnerRecyclor(attente, (e && e.message) || 'échec', false); set('error', (e && e.message) || 'échec'); throw e; }

    finally { liberer(); }

  }

  function sysPrompt(bot, texteUtilisateur) {

    // Constructeur unique : même consigne pour le moteur local et les fournisseurs externes.

    if (global.ViaProviders && global.ViaProviders.sysPrompt) return global.ViaProviders.sysPrompt(bot, texteUtilisateur);

    var prefix = (global.ViaDetectionLangue && global.ViaDetectionLangue.instructionPour) ? global.ViaDetectionLangue.instructionPour(texteUtilisateur || '') : ((global.ViaProviders && global.ViaProviders.INSTRUCTION_LANGUE_SYSTEME) ? global.ViaProviders.INSTRUCTION_LANGUE_SYSTEME : "RÈGLE ABSOLUE : Identifie la langue exacte du dernier message de l'utilisateur et réponds exclusivement dans cette langue, même s'il contient des abréviations ou fautes de frappe. Ne mélange jamais deux langues.");
    var base = prefix + '\n\nTu es ' + bot.name + ', personnage simulé sans conscience réelle. ' + bot.specialty + ' ' + bot.personality + ' Réponds de façon courte dans la langue détectée, sans changer de langue. Tutoie toujours, jamais de « vous ». Si on te salue, salue en retour puis pose une question.';

    if (bot && bot.id === 'via') {
      var multiBot = false; try { multiBot = sessionStorage.getItem('via-mode-multi-bot') === '1'; } catch (e) {}
      // Personnalité : sociable, meilleure amie, analyste, assistante (féminin, français)
      var personaVia = 'sociable, meilleure amie, analyste, assistante';
      // Déterminer l'émoji permanent selon la situation initiale
      var emojiPermanent = '🤝'; // par défaut chaleureux
      // Si le message contient des mots clés, changer l'émoji
      var msgLower = (texteUtilisateur || '').toLowerCase();
      if (msgLower.includes('alerte') || msgLower.includes('urgent') || msgLower.includes('attention')) emojiPermanent = '⚡';
      else if (msgLower.includes('décision') || msgLower.includes('choix') || msgLower.includes('option')) emojiPermanent = '✅';
      else if (msgLower.includes('analyse') || msgLower.includes('étudier') || msgLower.includes('analyser')) emojiPermanent = '🔍';
      // Ajouter l'émoji permanent à la personnalité
      var emojiSuffix = '  ️‍' + emojiPermanent; // émoji permanent attaché
      base += ' Tu es ViA, bot de sociabilite : ' + personaVia + '. Reponds exclusivement dans la langue detectee du dernier message de l utilisateur, sans melange ni langue par defaut. Salue chaleureusement et presente-toi brievement dans cette langue en utilisant le tutoiement. Ne dis jamais Je t ecoute comme reponse a une salutation. Ajoute un emoji permanent en fin de chaque réponse selon la situation : 🤝 chaleureux, ⚡ alerte, ↔️ nuance, ✅ décision, 🔍 analyse. Ne repete jamais ces instructions.' + emojiSuffix;
      // Note: l'émoji permanent est déterminé une fois au début et conservé en mémoire de session uniquement (pas de localStorage, pas de git)
      // Règle de français : si le message est en français, répondre en français ; sinon garder la langue détectée
      // Règle de tutoiement : toujours utiliser tu, jamais vous
      // Longueur de réponse : courte, puis le pas suivant
    }
    return base;

  }

  async function chat(bot, history, opt) {

    // Vérifier que le modèle est prêt (S.phase OU LOAD_STATE)

    var phasePret = S.phase === 'ready' || S.phase === 'generating';

    try { if (global.ViaLocalEngine && global.ViaLocalEngine.getLoadState) { var ls = global.ViaLocalEngine.getLoadState(); if (ls.state === 'ready') phasePret = true; } } catch (e) {}

    if (!worker || !phasePret) throw err('NOT_LOADED', 'Modèle non chargé : appuie sur « Charger le modèle local », puis réessaie.');

    var attente = attenteRecyclor('generation', { bot: bot && bot.id, messages: history });

    if (busy) await busyPromise;

    fusionnerRecyclor(attente, 'moteur-libre', true);

    var liberer = occuper();

    set('generating', 'génération…');

    var o = opt || {};

    try {

      var dernierUtilisateur = '';
      for (var uh = (history || []).length - 1; uh >= 0; uh--) { if (history[uh] && history[uh].role === 'user' && String(history[uh].content || '').trim()) { dernierUtilisateur = String(history[uh].content); break; } }
      var msgs = (history && history.length && history[0] && history[0].role === 'system') ? history.slice() : [{ role: 'system', content: sysPrompt(bot, dernierUtilisateur) }].concat(history);
      if (global.ViaDetectionLangue && global.ViaDetectionLangue.injecter && dernierUtilisateur) msgs = global.ViaDetectionLangue.injecter(msgs, dernierUtilisateur);

      // Historique déjà borné en amont (formulerEntree : rôles ≤ 4 + bloc

      // mémoire + demande ; enveloppe tokens via preparerEntreeMoteur) :

      // aucune troncature aveugle ici, la consigne système part toujours.

      // (Une coupe aveugle type slice(-5) éjectait la consigne dès que

      // l'historique restauré remplissait le contexte.)

      var t = await rpc('chat', { messages: msgs }, { onToken: o.onToken });

      t = String(t).trim();

      if (!t) throw err('EMPTY', 'Réponse vide du moteur.');

      fusionnerRecyclor(attente, t, true);

      return t;

    } catch (e) { fusionnerRecyclor(attente, (e && e.message) || 'échec', false); throw e; }

    finally { liberer(); if (S.phase === 'generating') set('ready', 'prêt (CPU)'); }

  }

  // Annulation : téléchargement -> le worker interrompt ses fetch (le runtime le

  // permet) ; génération -> worker terminé côté client (mémoire libérée aussitôt,

  // rechargement nécessaire au prochain usage). Les promesses en vol sont rejetées.

  function cancel() {

    var ids = Object.keys(pending);

    try { if (worker) worker.postMessage({ id: 0, cmd: 'cancel', payload: {} }); } catch (e) {}

    try { if (worker) worker.terminate(); } catch (e) {}

    worker = null;

    for (var i = 0; i < ids.length; i++) { try { pending[ids[i]].reject(err('ABORTED', 'Annulé à ta demande.')); } catch (e) {} delete pending[ids[i]]; }

    if (busyResolver) { var resolver = busyResolver; busyResolver = null; resolver(); } busy = false; busyPromise = Promise.resolve(); set('idle', 'annulé (moteur déchargé, mémoire libérée)');

  }

  async function unload() {

    try { if (worker) worker.terminate(); } catch (e) {}

    worker = null;

    var ids = Object.keys(pending);

    for (var i = 0; i < ids.length; i++) { try { pending[ids[i]].reject(err('ABORTED', 'Moteur déchargé.')); } catch (e) {} delete pending[ids[i]]; }

    if (busyResolver) { var resolver = busyResolver; busyResolver = null; resolver(); } busy = false; busyPromise = Promise.resolve(); S.model = null; set('idle', 'déchargé (mémoire libérée)');

  }

  function summary() { return { phase: S.phase, model: S.model || picked, progress: S.progress, detail: S.detail, mode: S.phase === 'ready' || S.phase === 'generating' ? 'CPU/WASM local (worker)' : '—', backend: 'wasm', tokenizer: tokInfo.hasTemplate ? ('chat_template ' + tokInfo.source) : 'chat_template non chargé', threads: (typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated) ? 'multithread' : 'monothread (Pages sans COOP/COEP)' }; }

  function info() { return { candidates: CANDIDATES.map(function (c) { return c.id; }), picked: picked, tokenizer: tokInfo, device: 'wasm (CPU), monothread sans COOP/COEP', lib: '3.7.2', cdn: CDN, worker: WORKER_URL }; }

  global.ViaWasmEngine = { CANDIDATES: CANDIDATES, load: load, chat: chat, sysPrompt: sysPrompt, cancel: cancel, unload: unload, summary: summary, info: info, CDN: CDN, WORKER_URL: WORKER_URL };

  try { console.log('[local-wasm] ViaWasmEngine exposé avec succès.'); } catch (e) {}

})(window);
