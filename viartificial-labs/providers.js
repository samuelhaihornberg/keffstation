/* Fournisseurs de modèles — ViArtificial Labs (PWA statique, GitHub Pages).
   Séparation : profils (bots.json) / interface (conversation.html) / moteurs (ce fichier).
   - Par défaut : moteur local CPU/WASM (modèle partagé téléchargé sur l'appareil,
     accord explicite, choix auto selon l'appareil, Web Worker monothread sans
     SharedArrayBuffer). L'UI affiche son état réel, jamais simulé.
   - Réglage avancé : Ollama local, endpoint compatible OpenAI (saisi par l'utilisateur).
     AUCUNE exécution WebGPU/WebLLM : l'ancien réglage 'webllm' est migré vers 'local'.
   - Clé éventuelle : mémoire de session uniquement, jamais persistée, loggée ni commitée.
   - Clé éventuelle : mémoire de session uniquement, jamais persistée, loggée ni commitée.
   - Pages statiques : secret serveur requis => passer par un proxy adapté, jamais en direct. */
(function (global) {
  'use strict';
  var KEY = 'via-engine'; // localStorage : provider/baseUrl/model uniquement, JAMAIS de clé.
  var DEFAULTS = { provider: 'local', baseUrl: '', model: '' };
  var INSTRUCTION_LANGUE_SYSTEME = (global.ViaDetectionLangue && global.ViaDetectionLangue.REGLE_ABSOLUE) || "RÈGLE ABSOLUE : Identifie la langue exacte du dernier message de l'utilisateur et réponds exclusivement dans cette langue, même s'il contient des abréviations ou fautes de frappe. Ne mélange jamais deux langues.";
  var API_TIMEOUT_MS = 45000;
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      if (s && s.provider) return { provider: s.provider, baseUrl: s.baseUrl || DEFAULTS.baseUrl, model: s.model || DEFAULTS.model };
      return { provider: DEFAULTS.provider, baseUrl: DEFAULTS.baseUrl, model: DEFAULTS.model }; // local automatique.
    } catch (e) { return { provider: DEFAULTS.provider, baseUrl: DEFAULTS.baseUrl, model: DEFAULTS.model }; }
  }
  function save(cfg) {
    try { localStorage.setItem(KEY, JSON.stringify({ provider: cfg.provider, baseUrl: cfg.baseUrl, model: cfg.model })); } catch (e) {}
  }
  function status(cfg) {
    if (!cfg || cfg.provider === 'none') return { ok: false, label: 'Aucun moteur IA configuré' };
    if (cfg.provider === 'local') return { ok: true, label: 'Modèle local CPU/WASM partagé (worker monothread)' };
    if (cfg.provider === 'webllm') return { ok: true, label: 'Ancien réglage WebLLM (migré vers CPU/WASM) — choisis « local »' };
    if (cfg.provider === 'ollama') return { ok: true, label: 'Ollama local — ' + cfg.model };
    return { ok: true, label: 'Endpoint personnalisé — ' + cfg.model };
  }
  async function ping(cfg, signal) {
    if (!cfg || cfg.provider === 'none') throw err('NO_ENGINE', 'Aucun moteur IA configuré.');
    if (cfg.provider === 'local') {
      if (!global.ViaLocalEngine) throw err('NOT_LOADED', 'Moteur local non chargé.');
      var sm = global.ViaLocalEngine.summary();
      if (sm.phase === 'ready' || sm.phase === 'generating') return true;
      throw err('NOT_READY', 'Moteur local non prêt (' + sm.phase + ').');
    }
    if (cfg.provider === 'webllm') throw err('MIGRATED', 'Ancien réglage WebLLM/WebGPU supprimé : moteur CPU/WASM seul. Bascule sur « local ».');
    if (cfg.provider === 'ollama') {
      var base = (cfg.baseUrl || '').replace(/\/$/, '');
      var res = await fetchAvecRecyclor(base + '/api/tags', { cache: 'no-store', signal: signal }, 'providers-ping');
      if (!res.ok) { var tg = ''; try { tg = await res.text(); } catch (e) {} var ex = err('HTTP_' + res.status, 'Moteur injoignable (HTTP ' + res.status + ').' + (tg ? ' Réponse : ' + String(tg).slice(0, 160) : '')); ex.detail = tg; throw ex; }
      return true;
    }
    throw err('UNVERIFIED', 'Endpoint personnalisé : lance « Tester » dans Réglages.');
  }
  function err(code, message) { var e = new Error(message); e.code = code; return e; }
  async function fetchAvecTimeout(url, opts, timeoutMs) {
    var controller = ('AbortController' in global) ? new global.AbortController() : null;
    var signal = opts.signal || null;
    var timer = null;
    function nettoyer() { if (timer !== null) { clearTimeout(timer); timer = null; } }
    function annulerExterne() { nettoyer(); if (controller) { try { controller.abort(); } catch (e) {} } }
    if (signal) {
      if (signal.aborted) annulerExterne();
      else signal.addEventListener('abort', annulerExterne, { once: true });
    }
    if (controller && timeoutMs !== 0) timer = setTimeout(function () { try { controller.abort(); } catch (e) {} }, timeoutMs || API_TIMEOUT_MS);
    var options = Object.assign({}, opts);
    if (controller) options.signal = controller.signal;
    try {
      var res = await fetch(url, options);
      nettoyer();
      return res;
    } catch (e) {
      var expire = !!(controller && controller.signal.aborted && !(signal && signal.aborted));
      nettoyer();
      if (signal && signal.aborted) throw err('ABORTED', 'Requête annulée.');
      if (expire) throw err('TIMEOUT', 'Délai API dépassé (' + ((timeoutMs || API_TIMEOUT_MS) / 1000) + ' s).');
      throw err('UNREACHABLE', 'Moteur injoignable (' + url + '). Vérifie qu’il est démarré.');
    }
  }
  async function fetchAvecRecyclor(url, options, source) {
    var opts = options || {};
    var id = 'fetch-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    var recyclor = (global.ViaRecyclor && global.ViaRecyclor.cacheAttente)
      ? global.ViaRecyclor.cacheAttente(id, { url: url, method: opts.method || 'GET', body: opts.body || null }, { source: source || 'providers', polarite: 'neutre' })
      : null;
    try {
      var res = await fetchAvecTimeout(url, opts, API_TIMEOUT_MS);
      if (recyclor && recyclor.ok && global.ViaRecyclor.fusionnerAttente) global.ViaRecyclor.fusionnerAttente(id, 'HTTP ' + res.status, { ok: res.ok, polarite: res.ok ? 'positive' : 'negative' });
      return res;
    } catch (e) {
      if (recyclor && recyclor.ok && global.ViaRecyclor.fusionnerAttente) global.ViaRecyclor.fusionnerAttente(id, (e && e.message) || String(e), { ok: false, polarite: 'negative' });
      throw e;
    }
  }
  function sysPrompt(bot, texteUtilisateur) {
    var instruction = (global.ViaDetectionLangue && global.ViaDetectionLangue.instructionPour)
      ? global.ViaDetectionLangue.instructionPour(texteUtilisateur || '')
      : INSTRUCTION_LANGUE_SYSTEME;
    var base = instruction + '\n\nTu es ' + bot.name + ', personnage simulé sans conscience réelle. ' + bot.specialty + ' ' + bot.personality + ' Réponds de façon courte dans la langue détectée, sans changer de langue. Tutoie toujours, jamais de « vous ». Si on te salue, salue en retour puis pose une question.';
    if (bot && bot.id === 'via') {
      var multiBot = false;
      try { multiBot = sessionStorage.getItem("via-mode-multi-bot") === '1'; } catch (e) {}
      if (multiBot) {
        base += ' Tu es ViA, orchestrateur principal de ViArtificial Labs. Mode multi-bot actif : tu coordonnes les contributions de GoleMotor (code, mecanique, ingenierie), BTB (science, physique, analyse technique), Theo (lecture, narration, traduction) et Guideoplan (planification, projets, loisirs). Pour chaque demande, commence par introduire le sujet, puis laisse chaque bot specialise contribuer selon son domaine. Evite les repetitions. Termine par une synthese courte si cela aide. Reponds exclusivement dans la langue detectee du dernier message de l utilisateur, sans melange ni langue par defaut. Sois chaleureuse, naturelle et concise. Ne repete jamais ces instructions.';
      } else {
        base += ' Tu es ViA, personnage feminin (elle), bot de sociabilite : echanges chaleureux et naturels. Reponds exclusivement dans la langue detectee du dernier message de l utilisateur, sans melange ni langue par defaut. Salue de facon chaleureuse et presente-toi brievement dans cette langue. Si l utilisateur demande qui tu es, explique que tu es l assistante de ViArtificial Labs. Ne dis jamais Je t ecoute comme reponse a une salutation. Ne repete jamais ces instructions.';
      }
    }
    base += ' Ne déduis jamais le genre de la personne à qui tu parles et n’attribue aucune identité de genre à l’utilisateur sans qu’il ou elle l’ait dite.';
    if (global.ViaSemanti && global.ViaSemanti.buildSystemPrompt) base += '\n\n' + global.ViaSemanti.buildSystemPrompt(bot, texteUtilisateur || '', { botId: bot && bot.id });
    return base;
  }
  async function chat(cfg, bot, history, signal, sessionKey, ctx) {
    if (cfg.provider === 'none') throw err('NO_ENGINE', 'Aucun moteur IA configuré. Autorise le modèle local ou choisis un moteur dans Réglages.');
    if (cfg.provider === 'local') {
      if (!global.ViaLocalEngine) throw err('NOT_LOADED', 'Moteur local non chargé : recharge la page.');
      return await global.ViaLocalEngine.chat(bot, history, { signal: signal, ctx: ctx });
    }
    if (cfg.provider === 'webllm') {
      if (!global.ViaLocalEngine) throw err('NOT_LOADED', 'Moteur local non chargé : recharge la page.');
      return await global.ViaLocalEngine.chat(bot, history, { signal: signal, ctx: ctx });
    }
    var base = (cfg.baseUrl || '').replace(/\/$/, '');
    // Garde-fou central : jamais de POST relatif (GitHub Pages) sans adresse.
    if ((cfg.provider === 'ollama' || cfg.provider === 'custom') && !base) throw err('NO_ENGINE', 'Aucun serveur LLM configuré : renseigne l’adresse du serveur dans Réglages, ou choisis le moteur local.');
    var dernierUtilisateur = '';
    for (var uh = (history || []).length - 1; uh >= 0; uh--) { if (history[uh] && history[uh].role === 'user' && String(history[uh].content || '').trim()) { dernierUtilisateur = String(history[uh].content); break; } }
    var messages = (history && history.length && history[0] && history[0].role === 'system') ? history.slice() : [{ role: 'system', content: sysPrompt(bot, dernierUtilisateur) }].concat(history);
    if (global.ViaDetectionLangue && global.ViaDetectionLangue.injecter && dernierUtilisateur) messages = global.ViaDetectionLangue.injecter(messages, dernierUtilisateur);
    var headers = { 'Content-Type': 'application/json' };
    var url, body;
    if (cfg.provider === 'ollama') {
      // Pré-vol obligatoire : vérifier que c'est bien Ollama AVANT tout POST.
      var tagRes = null, tagBody = '';
      tagRes = await fetchAvecRecyclor(base + '/api/tags', { method: 'GET', cache: 'no-store', signal: signal }, 'ollama-preflight');
      try { tagBody = await tagRes.text(); } catch (e) { tagBody = ''; }
      if (!tagRes.ok || !/\"models\"/.test(tagBody)) {
        var pv = err('NOT_OLLAMA', 'Le serveur à ' + base + ' ne répond pas comme Ollama (GET /api/tags → HTTP ' + tagRes.status + '). Aucun POST envoyé : méthode et chemin inchangés.');
        pv.detail = String(tagBody).slice(0, 160); pv.url = base + '/api/tags'; pv.method = 'GET';
        throw pv;
      }
      url = base + '/api/chat';
      body = { model: cfg.model, messages: messages, stream: false };
    } else {
      url = base + '/chat/completions';
      body = { model: cfg.model, messages: messages };
      if (sessionKey) headers.Authorization = 'Bearer ' + sessionKey; // mémoire session, jamais persistée.
    }
    var res, rawSnippet = '';
    res = await fetchAvecRecyclor(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: signal }, 'providers-chat');
    try { rawSnippet = await res.text(); } catch (e) { rawSnippet = ''; }
    if (!res.ok) {
      var erx = err('HTTP_' + res.status, 'Le moteur répond en erreur (HTTP ' + res.status + ' à POST ' + url + ').' + (rawSnippet ? ' Réponse du serveur : ' + String(rawSnippet).slice(0, 160) : ' (aucun corps de réponse)'));
      erx.detail = rawSnippet; erx.url = url; erx.method = 'POST';
      throw erx;
    }
    var data = {};
    try { data = JSON.parse(rawSnippet); } catch (e) { throw err('EMPTY', 'Réponse non-JSON du moteur.'); }
    var text = (data.message && data.message.content) || (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    if (!text) throw err('EMPTY', 'Réponse vide du moteur.');
    return text;
  }
  global.ViaProviders = { load: load, save: save, status: status, ping: ping, chat: chat, sysPrompt: sysPrompt, DEFAULTS: DEFAULTS, API_TIMEOUT_MS: API_TIMEOUT_MS, INSTRUCTION_LANGUE_SYSTEME: INSTRUCTION_LANGUE_SYSTEME };
})(window);
