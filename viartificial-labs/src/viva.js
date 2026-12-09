// src/viva.js — VIVA : Vie Individuelle Vectorielle Autonome.
// Keffstation / ViArtificial Labs.
//
// Chaque SuperBot possède une identité persistante, une personnalité évolutive,
// des compétences, des passions, des ambitions, une mémoire, des relations sociales,
// une vie personnelle et professionnelle indépendantes. Un vecteur individuel
// permet l'influence mutuelle ; l'évolution naît des expériences vécues.
// Ordonnanceur commun (VivaScheduler) sans comportement commun imposé.
//
// Connexions : SuperBots @ID, BLLM-001 ORC-ENTREE, BLLM-002 ORC-ROUTAGE,
// BLLM-003 ORC-SESSION, BLM Sémanti/Matrixia/Connexia/L'Œil/BtB↔Golemotor,
// COSMini, COS4, COSConnect, COSDialect, CosAlnum, @ID, C1↔P1, Set,
// Recyclor, GoleMotor / Golemotor, moteurs CPU/GPU, BtB, Golemotor.
//
// COS embarqué : <cos id="viva"><Value>@VIVA1...</Value></cos>
// @VIVA1  |  @VIVA1:evolve|param1,param2|cible1,cible2  |  @ID  |  C1↔P1
//
// Persistance : localStorage en navigateur, JSON snapshot/export/import,
// VivaPersistence.save/load + saveJSON/loadJSON quand le système de fichiers existe.
'use strict';

(function (global, factory) {
  var api = factory(global || {});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) {
    global.VIVA = api;
    global.Viva = api;
    global.VivaCore = api.VivaCore;
    global.VivaAgent = api.VivaAgent;
    global.VivaVector = api.VivaVector;
    global.VivaMemory = api.VivaMemory;
    global.VivaRelations = api.VivaRelations;
    global.VivaLife = api.VivaLife;
    global.VivaScheduler = api.VivaScheduler;
    global.VivaPersistence = api.VivaPersistence;
    global.VivaState = api.VivaState;
    global.VivaEvent = api.VivaEvent;
    global.VivaInfluence = api.VivaInfluence;
    global.VivaCPU = api.VivaCPU;
    global.VivaGPU = api.VivaGPU;
  }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this), function (global) {
  var VERSION = '1.0.0';
  var NAME = 'VIVA';
  var FULL_NAME = 'Vie Individuelle Vectorielle Autonome';
  var DEFAULT_STORAGE_KEY = 'viva-state-v1';
  var DEFAULT_JSON_FILE = 'viva-state.json';
  var ID_SEQ = 0;

  // ---------------------------------------------------------------- utilitaires
  function num(v, fallback) { var n = Number(v); return isFinite(n) ? n : (fallback == null ? 0 : fallback); }
  function clamp(v, min, max) { var n = num(v, min); if (n < min) return min; if (n > max) return max; return n; }
  function clamp01(v, fallback) { return clamp(v == null ? (fallback == null ? 0 : fallback) : v, 0, 1); }
  function clampSigned(v, fallback) { return clamp(v == null ? (fallback == null ? 0 : fallback) : v, -1, 1); }
  function round(v, digits) { var p = Math.pow(10, digits == null ? 4 : digits); return Math.round(num(v, 0) * p) / p; }
  function str(v, fallback) { return String(v == null ? (fallback == null ? '' : fallback) : v); }
  function nowISO() { return new Date().toISOString(); }
  function nowMs() { return Date.now(); }
  function uid(prefix) {
    ID_SEQ += 1;
    return str(prefix || 'viva') + '-' + Date.now().toString(36) + '-' + ID_SEQ.toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
  }
  function slug(v, fallback) {
    var s = str(v || '').trim().toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return s || fallback || uid('id');
  }
  function cosIdClean(v) { return str(v == null ? '' : v).replace(/^@/, '').replace(/[^A-Za-z0-9]/g, ''); }
  function atId(v) { var c = cosIdClean(v); return c ? '@' + c : ''; }
  function clone(v) {
    if (v == null || typeof v !== 'object') return v;
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }
  function isPlainObject(v) { return v != null && typeof v === 'object' && !Array.isArray(v); }
  function merge(target, source) {
    var out = clone(target || {});
    if (!source) return out;
    Object.keys(source).forEach(function (k) {
      if (isPlainObject(out[k]) && isPlainObject(source[k])) out[k] = merge(out[k], source[k]);
      else out[k] = clone(source[k]);
    });
    return out;
  }
  function words(v) { return str(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || []; }
  function uniq(list) { var seen = {}; return (list || []).filter(function (x) { var k = str(x); if (seen[k]) return false; seen[k] = true; return true; }); }
  function safeRequire(name) { try { if (typeof require === 'function') return require(name); } catch (e) {} return null; }
  function globalPick() { for (var i = 0; i < arguments.length; i++) { if (arguments[i]) return arguments[i]; } return null; }
  function emitSafe(fn, a, b, c) { try { if (typeof fn === 'function') return fn(a, b, c); } catch (e) { return { ok: false, error: errMsg(e) }; } }
  function errMsg(e) { return e && e.message ? e.message : str(e || 'erreur inconnue'); }
  function listify(v) { if (v == null) return []; return Array.isArray(v) ? v : [v]; }
  function asVectorSource(v) { return v instanceof VivaVector ? v.toJSON() : v; }
  function isoTime(v, fallback) {
    if (v == null || v === '') return fallback || null;
    if (typeof v === 'number') return new Date(v).toISOString();
    try { var d = new Date(v); return isFinite(d.getTime()) ? d.toISOString() : (fallback || null); } catch (e) { return fallback || null; }
  }
  function msTime(v, fallback) {
    if (v == null || v === '') return fallback == null ? nowMs() : fallback;
    if (typeof v === 'number') return v;
    var d = new Date(v); return isFinite(d.getTime()) ? d.getTime() : (fallback == null ? nowMs() : fallback);
  }

  // ---------------------------------------------------------------- VivaVector
  var DEFAULT_DIMENSIONS = [
    'curiosity', 'creativity', 'rigor', 'sociability', 'empathy', 'courage',
    'patience', 'humor', 'independence', 'cooperation', 'openness', 'discipline',
    'ambition', 'stability', 'reflection', 'innovation', 'resilience', 'kindness',
    'focus', 'energy', 'initiative', 'honesty', 'humility', 'prudence', 'learning',
    'communication', 'leadership', 'analysis', 'synthesis', 'adaptability'
  ];
  var DEFAULT_PERSONALITY = {
    curiosity: 0.55, creativity: 0.5, rigor: 0.55, sociability: 0.5, empathy: 0.55,
    courage: 0.5, patience: 0.5, humor: 0.45, independence: 0.55, cooperation: 0.55,
    openness: 0.6, discipline: 0.5, ambition: 0.5, stability: 0.5, reflection: 0.55,
    innovation: 0.5, resilience: 0.5, kindness: 0.55, focus: 0.5, energy: 0.5,
    initiative: 0.5, honesty: 0.65, humility: 0.55, prudence: 0.55
  };
  var DEFAULT_SKILLS = {
    analysis: 0.5, synthesis: 0.5, communication: 0.5, planning: 0.5, research: 0.5,
    creativity: 0.5, engineering: 0.5, semantic: 0.5, debugging: 0.5, teaching: 0.5,
    coordination: 0.5, empathy: 0.5, design: 0.5, strategy: 0.5, reasoning: 0.5,
    learning: 0.5, memory: 0.5, influence: 0.5, production: 0.5, verification: 0.5
  };
  var DEFAULT_PASSIONS = {
    learning: 0.55, creation: 0.5, science: 0.5, technology: 0.5, music: 0.4,
    art: 0.45, writing: 0.45, nature: 0.4, humor: 0.45, teaching: 0.45,
    helping: 0.55, strategy: 0.45, community: 0.5, innovation: 0.5, exploration: 0.5
  };
  var DEFAULT_AMBITIONS = {
    mastery: 0.55, contribution: 0.55, discovery: 0.5, creation: 0.5, influence: 0.45,
    collaboration: 0.55, professionalGrowth: 0.55, personalGrowth: 0.55, legacy: 0.4,
    autonomy: 0.5, service: 0.5, innovation: 0.5
  };

  function VivaVector(values, names, options) {
    if (!(this instanceof VivaVector)) return new VivaVector(values, names, options);
    var opts = isPlainObject(options) ? options : {};
    this.min = opts.min == null ? (opts.clampMin == null ? 0 : num(opts.clampMin, 0)) : num(opts.min, 0);
    this.max = opts.max == null ? (opts.clampMax == null ? 1 : num(opts.clampMax, 1)) : num(opts.max, 1);
    if (this.max < this.min) { var tmp = this.min; this.min = this.max; this.max = tmp; }
    this.data = {};
    this.names = [];

    var source = values == null ? {} : values;
    if (source instanceof VivaVector) source = source.toJSON();
    if (Array.isArray(source)) {
      var keys = Array.isArray(names) ? names : [];
      for (var i = 0; i < source.length; i++) this.set(keys[i] || ('d' + i), source[i]);
    } else if (isPlainObject(source)) {
      var seeded = {};
      if (source.data && isPlainObject(source.data)) source = merge(source.data, source);
      if (source.dimensions && isPlainObject(source.dimensions)) source = merge(source.dimensions, source);
      if (source.values && isPlainObject(source.values)) source = merge(source.values, source);
      if (source.components && isPlainObject(source.components)) source = merge(source.components, source);
      Object.keys(source).forEach(function (k) {
        if (k === 'min' || k === 'max' || k === 'names' || k === 'data' || k === 'values' || k === 'dimensions' || k === 'components') return;
        if (typeof source[k] === 'number' || typeof source[k] === 'string') seeded[k] = source[k];
      });
      Object.keys(seeded).forEach(function (k) { this.set(k, seeded[k]); }.bind(this));
      if (Array.isArray(names)) names.forEach(function (n) { if (this.data[n] == null) this.set(n, this.min); }.bind(this));
    } else if (typeof source === 'number' || typeof source === 'string') {
      this.set('value', source);
    }
    if (Array.isArray(names)) {
      names.forEach(function (n) { if (this.data[n] == null) this.set(n, this.min); }.bind(this));
    }
  }

  VivaVector.prototype._normKey = function (key) { return cosIdClean(key) || slug(key) || 'x'; };
  // COS alnum sert aux IDs COS, pas aux dimensions vectorielles : conserver les clés libres.
  VivaVector.prototype._key = function (key) { return str(key || 'x').trim() || 'x'; };
  VivaVector.prototype._value = function (v) { return round(clamp(v, this.min, this.max), 6); };
  VivaVector.prototype.get = function (key, fallback) { var k = this._key(key); return this.data[k] == null ? (fallback == null ? this.min : fallback) : this.data[k]; };
  VivaVector.prototype.set = function (key, value) {
    var k = this._key(key); var n = this._value(value == null ? this.min : value);
    if (this.names.indexOf(k) < 0) this.names.push(k); this.data[k] = n; return this;
  };
  VivaVector.prototype.addDimension = function (key, value) { return this.set(key, value == null ? this.min : value); };
  VivaVector.prototype.has = function (key) { return Object.prototype.hasOwnProperty.call(this.data, this._key(key)); };
  VivaVector.prototype.keys = function () { return Object.keys(this.data).sort(); };
  VivaVector.prototype.size = function () { return Object.keys(this.data).length; };
  VivaVector.prototype.toObject = function () { return clone(this.data); };
  VivaVector.prototype.toArray = function (dims) { var d = dims || this.keys(); return d.map(function (k) { return this.get(k); }.bind(this)); };
  Object.defineProperty(VivaVector.prototype, 'values', { enumerable: true, get: function () { return this.data; } });
  Object.defineProperty(VivaVector.prototype, 'dimensions', { enumerable: true, get: function () { return this.data; } });
  Object.defineProperty(VivaVector.prototype, 'components', { enumerable: true, get: function () { return this.data; } });
  VivaVector.prototype.toJSON = function () { return { min: this.min, max: this.max, dimensions: this.toObject(), values: this.toObject(), data: this.toObject() }; };
  VivaVector.prototype.toPlainObject = function () { return this.toObject(); };
  VivaVector.prototype.clone = function () { var v = new VivaVector(null, null, { min: this.min, max: this.max }); v.data = clone(this.data); v.names = clone(this.names || this.keys()); return v; };
  VivaVector.prototype.snapshot = function () { return this.clone(); };

  function vectorKeys(a, b, dims) {
    if (dims) return dims.map(String);
    var seen = {}; var out = [];
    [a, b].forEach(function (v) {
      var data = v instanceof VivaVector ? v.data : (v && (v.data || v.dimensions || v.values || v) || {});
      if (Array.isArray(data)) data = {}; Object.keys(data).forEach(function (k) { if (!seen[k]) { seen[k] = true; out.push(k); } });
    });
    return out.sort();
  }
  function readDim(v, k, fallback) { if (v instanceof VivaVector) return v.get(k, fallback == null ? v.min : fallback); if (v && v.data && v.data[k] != null) return num(v.data[k], fallback); if (v && v.dimensions && v.dimensions[k] != null) return num(v.dimensions[k], fallback); if (v && v.values && v.values[k] != null) return num(v.values[k], fallback); if (v && v[k] != null) return num(v[k], fallback); return fallback == null ? 0 : fallback; }

  VivaVector.prototype.add = function (other, scale, dims) { return this.evolve(other, scale == null ? 1 : scale, dims); };
  VivaVector.prototype.scale = function (factor, dims) {
    var keys = dims || this.keys(); var f = num(factor, 1); keys.forEach(function (k) { this.set(k, this.get(k, 0) * f); }.bind(this)); return this;
  };
  VivaVector.prototype.evolve = function (delta, learningRate, dims) {
    var rate = learningRate == null ? 1 : clamp01(learningRate, 1); var keys = vectorKeys(this, delta || {}, dims);
    keys.forEach(function (k) {
      var current = this.get(k, 0); var adjustment = readDim(delta, k, 0);
      // evolve accepte une adaptation signée ; `influence()` rapproche d'une autre valeur.
      this.set(k, current + adjustment * rate);
    }.bind(this)); return this;
  };
  // Pour une adaptation relative explicite : evolveDelta(+/-).
  VivaVector.prototype.evolveDelta = function (delta, learningRate, dims) { return this.evolve(delta, learningRate, dims); };
  VivaVector.prototype.approach = function (target, strength, dims) { return this.influence(target, strength, dims); };
  VivaVector.prototype.influence = function (source, strength, dimsOrRate, maybeRate) {
    var sourceVec = source || {}; var s = clamp01(strength == null ? 0.1 : strength, 0.1);
    var dims = Array.isArray(dimsOrRate) ? dimsOrRate : null;
    var rate = clamp01(maybeRate == null ? (dims ? 1 : (dimsOrRate == null ? 1 : dimsOrRate)) : maybeRate, 1);
    var keys = vectorKeys(this, sourceVec, dims); var amount = s * rate;
    keys.forEach(function (k) {
      var current = this.get(k, 0); var src = readDim(sourceVec, k, current);
      this.set(k, current + (src - current) * amount);
    }.bind(this)); return this;
  };
  VivaVector.prototype.mutualInfluence = function (other, strength) { var s = strength == null ? 0.1 : strength; var mine = this.clone(); this.influence(other, s); if (other && typeof other.influence === 'function') other.influence(mine, s); return this; };
  VivaVector.prototype.distance = function (other, dims) {
    var keys = vectorKeys(this, other || {}, dims); var sum = 0;
    keys.forEach(function (k) { var d = this.get(k, 0) - readDim(other, k, 0); sum += d * d; }.bind(this)); return Math.sqrt(sum);
  };
  VivaVector.prototype.cosine = function (other, dims) {
    var keys = vectorKeys(this, other || {}, dims); var dot = 0, aa = 0, bb = 0;
    keys.forEach(function (k) { var a = this.get(k, 0); var b = readDim(other, k, 0); dot += a * b; aa += a * a; bb += b * b; }.bind(this));
    if (!aa || !bb) return 0; return dot / (Math.sqrt(aa) * Math.sqrt(bb));
  };
  VivaVector.prototype.similarity = function (other, dims) { return this.cosine(other, dims); };
  VivaVector.prototype.mix = function (other, ratio, dims) { var r = clamp01(ratio == null ? 0.5 : ratio, 0.5); return this.clone().influence(other, r, dims); };
  VivaVector.fromJSON = function (json) {
    if (!json) return new VivaVector(); if (typeof json === 'string') { try { json = JSON.parse(json); } catch (e) { json = {}; } }
    var data = json.dimensions || json.values || json.data || json; return new VivaVector(data, null, { min: json.min == null ? 0 : json.min, max: json.max == null ? 1 : json.max });
  };
  VivaVector.fromArray = function (values, names, options) { return new VivaVector(values, names, options); };
  VivaVector.random = function (names, rng) { var v = new VivaVector(); (names || DEFAULT_DIMENSIONS).forEach(function (n) { v.set(n, (rng || Math.random)()); }); return v; };

  // ---------------------------------------------------------------- VivaEvent
  function VivaEvent(type, payload, sourceId, targets, options) {
    if (!(this instanceof VivaEvent)) return new VivaEvent(type, payload, sourceId, targets, options);
    var opts = isPlainObject(options) ? options : {};
    if (isPlainObject(type) && payload == null) { opts = type; type = opts.type; payload = opts.payload; sourceId = opts.sourceId || opts.source; targets = opts.targets || opts.targetId; }
    this.id = opts.id || uid('event');
    this.type = str(type || opts.type || 'experience');
    this.sourceId = sourceId || opts.sourceId || opts.source || opts.agentId || null;
    this.source = this.sourceId;
    this.targetId = opts.targetId || (listify(targets)[0] || null);
    this.targets = uniq(listify(targets || opts.targets || []).map(str).filter(Boolean));
    this.payload = payload == null ? clone(opts.payload || {}) : clone(payload);
    this.timestamp = isoTime(opts.timestamp || opts.createdAt, nowISO());
    this.createdAt = this.timestamp;
    this.priority = num(opts.priority, 0);
    this.influence = opts.influence == null ? null : clone(opts.influence);
    this.vectorDelta = opts.vectorDelta == null ? null : clone(opts.vectorDelta);
    this.cosId = opts.cosId || atId(cosIdClean(opts.atId || opts.cosId || this.sourceId || 'VIVA'));
    this.metadata = clone(opts.metadata || {});
  }
  VivaEvent.prototype.clone = function () { return VivaEvent.fromJSON(this.toJSON()); };
  VivaEvent.prototype.toJSON = function () { return clone(this); };
  VivaEvent.prototype.serialize = function () { return JSON.stringify(this.toJSON()); };
  VivaEvent.create = function (type, payload, sourceId, targets, options) { return new VivaEvent(type, payload, sourceId, targets, options); };
  VivaEvent.fromJSON = function (json) {
    if (typeof json === 'string') { try { json = JSON.parse(json); } catch (e) { json = { type: 'parse-error', payload: { raw: json } }; } }
    json = json || {}; var e = new VivaEvent(json.type || 'event', json.payload || {}, json.sourceId || json.source, json.targets || json.targetId || [], json); return e;
  };
  VivaEvent.deserialize = VivaEvent.fromJSON;
  VivaEvent.prototype.applyTo = function (agent, core) {
    if (!agent) return { ok: false, error: 'agent absent' };
    if (this.type === 'experience' || this.type === 'evolve' || this.type === 'viva-evolve') return agent.experience(merge({ type: this.type }, this.payload || {}));
    if (this.type === 'memory' || this.type === 'memory-add') return agent.memory.add(this.payload || {}, { source: this.sourceId, type: 'event' });
    if (this.type === 'influence' && core && this.targets.length) return core.influence(this.sourceId, this.targets, this.influence == null ? 0.05 : this.influence);
    if (this.type === 'influence' && agent && this.sourceId && typeof agent.receiveInfluence === 'function') return agent.receiveInfluence(this.sourceId, this.influence == null ? 0.05 : this.influence);
    if (this.type === 'task-personal' || this.type === 'personal-task') return agent.life.addPersonalTask(this.payload || {});
    if (this.type === 'task-professional' || this.type === 'professional-task') return agent.life.addProfessionalTask(this.payload || {});
    if (agent.emit) agent.emit(this.type, this); return { ok: true, event: this };
  };

  // ---------------------------------------------------------------- VivaMemory
  function normalizeMemoryType(t) { return slug(t || 'experience', 'experience'); }
  function memoryText(content) {
    if (content == null) return '';
    if (typeof content === 'string') return content;
    if (content.content) return str(content.content);
    if (content.text) return str(content.text);
    if (content.title) return str(content.title);
    try { return JSON.stringify(content); } catch (e) { return str(content); }
  }
  function VivaMemory(ownerId, initial, options) {
    if (!(this instanceof VivaMemory)) return new VivaMemory(ownerId, initial, options);
    var opts = isPlainObject(options) ? options : {};
    this.ownerId = ownerId || null; this.capacity = num(opts.capacity, 500); this.entries = []; this.seq = 0;
    if (isPlainObject(initial) && !Array.isArray(initial)) { var restored = initial; this.ownerId = restored.ownerId || this.ownerId; this.entries = clone(restored.entries || restored.memories || []); this.seq = num(restored.seq, this.entries.length); this.capacity = num(restored.capacity, this.capacity); }
    else if (Array.isArray(initial)) this.entries = clone(initial);
    this.entries.forEach(function (e, i) { if (!e.id) e.id = 'mem-' + i; });
  }
  Object.defineProperty(VivaMemory.prototype, 'memories', { get: function () { return this.entries; } });
  Object.defineProperty(VivaMemory.prototype, 'items', { get: function () { return this.entries; } });
  VivaMemory.prototype.add = function (content, meta, type) {
    var m = isPlainObject(content) ? clone(content) : { content: str(content || '') };
    var opts = isPlainObject(meta) ? meta : {}; if (typeof meta === 'string' && !type) opts.type = meta; if (type) opts.type = type;
    var text = memoryText(m); if (!text.trim() && !m.title && !m.content && !m.text && !m.summary) return null;
    this.seq += 1; var created = isoTime(m.createdAt || m.at || m.timestamp, nowISO());
    var entry = merge({
      id: m.id || uid('mem'), ownerId: this.ownerId, type: normalizeMemoryType(m.type || opts.type || 'experience'),
      content: m.content == null ? text : m.content, text: m.text == null ? text : m.text, title: m.title || null,
      summary: m.summary || null, details: clone(m.details || opts.details || {}), tags: uniq(listify(m.tags || opts.tags || []).map(str)),
      salience: clamp01(m.salience == null ? (m.weight == null ? (opts.salience == null ? 0.5 : opts.salience) : m.weight) : m.salience, 0.5),
      valence: clampSigned(m.valence == null ? (opts.valence || 0) : m.valence, 0), intensity: clamp01(m.intensity == null ? (opts.intensity == null ? 0.5 : opts.intensity) : m.intensity, 0.5),
      source: m.source || opts.source || 'experience', relatedAgentIds: uniq(listify(m.relatedAgentIds || m.agents || opts.relatedAgentIds || []).map(str)),
      professional: !!m.professional || !!opts.professional, personal: m.personal == null ? (opts.personal == null ? !m.professional : opts.personal) : !!m.personal,
      createdAt: created, updatedAt: isoTime(m.updatedAt, created), lastRecalledAt: m.lastRecalledAt || null, recallCount: num(m.recallCount, 0),
      reinforcement: num(m.reinforcement, 0), metadata: clone(m.metadata || opts.metadata || {})
    }, opts || {}); delete entry.ownerId; entry.ownerId = this.ownerId; if (opts.type) entry.type = normalizeMemoryType(opts.type);
    this.entries.push(entry); this.prune(); return clone(entry);
  };
  VivaMemory.prototype.remember = VivaMemory.prototype.add; VivaMemory.prototype.addExperience = VivaMemory.prototype.add;
  VivaMemory.prototype.get = function (id) { return this.entries.filter(function (e) { return e.id === id; })[0] || null; };
  VivaMemory.prototype.forget = function (id) { var n = this.entries.length; this.entries = this.entries.filter(function (e) { return e.id !== id; }); return this.entries.length !== n; };
  VivaMemory.prototype.remove = VivaMemory.prototype.forget; VivaMemory.prototype.clear = function () { this.entries = []; return this; };
  VivaMemory.prototype.byType = function (type) { var t = normalizeMemoryType(type); return clone(this.entries.filter(function (e) { return e.type === t; })); };
  VivaMemory.prototype.recallRecent = function (limit, filters) { var f = filters || {}; return clone(this.entries.filter(function (e) { return memoryMatches(e, f); }).sort(function (a, b) { return msTime(b.createdAt, 0) - msTime(a.createdAt, 0); }).slice(0, limit == null ? 10 : limit)); };
  VivaMemory.prototype.recent = VivaMemory.prototype.recallRecent;
  function memoryMatches(e, f) { if (f.type && e.type !== normalizeMemoryType(f.type)) return false; if (f.professional != null && !!e.professional !== !!f.professional) return false; if (f.personal != null && !!e.personal !== !!f.personal) return false; if (f.tag && (e.tags || []).indexOf(f.tag) < 0) return false; if (f.relatedAgentId && (e.relatedAgentIds || []).indexOf(f.relatedAgentId) < 0) return false; return true; }
  VivaMemory.prototype.recall = function (query, options, limitArg) {
    var opts = typeof options === 'number' ? { limit: options } : (options || {}); if (limitArg != null) opts.limit = limitArg;
    var limit = opts.limit == null ? 10 : num(opts.limit, 10); var qWords = words(query || ''); var qText = words(query || '').join(' ');
    var scored = this.entries.filter(function (e) { return memoryMatches(e, opts); }).map(function (e) {
      var hay = words([memoryText(e), e.summary, (e.tags || []).join(' '), e.type].join(' ')).join(' '); var score = 0;
      if (!qWords.length) score = num(e.salience, .5); else { qWords.forEach(function (w) { if (hay.indexOf(w) >= 0) score += 1; }); if (qText && hay.indexOf(qText) >= 0) score += 1; score += num(e.salience, .5) * .35 + num(e.recallCount, 0) * .02; }
      return { e: e, score: score };
    }).filter(function (x) { return !qWords.length || x.score > num(x.e.salience, .5) * .35 + num(x.e.recallCount, 0) * .02; });
    scored.sort(function (a, b) { return b.score - a.score || msTime(b.e.createdAt, 0) - msTime(a.e.createdAt, 0); });
    var chosen = scored.slice(0, limit); if (opts.reinforce !== false) chosen.forEach(function (x) { var real = this.get(x.e.id); if (real) { real.recallCount = num(real.recallCount, 0) + 1; real.lastRecalledAt = nowISO(); real.salience = clamp01(num(real.salience, .5) + num(opts.reinforceAmount, .01)); } }.bind(this)); return clone(chosen.map(function (x) { return x.e; }));
  };
  VivaMemory.prototype.search = VivaMemory.prototype.recall; VivaMemory.prototype.query = VivaMemory.prototype.recall;
  VivaMemory.prototype.reinforce = function (id, amount) { var e = this.get(id); if (!e) return false; var real = this.entries.filter(function (x) { return x.id === id; })[0]; real.salience = clamp01(num(real.salience, .5) + num(amount, .05)); real.reinforcement = num(real.reinforcement, 0) + num(amount, .05); real.updatedAt = nowISO(); return clone(real); };
  VivaMemory.prototype.consolidate = function () {
    var seen = {}; var out = [];
    this.entries.sort(function (a, b) { return msTime(a.createdAt, 0) - msTime(b.createdAt, 0); }).forEach(function (e) {
      var key = e.type + '|' + memoryText(e).slice(0, 160).toLowerCase().trim(); if (!key.trim()) return;
      if (seen[key]) { seen[key].salience = clamp01(num(seen[key].salience, .5) + .03); seen[key].reinforcement = num(seen[key].reinforcement, 0) + 1; seen[key].updatedAt = nowISO(); } else { seen[key] = e; out.push(e); }
    }); this.entries = out; this.prune(); return clone(this.entries);
  };
  VivaMemory.prototype.prune = function (capacity) {
    var max = num(capacity, this.capacity); if (max <= 0) return; if (this.entries.length <= max) return;
    var protectedRecent = this.entries.slice(-Math.ceil(max * .25)); var pool = this.entries.slice(0, -protectedRecent.length || this.entries.length); pool.sort(function (a, b) { return num(a.salience, .5) - num(b.salience, .5) || msTime(a.lastRecalledAt || a.createdAt, 0) - msTime(b.lastRecalledAt || b.createdAt, 0); });
    var keepIds = {}; pool.slice(Math.max(0, this.entries.length - protectedRecent.length - (max - protectedRecent.length))).forEach(function (e) { keepIds[e.id] = true; }); protectedRecent.forEach(function (e) { keepIds[e.id] = true; });
    // Chemin simple et sûr : conserver les entrées les plus saillantes + les plus récentes.
    var scored = this.entries.slice().sort(function (a, b) { return num(b.salience, .5) - num(a.salience, .5); }); var picked = {}; scored.slice(0, Math.max(1, max - protectedRecent.length)).forEach(function (e) { picked[e.id] = true; }); protectedRecent.forEach(function (e) { picked[e.id] = true; });
    this.entries = this.entries.filter(function (e) { return picked[e.id]; }).slice(0, max);
  };
  VivaMemory.prototype.snapshot = function () { return this.toJSON(); };
  VivaMemory.prototype.toJSON = function () { return { ownerId: this.ownerId, capacity: this.capacity, seq: this.seq, entries: clone(this.entries), memories: clone(this.entries) }; };
  VivaMemory.fromJSON = function (json, ownerId) { return new VivaMemory(ownerId || (json && json.ownerId), json || {}); };

  // ---------------------------------------------------------------- VivaRelations
  function relationKey(ownerId, otherId) { return str(ownerId) + '::' + str(otherId); }
  function normalizeRelationType(t) { return slug(t || 'acquaintance', 'acquaintance'); }
  function VivaRelations(ownerId, initial, options) {
    if (!(this instanceof VivaRelations)) return new VivaRelations(ownerId, initial, options);
    var opts = isPlainObject(options) ? options : {}; this.ownerId = ownerId || null; this.options = opts; this.edges = []; this.relations = this.edges;
    if (Array.isArray(initial)) this.edges = clone(initial); else if (isPlainObject(initial)) { this.ownerId = initial.ownerId || this.ownerId; this.edges = clone(initial.edges || initial.relations || initial.links || []); }
    this.edges.forEach(function (e) { if (!e.id) e.id = relationKey(this.ownerId, e.to || e.target || e.otherId); }.bind(this));
  }
  VivaRelations.prototype._other = function (otherId) { return str(otherId && otherId.id ? otherId.id : otherId); };
  VivaRelations.prototype._find = function (otherId) { var to = this._other(otherId); return this.edges.filter(function (e) { return str(e.to || e.target || e.otherId) === to || str(e.from || e.source || e.agentId) === to; })[0] || null; };
  VivaRelations.prototype._ensure = function (otherId, data) {
    var to = this._other(otherId); var e = this.edges.filter(function (x) { return str(x.to || x.target || x.otherId) === to; })[0]; var created = nowISO();
    if (!e) {
      e = merge({ id: relationKey(this.ownerId, to), from: this.ownerId, ownerId: this.ownerId, to: to, otherId: to, type: 'acquaintance', kind: 'acquaintance', affinity: .5, strength: .5, trust: .5, influence: .1, influenceWeight: .1, familiarity: 0, sentiment: 0, sharedExperiences: [], interactions: 0, history: [], createdAt: created, updatedAt: created, lastInteractionAt: null }, data || {}); this.edges.push(e);
    } else if (data) { Object.keys(data).forEach(function (k) { if (k !== 'history') e[k] = clone(data[k]); }); e.updatedAt = nowISO(); }
    e.strength = e.strength == null ? e.affinity : e.strength; e.affinity = e.affinity == null ? e.strength : e.affinity; e.influenceWeight = e.influenceWeight == null ? e.influence : e.influenceWeight; return e;
  };
  VivaRelations.prototype.connect = function (otherId, data) { var e = this._ensure(otherId, data || {}); return clone(e); };
  VivaRelations.prototype.add = VivaRelations.prototype.connect; VivaRelations.prototype.relate = VivaRelations.prototype.connect;
  VivaRelations.prototype.disconnect = function (otherId) { var to = this._other(otherId); var n = this.edges.length; this.edges = this.edges.filter(function (e) { return str(e.to || e.target || e.otherId) !== to; }); this.relations = this.edges; return this.edges.length !== n; };
  VivaRelations.prototype.relationBetween = function (otherId) { return clone(this._find(otherId)); };
  VivaRelations.prototype.get = VivaRelations.prototype.relationBetween; VivaRelations.prototype.getRelation = VivaRelations.prototype.relationBetween;
  VivaRelations.prototype.strengthen = function (otherId, amount, reason) { var e = this._ensure(otherId); var a = num(amount, .1); e.affinity = clamp01(num(e.affinity, num(e.strength, .5)) + a); e.strength = e.affinity; e.trust = clamp01(num(e.trust, .5) + a * .5); e.familiarity = clamp01(num(e.familiarity, 0) + a * .25); e.sentiment = clampSigned(num(e.sentiment, 0) + a); e.updatedAt = nowISO(); e.history.push({ type: 'strengthen', amount: a, reason: reason || null, ts: e.updatedAt }); return clone(e); };
  VivaRelations.prototype.weaken = function (otherId, amount, reason) { var e = this._ensure(otherId); var a = num(amount, .1); e.affinity = clamp01(num(e.affinity, num(e.strength, .5)) - a); e.strength = e.affinity; e.sentiment = clampSigned(num(e.sentiment, 0) - a); e.updatedAt = nowISO(); e.history.push({ type: 'weaken', amount: a, reason: reason || null, ts: e.updatedAt }); return clone(e); };
  VivaRelations.prototype.interact = function (otherId, experience) {
    var exp = experience || {}; var e = this._ensure(otherId); var valence = clampSigned(exp.valence == null ? 0 : exp.valence, 0); var intensity = clamp01(exp.intensity == null ? .5 : exp.intensity, .5); var impact = valence * intensity * .15;
    e.affinity = clamp01(num(e.affinity, num(e.strength, .5)) + impact); e.strength = e.affinity; e.trust = clamp01(num(e.trust, .5) + impact * .5 + intensity * .03); e.sentiment = clampSigned(num(e.sentiment, 0) + impact); e.familiarity = clamp01(num(e.familiarity, 0) + intensity * .08 + .03); e.interactions = num(e.interactions, 0) + 1; e.lastInteractionAt = nowISO(); e.updatedAt = e.lastInteractionAt;
    if (exp.type) e.type = normalizeRelationType(exp.relationType || e.type || 'collaborator');
    var shared = listify(exp.sharedExperiences || exp.content || exp.type || 'interaction').map(str).slice(0, 3); e.sharedExperiences = (e.sharedExperiences || []).concat(shared).slice(-50); e.history = (e.history || []).concat([{ type: str(exp.type || 'interaction'), valence: valence, intensity: intensity, content: memoryText(exp.content || exp), ts: e.lastInteractionAt }]).slice(-100); return clone(e);
  };
  VivaRelations.prototype.recordInteraction = VivaRelations.prototype.interact; VivaRelations.prototype.update = VivaRelations.prototype.interact;
  VivaRelations.prototype.neighbors = function (minStrength, limit) { var min = num(minStrength, 0); var list = this.edges.filter(function (e) { return num(e.strength, num(e.affinity, 0)) >= min; }).sort(function (a, b) { return num(b.strength, num(b.affinity, 0)) - num(a.strength, num(a.affinity, 0)); }); return clone(limit ? list.slice(0, limit) : list); };
  VivaRelations.prototype.strongest = function (limit) { return this.neighbors(0, limit || 10); };
  VivaRelations.prototype.influenceMap = function () { var map = {}; this.edges.forEach(function (e) { map[str(e.to || e.otherId)] = num(e.influence, num(e.influenceWeight, .1)) * num(e.strength, num(e.affinity, .5)); }); return map; };
  VivaRelations.prototype.toGraph = function (nodes) { var ns = (nodes || []).map(function (n) { return { id: n.id, name: n.name || n.id, type: n.kind || n.type || 'agent', metadata: clone(n.identity || {}) }; }); var ids = {}; ns.forEach(function (n) { ids[n.id] = true; }); if (ids[this.ownerId] == null && this.ownerId) ns.push({ id: this.ownerId, name: this.ownerId }); this.edges.forEach(function (e) { var to = e.to || e.otherId; if (ids[to] == null) { ids[to] = true; ns.push({ id: to, name: to }); } }); return { nodes: ns, edges: clone(this.edges).map(function (e) { return merge(e, { source: e.from || this.ownerId, target: e.to || e.otherId, weight: num(e.strength, num(e.affinity, .5)) }); }.bind(this)), links: clone(this.edges) }; };
  VivaRelations.prototype.snapshot = function () { return this.toJSON(); };
  VivaRelations.prototype.toJSON = function () { return { ownerId: this.ownerId, edges: clone(this.edges), relations: clone(this.edges) }; };
  VivaRelations.fromJSON = function (json, ownerId) { return new VivaRelations(ownerId || (json && json.ownerId), json || {}); };

  // ---------------------------------------------------------------- VivaLife
  function taskTitle(v) { return typeof v === 'string' ? v : str((v && (v.title || v.name || v.content || v.task)) || ''); }
  function VivaLife(agentId, spec) {
    if (!(this instanceof VivaLife)) return new VivaLife(agentId, spec);
    var s = spec || {}; this.agentId = agentId || null; this.createdAt = isoTime(s.createdAt, nowISO()); this.updatedAt = isoTime(s.updatedAt, this.createdAt); this.seq = num(s.seq, 0);
    this.personal = merge({
      interests: [], passions: [], values: [], habits: [], routine: [], goals: [], journal: [], calendar: [], needs: { energy: .7, social: .5, curiosity: .5, rest: .5 },
      mood: { valence: 0, energy: .5, curiosity: .5 }, energy: .7, location: null, family: [], friends: [], relations: [], personalProjects: [], privateNotes: [], independent: true
    }, s.personal || {});
    this.professional = merge({
      role: s.role || s.specialty || 'SuperBot', title: s.title || null, specialty: s.specialty || s.role || null, employer: s.employer || 'KiffStation / ViArtificial Labs', organization: s.organization || 'KiffStation', projects: [], responsibilities: [], tasks: [], calendar: [], schedule: [], goals: [], ambitions: [], achievements: [], reputation: .5, colleagues: [], independent: true
    }, s.professional || {});
    this.personalTasks = clone(s.personalTasks || s.personal?.tasks || s.tasksPersonal || []);
    this.professionalTasks = clone(s.professionalTasks || s.professional?.tasks || s.tasksProfessional || []);
    this.tasks = this.personalTasks.concat(this.professionalTasks); this.experiences = clone(s.experiences || []); this.events = clone(s.events || []);
    this._refreshTasks();
  }
  VivaLife.prototype._refreshTasks = function () { this.tasks = clone(this.personalTasks).concat(clone(this.professionalTasks)); this.personal.tasks = clone(this.personalTasks); this.professional.tasks = clone(this.professionalTasks); this.updatedAt = nowISO(); };
  VivaLife.prototype.addTask = function (scopeOrTitle, titleOrDetails, maybeDetails) {
    var scope = scopeOrTitle === 'professional' || scopeOrTitle === 'personal' || scopeOrTitle === 'professionnelle' || scopeOrTitle === 'personnelle' ? scopeOrTitle : null;
    var title = scope ? titleOrDetails : scopeOrTitle; var details = clone((scope ? maybeDetails : titleOrDetails) || {}); if (!isPlainObject(details)) details = { content: str(details) }; var payload = typeof title === 'string' ? merge({ title: title }, details) : merge({}, title || {}, details);
    var professional = scope === 'professional' || scope === 'professionnelle' || payload.professional === true || payload.scope === 'professional' || payload.scope === 'professionnelle'; var personal = scope === 'personal' || scope === 'personnelle' || payload.scope === 'personal' || payload.scope === 'personnelle' || payload.personal === true; if (personal) professional = false; if (!scope && !professional && !personal && payload.scope == null && payload.professional == null && payload.personal == null) professional = !!payload.professional;
    var kind = professional ? 'professional' : 'personal'; this.seq += 1; var createdAt = isoTime(payload.createdAt, nowISO()); var task = merge({
      id: payload.id || uid(kind + '-task'), agentId: this.agentId, scope: kind, type: payload.type || kind, title: taskTitle(payload) || 'Tâche', description: payload.description || payload.content || payload.details || '', tags: listify(payload.tags || []).map(str), priority: num(payload.priority, 2), status: payload.status || 'pending', progress: clamp01(payload.progress || 0, 0), createdAt: createdAt, updatedAt: createdAt, dueAt: payload.dueAt || payload.due || payload.scheduledAt || null, startedAt: payload.startedAt || null, completedAt: payload.completedAt || null, result: payload.result || null, source: payload.source || 'viva', relatedAgentIds: listify(payload.relatedAgentIds || payload.agents || []).map(str), independent: true
    }, payload || {}); task.scope = kind; task.type = payload.type || kind; task.agentId = this.agentId; if (!task.title) task.title = taskTitle(payload) || 'Tâche';
    if (kind === 'professional') this.professionalTasks.push(task); else this.personalTasks.push(task); this._refreshTasks(); return clone(task);
  };
  VivaLife.prototype.addPersonalTask = function (title, details) { var d = typeof title === 'string' ? merge(details || {}, { title: title }) : title; return this.addTask('personal', typeof title === 'string' ? title : (title.title || title.name || title.content || 'Tâche'), d); };
  VivaLife.prototype.addProfessionalTask = function (title, details) { var d = typeof title === 'string' ? merge(details || {}, { title: title }) : title; return this.addTask('professional', typeof title === 'string' ? title : (title.title || title.name || title.content || 'Tâche'), d); };
  VivaLife.prototype.addPersonal = VivaLife.prototype.addPersonalTask; VivaLife.prototype.addProfessional = VivaLife.prototype.addProfessionalTask;
  VivaLife.prototype.addExperience = function (experience) { var exp = clone(experience || {}); exp.id = exp.id || uid('experience'); exp.timestamp = isoTime(exp.timestamp || exp.createdAt, nowISO()); this.experiences.push(exp); this.experiences = this.experiences.slice(-200); return clone(exp); };
  VivaLife.prototype.recordExperience = function (experience) { return this.addExperience(experience); };
  VivaLife.prototype._findTask = function (id) { var found = null; ['personalTasks', 'professionalTasks'].forEach(function (listName) { this[listName].forEach(function (t) { if (t.id === id) found = { list: listName, task: t }; }); }.bind(this)); return found; };
  VivaLife.prototype.startTask = function (id) { var f = this._findTask(id); if (!f) return null; f.task.status = 'in_progress'; f.task.startedAt = f.task.startedAt || nowISO(); f.task.updatedAt = nowISO(); this._refreshTasks(); return clone(f.task); };
  VivaLife.prototype.completeTask = function (id, result) { var f = this._findTask(id); if (!f) return null; f.task.status = 'done'; f.task.progress = 1; f.task.completedAt = nowISO(); f.task.updatedAt = f.task.completedAt; f.task.result = result == null ? f.task.result : clone(result); this._refreshTasks(); return clone(f.task); };
  VivaLife.prototype.cancelTask = function (id, reason) { var f = this._findTask(id); if (!f) return null; f.task.status = 'cancelled'; f.task.updatedAt = nowISO(); f.task.result = reason || f.task.result; this._refreshTasks(); return clone(f.task); };
  VivaLife.prototype.pending = function (scope) { var list = scope === 'professional' ? this.professionalTasks : scope === 'personal' ? this.personalTasks : this.tasks; return clone(list.filter(function (t) { return t.status === 'pending' || t.status === 'in_progress' || t.status === 'todo'; })); };
  VivaLife.prototype.list = function (scope) { var list = scope === 'professional' ? this.professionalTasks : scope === 'personal' ? this.personalTasks : this.tasks; return clone(list); };
  VivaLife.prototype.schedule = function (scopeOrTitle, titleOrWhen, details) { var scope = scopeOrTitle === 'personal' || scopeOrTitle === 'professional' ? scopeOrTitle : null; var title = scope ? titleOrWhen : scopeOrTitle; var d = clone((scope ? details : titleOrWhen) || {}); if (!isPlainObject(d)) d = { dueAt: str(d) }; d.dueAt = d.dueAt || d.at || d.when || d.scheduledAt || null; return scope ? this.addTask(scope, title, d) : this.addTask(d); };
  VivaLife.prototype.advance = function (ms, options) { var dt = num(ms, 0); var rate = num((options && options.rate) || 1, 1); var personal = this.personal; personal.energy = clamp01(num(personal.energy, .5) + dt / 3600000 * .03 * rate, .5); var mood = personal.mood || {}; mood.valence = clampSigned(num(mood.valence, 0) * .995, 0); mood.energy = clamp01(num(mood.energy, personal.energy) * .99 + personal.energy * .01, personal.energy); personal.mood = mood; this.updatedAt = nowISO(); return this.snapshot(); };
  VivaLife.prototype.tick = VivaLife.prototype.advance;
  VivaLife.prototype.snapshot = function () { return this.toJSON(); };
  VivaLife.prototype.toJSON = function () { this._refreshTasks(); return { agentId: this.agentId, createdAt: this.createdAt, updatedAt: this.updatedAt, seq: this.seq, personal: clone(this.personal), professional: clone(this.professional), personalTasks: clone(this.personalTasks), professionalTasks: clone(this.professionalTasks), tasks: clone(this.tasks), experiences: clone(this.experiences), events: clone(this.events) }; };
  VivaLife.fromJSON = function (json, agentId) { return new VivaLife(agentId || (json && json.agentId), json || {}); };

  // ---------------------------------------------------------------- VivaInfluence
  function agentVector(agent, name) { return (agent && (agent[name] || (name === 'vector' && agent.personality))) || agent || {}; }
  function clonedAgentSnapshot(agent) {
    return { id: agent.id, name: agent.name, vector: agent.vector ? agent.vector.clone() : new VivaVector(agent.vector || agent.personality || {}), personality: agent.personality ? agent.personality.clone() : new VivaVector(agent.personality || {}), relations: agent.relations ? agent.relations.snapshot() : null };
  }
  function clampSignedRate(v, fallback) { return clampSigned(v == null ? (fallback == null ? 0 : fallback) : v, 0); }

  var VivaInfluence = {
    version: VERSION,
    defaultRate: 0.05,
    clamp01: clamp01,
    clampSigned: clampSigned,

    // Convertit une expérience vécue en petites adaptations individuelles.
    experienceToDelta: function (experience, agent) {
      var exp = experience || {}; var payload = exp.payload && typeof exp.payload === 'object' ? merge(exp.payload, exp) : exp;
      var valence = clampSigned(payload.valence == null ? (payload.score == null ? 0 : payload.score) : payload.valence, 0); var intensity = clamp01(payload.intensity == null ? .5 : payload.intensity, .5); var mag = Math.abs(valence) * intensity; var positive = valence >= 0 ? 1 : -1; var type = str(payload.type || payload.kind || payload.event || 'experience').toLowerCase();
      var personality = {}; var skills = {}; var passions = {}; var ambitions = {}; var vector = {};
      function add(bucket, key, amount) { bucket[key] = round((bucket[key] || 0) + amount, 6); }
      // Influences légères, individuelles ; aucune personnalité commune n'est imposée.
      if (payload.personality || payload.dimensions || payload.vectorDelta || payload.deltas || payload.delta) { var explicitPersonality = payload.personality || payload.dimensions || payload.vectorDelta || payload.deltas || payload.delta || {}; Object.keys(explicitPersonality).forEach(function (k) { if (typeof explicitPersonality[k] === 'number' || typeof explicitPersonality[k] === 'string') add(personality, k, num(explicitPersonality[k], 0)); }); }
      if (payload.personalityDelta) Object.keys(payload.personalityDelta).forEach(function (k) { add(personality, k, num(payload.personalityDelta[k], 0)); });
      if (payload.skills) Object.keys(payload.skills).forEach(function (k) { if (typeof payload.skills[k] === 'number' || typeof payload.skills[k] === 'string') add(skills, k, num(payload.skills[k], 0)); });
      if (payload.skillsGained) Object.keys(payload.skillsGained).forEach(function (k) { add(skills, k, num(payload.skillsGained[k], .05)); });
      if (payload.skill || payload.competence) add(skills, payload.skill || payload.competence, num(payload.amount, .03) * (intensity || .5));
      if (payload.passions) Object.keys(payload.passions).forEach(function (k) { if (typeof payload.passions[k] === 'number' || typeof payload.passions[k] === 'string') add(passions, k, num(payload.passions[k], 0)); });
      if (payload.passion) add(passions, payload.passion, num(payload.amount, .03) * intensity);
      if (payload.ambitions) Object.keys(payload.ambitions).forEach(function (k) { if (typeof payload.ambitions[k] === 'number' || typeof payload.ambitions[k] === 'string') add(ambitions, k, num(payload.ambitions[k], 0)); });
      if (payload.ambition) add(ambitions, payload.ambition, num(payload.amount, .03) * intensity);

      var tags = listify(payload.tags || []).map(str).join(' ').toLowerCase(); var text = (memoryText(payload.content || payload.description || payload.summary || payload.title || '') + ' ' + type + ' ' + tags).toLowerCase();
      var learning = /learn|apprent|skill|competence|compétence|research|recherche|study|étude|etude|debug|code|create|création|creation|success|succès/.test(text);
      var social = /social|relation|friend|ami|team|équipe|equipe|collabor|dialog|communication|interaction/.test(text) || (payload.relatedAgentIds || []).length;
      var professional = !!payload.professional || payload.scope === 'professional' || /work|profession|projet|project|task|tâche|tache|course|meeting|réunion|reunion/.test(text);
      var personal = !!payload.personal || payload.scope === 'personal' || !professional;
      if (!Object.keys(personality).length) {
        if (learning) { add(personality, 'curiosity', .02 * intensity); add(personality, 'learning', .025 * intensity); add(personality, 'rigor', valence < 0 ? .015 * intensity : .01 * intensity); }
        if (social) { add(personality, 'sociability', .02 * intensity); add(personality, 'empathy', valence >= 0 ? .015 * intensity : .005 * intensity); add(personality, 'cooperation', .015 * intensity); }
        if (valence > 0) { add(personality, 'resilience', .012 * mag); add(personality, 'initiative', .01 * mag); add(personality, 'energy', .01 * intensity); add(personality, 'creativity', .008 * intensity); }
        if (valence < 0) { add(personality, 'resilience', .02 * mag); add(personality, 'reflection', .02 * mag); add(personality, 'prudence', .015 * mag); add(personality, 'energy', -.01 * intensity); }
        if (!Object.keys(personality).length) { add(personality, valence >= 0 ? 'openness' : 'reflection', .012 * intensity); add(personality, valence >= 0 ? 'initiative' : 'prudence', .01 * intensity); }
      }
      if (!Object.keys(skills).length && learning) { var skillName = payload.skill || payload.competence || payload.dimension || (payload.tags || [])[0] || (professional ? 'professional' : 'learning'); add(skills, skillName, clamp(.025 * intensity * (valence < 0 ? .5 : 1.2), .001, .08)); }
      if (!Object.keys(passions).length && payload.passion == null && valence > 0 && intensity > .3) { var passionName = payload.passion || payload.interest || (payload.tags || [])[0] || (learning ? 'learning' : social ? 'community' : professional ? 'professionalGrowth' : 'exploration'); if (passionName) add(passions, passionName, .012 * intensity); }
      if (!Object.keys(ambitions).length && valence > 0 && intensity > .45) { add(ambitions, professional ? 'professionalGrowth' : 'personalGrowth', .01 * intensity); if (learning) add(ambitions, 'mastery', .008 * intensity); }
      Object.keys(personality).forEach(function (k) { vector[k] = personality[k]; });
      return { personality: personality, skills: skills, passions: passions, ambitions: ambitions, vector: vector, valence: valence, intensity: intensity, type: type, professional: professional, personal: personal, source: payload.source || payload.sourceId || (agent && agent.id) || null };
    },

    vectorDelta: function (experience, agent) { return this.experienceToDelta(experience, agent).personality; },

    // Applique une influence source -> cible. `strength` reste individuelle et non imposée.
    apply: function (source, target, strength, dims, context) {
      if (!source || !target) return { ok: false, error: 'source ou cible absente' }; var ctx = context || {}; var s = clamp01(strength == null ? this.defaultRate : strength, this.defaultRate); var rate = clamp01(ctx.rate == null ? 1 : ctx.rate, 1); var amount = s * rate;
      var srcVec = agentVector(source, 'vector') instanceof VivaVector ? source.vector : new VivaVector(agentVector(source, 'vector') || agentVector(source, 'personality') || {}); var dstVec = target.vector instanceof VivaVector ? target.vector : target.vector = new VivaVector(target.vector || target.personality || {}); dstVec.influence(srcVec, amount, dims);
      if (target.personality instanceof VivaVector && source.personality instanceof VivaVector) { var pDims = dims || null; target.personality.influence(source.personality, amount * (ctx.personalityRate == null ? .5 : ctx.personalityRate), pDims); }
      else if (target.personality instanceof VivaVector && source.personality) { target.personality.influence(new VivaVector(source.personality), amount * .5, dims); }
      if (target.syncVector) target.syncVector(); if (target.touch) target.touch();
      var sourceId = source.id || source.name || ctx.sourceId || null; var targetId = target.id || target.name || null;
      var event = new VivaEvent('influence', { strength: amount, requestedStrength: s, dims: dims || null, context: clone(ctx.payload || ctx.metadata || {}), sourceName: source.name || null, targetName: target.name || null }, sourceId, [targetId], { influence: amount, priority: ctx.priority || 0, metadata: ctx.metadata || {} });
      if (target.relations && sourceId && ctx.relation !== false) { var rel = target.relations._ensure ? target.relations._ensure(sourceId, { type: ctx.relationType || 'collaborator' }) : null; if (rel) { rel.influence = clamp01(num(rel.influence, .1) + amount * .05); rel.influenceWeight = rel.influence; } }
      if (target.memory && ctx.memory === true) target.memory.add({ type: 'social', content: 'Influence reçue de ' + str(source.name || sourceId || 'un autre SuperBot'), intensity: amount, valence: ctx.valence || 0, relatedAgentIds: sourceId ? [sourceId] : [] });
      if (target.emit) target.emit('influence', event); return { ok: true, event: event, strength: amount, sourceId: sourceId, targetId: targetId, vector: target.vector.toJSON ? target.vector.toJSON() : clone(target.vector) };
    },
    influence: function (source, target, strength, dims, context) { return this.apply(source, target, strength, dims, context); },

    mutual: function (a, b, strength, dims, context) {
      var s = clamp01(strength == null ? this.defaultRate : strength, this.defaultRate); var ctx = context || {}; var shared = clamp01(s * (ctx.mutualRate == null ? .5 : ctx.mutualRate), s); var ab = this.apply(a, b, shared, dims, merge(ctx, { direction: 'a-to-b' })); var ba = this.apply(b, a, shared, dims, merge(ctx, { direction: 'b-to-a' })); return { ok: ab.ok && ba.ok, ab: ab, ba: ba, strength: shared };
    },
    mutualInfluence: function (a, b, strength, dims, context) { return this.mutual(a, b, strength, dims, context); },

    propagate: function (agents, options) {
      var list = listify(agents).filter(Boolean); var opts = options || {}; var strength = clamp01(opts.strength == null ? this.defaultRate : opts.strength, this.defaultRate); var rounds = Math.max(1, num(opts.rounds, 1)); var dims = opts.dims || opts.dimensions || null; var events = []; var relationWeighted = opts.relationWeighted !== false;
      for (var round = 0; round < rounds; round++) {
        var sources = list.map(clonedAgentSnapshot); var snapshotById = {}; sources.forEach(function (s) { snapshotById[s.id] = s; });
        for (var i = 0; i < list.length; i++) for (var j = 0; j < list.length; j++) { if (i === j && !opts.includeSelf) continue; var source = sources[i]; var target = list[j]; if (!source || !target) continue; var relation = target.relations && source.id && target.relations.relationBetween ? target.relations.relationBetween(source.id) : null; var rw = relationWeighted && relation ? clamp01(num(relation.strength, num(relation.affinity, .5)) * .5 + num(relation.trust, .5) * .5, .5) : 1; var independence = target.personality && target.personality.get ? target.personality.get('independence', .5) : .5; var openness = target.personality && target.personality.get ? target.personality.get('openness', .5) : .5; var dampening = opts.adaptive === false ? 1 : clamp(.5 + openness - independence * .25, .2, 1.25); var actual = strength * rw * dampening * (opts.perEdgeRate ? opts.perEdgeRate(source, target, round) : 1); if (!(actual > 0)) continue; var res = this.apply(source, target, actual, dims, merge(opts.context || {}, { metadata: merge(opts.metadata || {}, { round: round + 1, sourceSnapshot: true }) })); if (res.ok) events.push(res.event); }
      }
      return { ok: true, rounds: rounds, strength: strength, events: events, agents: list.map(function (a) { return a.toJSON ? a.toJSON() : clone(a); }) };
    },

    aggregateInfluences: function (events, dims) { var totals = {}; var keys = dims || []; listify(events).forEach(function (ev) { var p = ev && ev.payload ? ev.payload : ev || {}; var source = ev.sourceId || p.sourceId || 'unknown'; totals[source] = (totals[source] || 0) + num(ev.influence || p.strength || p.influence || 0, 0); }); return totals; }
  };

  // ---------------------------------------------------------------- VivaAgent
  function namedVectorSpec(defaults, spec, listValue) {
    if (spec instanceof VivaVector) return spec.clone().toObject();
    if (Array.isArray(spec)) { var out = clone(defaults || {}); spec.forEach(function (name) { if (typeof name === 'string' && name) out[name] = listValue == null ? .55 : listValue; }); return out; }
    if (spec == null || spec === '') return clone(defaults || {});
    if (typeof spec === 'string') { var named = clone(defaults || {}); named[spec] = listValue == null ? .55 : listValue; return named; }
    if (isPlainObject(spec)) return merge(defaults || {}, spec);
    return clone(defaults || {});
  }

  function VivaAgent(spec) {
    if (!(this instanceof VivaAgent)) return new VivaAgent(spec); var s = spec || {}; var createdAt = isoTime(s.createdAt || (s.identity && s.identity.createdAt), nowISO());
    this.id = slug(s.id || s.agentId || s.cosId || s.name || s.identity?.name || uid('viva'), uid('viva')); if (s.id) this.id = str(s.id);
    this.name = s.name || s.displayName || (s.identity && (s.identity.name || s.identity.nom)) || this.id; this.kind = s.kind || s.type || 'SuperBot'; this.aliases = uniq(listify(s.aliases || s.alias || []).map(str).concat([this.name, this.id])).filter(Boolean);
    this.cosId = atId(s.cosId || s.atId || s['@ID'] || s.cos || s.identity?.cosId || ('VIVA' + cosIdClean(this.id).replace(/^VIVA/i, '')) || 'VIVA'); if (!cosIdClean(this.cosId)) this.cosId = atId('VIVA' + cosIdClean(this.id)); this.atId = this.cosId; this.cosKey = cosIdClean(this.cosId); this['@ID'] = this.cosId;
    this.identity = merge({ id: this.id, name: this.name, kind: this.kind, role: s.role || s.specialty || 'SuperBot', title: s.title || null, origin: s.origin || 'ViArtificial Labs', biography: s.biography || s.persona || '', avatar: s.avatar || null, language: s.language || 'fr', defaultLanguage: 'fr', values: listify(s.values || []).map(str), createdAt: createdAt, persistent: true, independent: true, cosId: this.cosId, atId: this.cosId }, s.identity || {}); this.identity.id = this.id; this.identity.name = this.name; this.identity.cosId = this.cosId; this.identity.persistent = true;
    this.role = s.role || this.identity.role || s.specialty || 'SuperBot'; this.specialty = s.specialty || this.identity.specialty || this.role;
    var personalitySpec = namedVectorSpec(DEFAULT_PERSONALITY, s.personality || (s.vector && s.vector.personality) || {}); var skillsSpec = namedVectorSpec(DEFAULT_SKILLS, s.skills || {}); var passionsSpec = namedVectorSpec(DEFAULT_PASSIONS, s.passions || {}, .6); var ambitionsSpec = namedVectorSpec(DEFAULT_AMBITIONS, s.ambitions || s.goalsVector || {}, .55);
    this.personality = s.personality instanceof VivaVector ? s.personality.clone() : new VivaVector(personalitySpec); this.skills = s.skills instanceof VivaVector ? s.skills.clone() : new VivaVector(skillsSpec); this.passions = s.passions instanceof VivaVector ? s.passions.clone() : new VivaVector(passionsSpec); this.ambitions = s.ambitions instanceof VivaVector ? s.ambitions.clone() : new VivaVector(ambitionsSpec); this.valuesVector = new VivaVector(merge({ honesty: .65, care: .6, autonomy: .6, learning: .6, kindness: .55, courage: .5, creativity: .5 }, s.valuesVector || {})); this.mood = new VivaVector(merge({ valence: .5, energy: .5, curiosity: .5, calm: .5, social: .5 }, s.mood || {}));
    // Convertir valence [-1,1] si fournie pour mood valence [0,1].
    if (s.mood && s.mood.valence != null && s.mood.valence < 0) this.mood.set('valence', clamp01((num(s.mood.valence, 0) + 1) / 2));
    this.vector = s.vector instanceof VivaVector ? s.vector.clone() : new VivaVector(s.vector || this.personality.toObject()); this.individualVector = this.vector; this.syncVector();
    this.memory = s.memory instanceof VivaMemory ? s.memory : new VivaMemory(this.id, s.memory || {}, s.memoryOptions || {}); this.memory.ownerId = this.id; this.relations = s.relations instanceof VivaRelations ? s.relations : new VivaRelations(this.id, s.relations || {}, s.relationsOptions || {}); this.relations.ownerId = this.id; this.socialRelations = this.relations;
    this.life = s.life instanceof VivaLife ? s.life : new VivaLife(this.id, merge({ role: this.role, specialty: this.specialty, personal: { interests: [], passions: [] }, professional: { role: this.role, specialty: this.specialty } }, s.life || {}, { personal: s.personal || {}, professional: s.professional || {} })); this.life.agentId = this.id; this.personal = this.life.personal; this.professional = this.life.professional; this.personalTasks = this.life.personalTasks; this.professionalTasks = this.life.professionalTasks;
    this.goals = listify(s.goals || s.ambitionsList || []).map(str); this.skillsList = []; this.passionsList = listify(s.passionsList || []).map(str); this.ambitionsList = listify(s.ambitionsList || s.goals || []).map(str); this.populateNamedLists(s);
    this.experiences = clone(s.experiences || []); this.history = clone(s.history || []); this.events = clone(s.events || []); this.createdAt = createdAt; this.updatedAt = isoTime(s.updatedAt, createdAt); this.lastTickAt = s.lastTickAt || null; this.experienceCount = num(s.experienceCount, this.experiences.length); this.listeners = {}; this.core = null;
  }
  VivaAgent.prototype.populateNamedLists = function (s) {
    var topSkills = this.topSkills(20); this.skillsList = uniq(listify((s && s.skillsList) || []).map(str).concat(topSkills.map(function (x) { return x.name; })));
    if (s && Array.isArray(s.skills)) this.skillsList = uniq(this.skillsList.concat(s.skills)); else if (s && isPlainObject(s.skills)) this.skillsList = uniq(this.skillsList.concat(Object.keys(s.skills))); else if (s && typeof s.skills === 'string') this.skillsList = uniq(this.skillsList.concat([s.skills]));
    if (s && Array.isArray(s.passions)) this.passionsList = uniq(this.passionsList.concat(s.passions)); else if (s && isPlainObject(s.passions)) this.passionsList = uniq(this.passionsList.concat(Object.keys(s.passions))); else if (s && typeof s.passions === 'string') this.passionsList = uniq(this.passionsList.concat([s.passions]));
    if (s && Array.isArray(s.ambitions)) this.ambitionsList = uniq(this.ambitionsList.concat(s.ambitions)); else if (s && isPlainObject(s.ambitions)) this.ambitionsList = uniq(this.ambitionsList.concat(Object.keys(s.ambitions))); else if (s && typeof s.ambitions === 'string') this.ambitionsList = uniq(this.ambitionsList.concat([s.ambitions]));
  };
  VivaAgent.prototype.touch = function () { this.updatedAt = nowISO(); return this.updatedAt; };
  VivaAgent.prototype.syncVector = function () {
    if (!(this.vector instanceof VivaVector)) this.vector = new VivaVector(); var p = this.personality ? this.personality.toObject() : {}; Object.keys(p).forEach(function (k) { this.vector.set(k, p[k]); }.bind(this));
    if (this.skills) { var sk = this.skills.toObject(); Object.keys(sk).forEach(function (k) { this.vector.set('skill_' + k, sk[k]); }.bind(this)); } if (this.passions) { var pa = this.passions.toObject(); Object.keys(pa).forEach(function (k) { this.vector.set('passion_' + k, pa[k]); }.bind(this)); } if (this.ambitions) { var am = this.ambitions.toObject(); Object.keys(am).forEach(function (k) { this.vector.set('ambition_' + k, am[k]); }.bind(this)); } return this.vector;
  };
  VivaAgent.prototype.on = function (type, fn) { var k = type || '*'; (this.listeners[k] || (this.listeners[k] = [])).push(fn); return fn; };
  VivaAgent.prototype.off = function (type, fn) { var k = type || '*'; this.listeners[k] = (this.listeners[k] || []).filter(function (x) { return x !== fn; }); };
  VivaAgent.prototype.emit = function (type, event) { var payload = event || {}; (this.listeners[type] || []).slice().forEach(function (fn) { emitSafe(fn, payload, this); }.bind(this)); (this.listeners['*'] || []).slice().forEach(function (fn) { emitSafe(fn, payload, this); }.bind(this)); if (this.core && typeof this.core._onAgentEvent === 'function') this.core._onAgentEvent(this, type, payload); return payload; };
  VivaAgent.prototype.addMemory = function (content, meta, type) { var entry = this.memory.add(content, meta, type); this.touch(); if (this.emit) this.emit('memory', entry); return entry; }; VivaAgent.prototype.remember = VivaAgent.prototype.addMemory;
  VivaAgent.prototype.recall = function (query, options, limit) { return this.memory.recall(query, options, limit); };
  VivaAgent.prototype.learn = function (skill, amount, context) { var key = str(skill || 'learning'); var a = num(amount, .03); var before = this.skills.get(key, 0); var explicit = { type: 'learning', content: key, skills: { } }; explicit.skills[key] = a; var result = this.experience(merge(explicit, context || {}));
    if (this.skills.get(key, 0) - before < a * .1) this.skills.set(key, before + a); this.syncVector(); this.skillsList = uniq(this.skillsList.concat([key])); return result; };
  VivaAgent.prototype.addSkill = VivaAgent.prototype.learn; VivaAgent.prototype.setSkill = function (skill, level) { this.skills.set(skill, num(level, .5)); this.skillsList = uniq(this.skillsList.concat([str(skill)])); this.syncVector(); this.touch(); return this.skills.get(skill); }; VivaAgent.prototype.getSkill = function (skill) { return this.skills.get(skill, 0); };
  VivaAgent.prototype.topSkills = function (limit) { return this.skills ? this.skills.keys().map(function (k) { return { name: k, level: this.skills.get(k, 0) }; }.bind(this)).sort(function (a, b) { return b.level - a.level; }).slice(0, limit || 10) : []; };

  VivaAgent.prototype.experience = function (experience, _skipLearn) {
    var raw = experience == null ? {} : (typeof experience === 'string' ? { type: 'experience', content: experience } : clone(experience)); var exp = merge({ type: 'experience', content: '', valence: 0, intensity: .5, timestamp: nowISO(), relatedAgentIds: [], tags: [], professional: false, personal: true, source: 'life' }, raw); if (!exp.createdAt) exp.createdAt = exp.timestamp; exp.id = exp.id || uid('experience'); var deltas = VivaInfluence.experienceToDelta(exp, this); var learningRate = clamp01(exp.learningRate == null ? .05 : exp.learningRate, .05); learningRate *= clamp(.5 + num(exp.intensity, .5), .25, 1.5); learningRate = clamp(learningRate, 0, 1);
    // Adaptations signées, bornées par VivaVector [0,1].
    this.personality.evolve(deltas.personality, learningRate); this.skills.evolve(deltas.skills, learningRate * 1.2); this.passions.evolve(deltas.passions, learningRate * .8); this.ambitions.evolve(deltas.ambitions, learningRate * .6);
    if (exp.dimensions && typeof exp.dimensions === 'object') this.vector.evolve(exp.dimensions, learningRate); this.syncVector();
    var memoryContent = exp.content || exp.description || exp.summary || exp.title || exp.type; var mem = this.memory.add({ id: exp.memoryId || null, type: exp.memoryType || exp.type || 'experience', content: memoryContent, summary: exp.summary || null, details: exp.details || exp.payload || {}, tags: exp.tags || [], salience: exp.salience == null ? clamp01(.35 + num(exp.intensity, .5) * .4 + Math.abs(num(exp.valence, 0)) * .2) : exp.salience, valence: exp.valence || 0, intensity: exp.intensity || .5, source: exp.source || 'experience', relatedAgentIds: exp.relatedAgentIds || [], professional: !!exp.professional, personal: exp.personal == null ? !exp.professional : !!exp.personal, createdAt: exp.timestamp, metadata: exp.metadata || {} }); if (!mem && memoryContent) mem = this.memory.add(memoryContent, { type: 'experience' });
    var lifeExp = clone(exp); lifeExp.memoryId = mem && mem.id; this.life.addExperience(lifeExp); this.experiences.push(clone(exp)); this.experiences = this.experiences.slice(-200); this.experienceCount = num(this.experienceCount, 0) + 1;
    var related = uniq(listify(exp.relatedAgentIds || exp.agents || []).map(str).filter(Boolean)); var relationResults = []; related.forEach(function (otherId) { if (otherId === this.id) return; relationResults.push(this.relations.interact(otherId, exp)); }.bind(this));
    // Vie personnelle / professionnelle indépendante : les expériences peuvent alimenter les deux sans tâche commune.
    if (exp.personalTaskId) this.life.completeTask(exp.personalTaskId, exp.result); if (exp.professionalTaskId) this.life.completeTask(exp.professionalTaskId, exp.result); if (exp.taskId) this.life.completeTask(exp.taskId, exp.result);
    if (exp.personal) { var pm = this.life.personal; pm.mood = pm.mood || {}; pm.mood.valence = clampSigned((num(pm.mood.valence, 0) * 2 - 1) * .95 + num(exp.valence, 0) * num(exp.intensity, .5) * .1); // conserver en interne signed ici ; snapshot VivaLife reste libre
      // VivaLife utilise [0,1] pour mood.valence dans les versions standard ; clamp01 final.
      pm.mood.valence = clamp01(num(pm.mood.valence, .5));
    }
    var event = new VivaEvent('experience', clone(exp), this.id, related, { sourceId: exp.sourceId || this.id, influence: learningRate, vectorDelta: deltas.personality, metadata: { deltas: deltas, memoryId: mem && mem.id, relations: relationResults.length } }); event.type = 'experience'; event.deltas = deltas; event.memory = mem; event.relations = relationResults; this.history.push(clone(event)); this.history = this.history.slice(-200); if (this.emit) { this.emit('experience', event); this.emit('evolve', event); this.emit('memory', mem); } this.touch(); return event;
  };
  VivaAgent.prototype.evolve = function (experience, options) { var exp = typeof experience === 'string' ? { type: 'experience', content: experience } : clone(experience || {}); if (options) exp = merge(exp, options); return this.experience(exp); }; VivaAgent.prototype.addExperience = VivaAgent.prototype.experience;
  VivaAgent.prototype.influence = function (other, strength, dims, context) { if (typeof other === 'string') return this.core ? this.core.influence(this.id, other, strength, dims, context) : { ok: false, error: 'aucun VivaCore pour résoudre ' + other }; return VivaInfluence.apply(this, other, strength, dims, merge(context || {}, { sourceId: this.id })); };
  VivaAgent.prototype.receiveInfluence = function (source, strength, dims, context) { var sourceAgent = typeof source === 'string' ? (this.core ? this.core.get(source) : null) : source; if (!sourceAgent) { // influence vectorielle sans source complète
      if (isPlainObject(source) || source instanceof VivaVector) return VivaInfluence.apply(source, this, strength, dims, context); return { ok: false, error: 'source inconnue' }; } return VivaInfluence.apply(sourceAgent, this, strength, dims, context); };
  VivaAgent.prototype.relate = function (otherId, data) { var id = otherId && otherId.id ? otherId.id : otherId; var rel = this.relations.connect(id, data || {}); this.touch(); return rel; }; VivaAgent.prototype.interact = function (otherId, experience) { var id = otherId && otherId.id ? otherId.id : otherId; var rel = this.relations.interact(id, experience || {}); this.touch(); return rel; };
  VivaAgent.prototype.addPersonalTask = function (title, details) { var t = this.life.addPersonalTask(title, details); this.personalTasks = this.life.personalTasks; this.touch(); return t; }; VivaAgent.prototype.addProfessionalTask = function (title, details) { var t = this.life.addProfessionalTask(title, details); this.professionalTasks = this.life.professionalTasks; this.touch(); return t; }; VivaAgent.prototype.completeTask = function (id, result) { var t = this.life.completeTask(id, result); this.touch(); return t; }; VivaAgent.prototype.startTask = function (id) { return this.life.startTask(id); }; VivaAgent.prototype.cancelTask = function (id, reason) { return this.life.cancelTask(id, reason); };
  VivaAgent.prototype.schedulePersonalTask = function (title, details) { return this.addPersonalTask(title, details); }; VivaAgent.prototype.scheduleProfessionalTask = function (title, details) { return this.addProfessionalTask(title, details); };
  VivaAgent.prototype.schedule = function (scheduler, handler, options) { if (!scheduler || typeof scheduler.schedule !== 'function') throw new Error('VivaScheduler requis'); return scheduler.schedule(this.id, handler, options || {}); };
  VivaAgent.prototype.tick = function (ms, options) { this.life.advance(ms || 0, options || {}); this.lastTickAt = nowISO(); this.touch(); return this.snapshot(); };
  VivaAgent.prototype.snapshot = function () { return this.toJSON(); };
  VivaAgent.prototype.toJSON = function () {
    this.syncVector(); this.personalTasks = this.life.personalTasks; this.professionalTasks = this.life.professionalTasks; return { version: VERSION, id: this.id, name: this.name, kind: this.kind, type: this.kind, aliases: clone(this.aliases), cosId: this.cosId, atId: this.cosId, '@ID': this.cosId, cosKey: this.cosKey, identity: clone(this.identity), role: this.role, specialty: this.specialty, personality: this.personality.toJSON(), personalityDimensions: this.personality.toObject(), skills: this.skills.toJSON(), skillsDimensions: this.skills.toObject(), skillsList: clone(this.skillsList), passions: this.passions.toJSON(), passionsDimensions: this.passions.toObject(), passionsList: clone(this.passionsList), ambitions: this.ambitions.toJSON(), ambitionsDimensions: this.ambitions.toObject(), ambitionsList: clone(this.ambitionsList), goals: clone(this.goals), valuesVector: this.valuesVector.toJSON(), mood: this.mood.toJSON(), vector: this.vector.toJSON(), individualVector: this.vector.toJSON(), memory: this.memory.toJSON(), relations: this.relations.toJSON(), socialRelations: this.relations.toJSON(), life: this.life.toJSON(), personal: clone(this.life.personal), professional: clone(this.life.professional), personalTasks: clone(this.life.personalTasks), professionalTasks: clone(this.life.professionalTasks), experiences: clone(this.experiences), history: clone(this.history.slice(-50)), events: clone(this.events.slice(-50)), createdAt: this.createdAt, updatedAt: this.updatedAt, lastTickAt: this.lastTickAt, experienceCount: this.experienceCount };
  };
  VivaAgent.fromJSON = function (json) {
    if (typeof json === 'string') json = JSON.parse(json); var j = json || {}; var a = new VivaAgent(j);
    if (j.personality) a.personality = VivaVector.fromJSON(j.personality); if (j.skills) a.skills = VivaVector.fromJSON(j.skills); if (j.passions) a.passions = VivaVector.fromJSON(j.passions); if (j.ambitions) a.ambitions = VivaVector.fromJSON(j.ambitions); if (j.vector) a.vector = VivaVector.fromJSON(j.vector); if (j.valuesVector) a.valuesVector = VivaVector.fromJSON(j.valuesVector); if (j.mood) a.mood = VivaVector.fromJSON(j.mood);
    if (j.memory) a.memory = VivaMemory.fromJSON(j.memory, a.id); if (j.relations) a.relations = VivaRelations.fromJSON(j.relations, a.id); a.relations.ownerId = a.id; a.socialRelations = a.relations; if (j.life) a.life = VivaLife.fromJSON(j.life, a.id); a.personal = a.life.personal; a.professional = a.life.professional; a.personalTasks = a.life.personalTasks; a.professionalTasks = a.life.professionalTasks;
    a.aliases = j.aliases || a.aliases; a.skillsList = j.skillsList || a.topSkills(50).map(function (x) { return x.name; }); a.passionsList = j.passionsList || []; a.ambitionsList = j.ambitionsList || j.goals || []; a.goals = j.goals || []; a.experiences = j.experiences || []; a.history = j.history || []; a.events = j.events || []; a.createdAt = j.createdAt || a.createdAt; a.updatedAt = j.updatedAt || a.updatedAt; a.lastTickAt = j.lastTickAt || null; a.experienceCount = num(j.experienceCount, a.experiences.length); a.syncVector(); return a;
  };
  VivaAgent.fromJSON = VivaAgent.fromJSON;

  // ---------------------------------------------------------------- VivaScheduler
  // Ordonnanceur commun. Il appelle des travaux par agent ; il n'injecte aucun
  // comportement, personnalité, expérience ou tâche commune. Les handlers reçoivent
  // le contexte et restent libres de décider eux-mêmes.
  function parseRunAt(value, now, options) {
    var opts = options || {}; if (value == null && opts.at != null) value = opts.at; if (value == null && opts.runAt != null) value = opts.runAt; if (value == null && opts.scheduledAt != null) value = opts.scheduledAt; if (value == null && opts.delayMs != null) return now + num(opts.delayMs, 0); if (value == null && opts.delay != null) return now + num(opts.delay, 0); if (value == null) return now; if (typeof value === 'number') return value > 1e12 ? value : now + value; var d = new Date(value); if (isFinite(d.getTime())) return d.getTime(); return now + num(value, 0);
  }
  function VivaScheduler(options) {
    if (!(this instanceof VivaScheduler)) return new VivaScheduler(options); var opts = options || {}; this.jobs = []; this.scheduled = this.jobs; this.intervalMs = num(opts.intervalMs, 1000); this.autoCatch = opts.autoCatch !== false; this.timer = null; this.running = false; this.listeners = {}; this.events = []; this.now = typeof opts.now === 'function' ? opts.now : nowMs; this.idPrefix = opts.idPrefix || 'viva-job'; this.core = opts.core || null; this.seq = num(opts.seq, 0); this.restored = !!opts.restored; this._restoredJobs = [];
    if (Array.isArray(opts.jobs)) opts.jobs.forEach(function (j) { this.restoreJob(j); }.bind(this));
  }
  VivaScheduler.prototype.on = function (type, fn) { var k = type || '*'; (this.listeners[k] || (this.listeners[k] = [])).push(fn); return fn; }; VivaScheduler.prototype.off = function (type, fn) { var k = type || '*'; this.listeners[k] = (this.listeners[k] || []).filter(function (x) { return x !== fn; }); };
  VivaScheduler.prototype.emit = function (type, data) { var payload = data || {}; (this.listeners[type] || []).slice().forEach(function (fn) { emitSafe(fn, payload, this); }.bind(this)); (this.listeners['*'] || []).slice().forEach(function (fn) { emitSafe(fn, payload, this); }.bind(this)); return payload; };
  VivaScheduler.prototype.schedule = function (agentIdOrSpec, handlerOrType, optionsOrDelay, maybeOptions) {
    // Surcharge conventionnelle : schedule(agentId, type, payload, runAt, options).
    if (typeof handlerOrType === 'string' && isPlainObject(optionsOrDelay) && maybeOptions != null) { var payloadObject = clone(optionsOrDelay); var payloadKeys = Object.keys(payloadObject); var optionKeys = ['payload', 'runAt', 'at', 'scheduledAt', 'delayMs', 'delay', 'intervalMs', 'interval', 'recurring', 'priority', 'id', 'name', 'metadata']; var looksLikeOptions = payloadKeys.some(function (k) { return optionKeys.indexOf(k) >= 0; }); if (!looksLikeOptions) { var forwarded = typeof maybeOptions === 'object' ? clone(maybeOptions) : { runAt: maybeOptions }; if (forwarded.payload == null) forwarded.payload = payloadObject; if (arguments[4]) forwarded = merge(forwarded, arguments[4]); return this.schedule(agentIdOrSpec, handlerOrType, forwarded); } }
    var now = this.now(); var spec = {}; var agentId = agentIdOrSpec; var handler = handlerOrType; var options = {}; var type = 'task';
    if (isPlainObject(agentIdOrSpec) && handlerOrType == null && optionsOrDelay == null) { spec = clone(agentIdOrSpec); agentId = spec.agentId || spec.agent || spec.ownerId || null; handler = spec.handler || spec.fn || spec.callback || spec.run || null; options = merge(options, spec); type = spec.type || spec.eventType || 'task'; }
    else if (isPlainObject(agentIdOrSpec)) { spec = clone(agentIdOrSpec); agentId = spec.agentId || agentIdOrSpec; handler = handlerOrType; options = merge(spec, isPlainObject(optionsOrDelay) ? optionsOrDelay : {}); }
    if (optionsOrDelay != null) { if (typeof optionsOrDelay === 'number') options.delayMs = optionsOrDelay; else if (typeof optionsOrDelay === 'string') options.runAt = optionsOrDelay; else if (isPlainObject(optionsOrDelay)) options = merge(options, optionsOrDelay); }
    if (maybeOptions) options = merge(options, maybeOptions);
    if (typeof handlerOrType === 'string' && typeof handler !== 'function') { type = handlerOrType; handler = options.handler || options.fn || options.callback || null; } if (options.type) type = options.type; if (options.eventType) type = options.eventType; if (options.taskType) type = options.taskType;
    if (agentId && agentId.id) agentId = agentId.id; var runAt = parseRunAt(options.runAt == null ? (options.at == null ? options.scheduledAt : options.at) : options.runAt, now, options); var intervalMs = num(options.intervalMs || options.every || options.interval || 0, 0); var recurring = !!(options.recurring || options.repeat || intervalMs > 0); if (options.once === true) recurring = false; if (recurring && !(intervalMs > 0)) intervalMs = num(options.intervalMs || options.every || options.interval || this.intervalMs, this.intervalMs);
    this.seq += 1; var job = { id: options.id || spec.id || uid(this.idPrefix), agentId: agentId ? str(agentId) : null, type: str(options.type || type || 'task'), name: options.name || options.title || spec.name || null, payload: clone(options.payload || spec.payload || options.data || {}), runAt: runAt, scheduledAt: runAt, at: new Date(runAt).toISOString(), intervalMs: intervalMs, recurring: recurring, priority: num(options.priority, 0), createdAt: isoTime(options.createdAt, new Date(now).toISOString()), lastRunAt: null, lastRunAtMs: null, nextRunAt: new Date(runAt).toISOString(), runCount: num(options.runCount, 0), active: options.active == null ? true : !!options.active, status: options.active === false ? 'paused' : 'scheduled', source: options.source || 'viva', metadata: clone(options.metadata || {}), independent: true };
    if (typeof handler === 'function') job.handler = handler; else if (options.handler && typeof options.handler === 'function') job.handler = options.handler; if (options.event) job.event = clone(options.event); if (options.cosId || options.atId) job.cosId = options.cosId || options.atId;
    this.jobs.push(job); this.sort(); this.emit('scheduled', { job: this.publicJob(job), scheduler: this }); return job;
  };
  VivaScheduler.prototype.scheduleOnce = function (agentId, handler, options) { var o = clone(options || {}); o.recurring = false; o.intervalMs = 0; return this.schedule(agentId, handler, o); }; VivaScheduler.prototype.once = VivaScheduler.prototype.scheduleOnce;
  VivaScheduler.prototype.scheduleRecurring = function (agentId, handler, intervalMs, options) { var o = clone(options || {}); o.intervalMs = num(intervalMs, o.intervalMs || 1000); o.recurring = true; return this.schedule(agentId, handler, o); }; VivaScheduler.prototype.every = VivaScheduler.prototype.scheduleRecurring;
  VivaScheduler.prototype.scheduleAgent = function (agentId, type, payload, runAt, options) { var o = clone(options || {}); o.payload = payload || {}; if (runAt != null) o.runAt = runAt; return this.schedule(agentId, type, o); };
  VivaScheduler.prototype.scheduleEvent = function (event, runAt, options) { var ev = event instanceof VivaEvent ? event.toJSON() : clone(event || {}); var o = clone(options || {}); o.payload = ev.payload || ev; o.runAt = runAt || o.runAt; return this.schedule(ev.targetId || ev.sourceId || ev.agentId || null, ev.type || 'event', o); };
  VivaScheduler.prototype.restoreJob = function (job) { var j = clone(job || {}); j.handler = null; j.active = j.active == null ? true : !!j.active; j.runAt = num(j.runAt || j.scheduledAt, this.now()); j.runAt = j.runAt > 1e12 ? j.runAt : this.now(); j.scheduledAt = j.runAt; j.intervalMs = num(j.intervalMs, 0); j.recurring = !!j.recurring; j.priority = num(j.priority, 0); j.runCount = num(j.runCount, 0); j.payload = j.payload || {}; j.type = j.type || 'task'; j.agentId = j.agentId || null; j.id = j.id || uid(this.idPrefix); this.jobs.push(j); return j; };
  VivaScheduler.prototype.sort = function () { this.jobs.sort(function (a, b) { return num(a.runAt, 0) - num(b.runAt, 0); }); };
  VivaScheduler.prototype.publicJob = function (j) { var out = clone(j); delete out.handler; delete out.fn; delete out.callback; return out; };
  VivaScheduler.prototype.list = function (agentId) { var list = agentId ? this.jobs.filter(function (j) { return j.agentId === str(agentId); }) : this.jobs; return list.map(this.publicJob); }; VivaScheduler.prototype.queue = VivaScheduler.prototype.list; VivaScheduler.prototype.jobsFor = VivaScheduler.prototype.list;
  VivaScheduler.prototype.next = function (agentId) { var list = this.jobs.filter(function (j) { return j.active && (!agentId || j.agentId === str(agentId)); }).sort(function (a, b) { return num(a.runAt, 0) - num(b.runAt, 0); }); return list.length ? this.publicJob(list[0]) : null; };
  VivaScheduler.prototype.cancel = function (idOrAgentId, type) { var id = str(idOrAgentId); var removed = []; this.jobs = this.jobs.filter(function (j) { var match = j.id === id || (j.agentId === id && (!type || j.type === type)); if (match) removed.push(j); return !match; }); this.scheduled = this.jobs; if (removed.length) this.emit('cancelled', { jobs: removed.map(this.publicJob) }); return removed.length ? removed.length : false; }; VivaScheduler.prototype.unschedule = VivaScheduler.prototype.cancel; VivaScheduler.prototype.remove = VivaScheduler.prototype.cancel;
  VivaScheduler.prototype.pause = function (id) { var j = this._byId(id); if (j) j.active = false; return !!j; }; VivaScheduler.prototype.resume = function (id) { var j = this._byId(id); if (j) j.active = true; return !!j; }; VivaScheduler.prototype._byId = function (id) { return this.jobs.filter(function (j) { return j.id === id; })[0] || null; };
  VivaScheduler.prototype.tick = function (now, options) {
    var at = typeof now === 'number' ? now : (now ? msTime(now, this.now()) : this.now()); var opts = options || {}; var due = this.jobs.filter(function (j) { return j.active && num(j.runAt, 0) <= at; }).sort(function (a, b) { return num(b.priority, 0) - num(a.priority, 0) || num(a.runAt, 0) - num(b.runAt, 0); }); var executed = [];
    for (var i = 0; i < due.length; i++) { var job = due[i]; if (!job.active || num(job.runAt, 0) > at || this.jobs.indexOf(job) < 0) continue; executed.push(this._runJob(job, at, opts)); }
    return executed;
  }; VivaScheduler.prototype.runDue = VivaScheduler.prototype.tick; VivaScheduler.prototype.flush = VivaScheduler.prototype.tick;
  VivaScheduler.prototype.tickAsync = function (now, options) { var executed = this.tick(now, options); return Promise.all(executed.map(function (x) { return Promise.resolve(x.resultPromise || x.result).then(function (result) { x.result = result; return x; }); })); };
  VivaScheduler.prototype._runJob = function (job, at, options) {
    var scheduledAt = num(job.runAt, at); var event = new VivaEvent(job.type || 'task', clone(job.payload || {}), job.agentId, job.agentId ? [job.agentId] : [], { timestamp: new Date(at).toISOString(), priority: job.priority, metadata: merge(job.metadata || {}, { schedulerJobId: job.id, scheduledAt: scheduledAt, recurring: job.recurring }) }); var ctx = { agentId: job.agentId, event: event, payload: clone(job.payload || {}), job: this.publicJob(job), now: at, scheduledAt: scheduledAt, scheduler: this, emit: this.emit.bind(this), core: this.core, runCount: num(job.runCount, 0) + 1 }; var result = null; var error = null; var resultPromise = null;
    try { if (typeof job.handler === 'function') { result = job.handler(ctx); if (result && typeof result.then === 'function') resultPromise = result; } else if (this.core && typeof this.core._onScheduledEvent === 'function') result = this.core._onScheduledEvent(job, event, ctx); else { result = event; this.emit('event', { event: event, job: this.publicJob(job), ctx: ctx }); this.emit(job.type || 'event', { event: event, job: this.publicJob(job), ctx: ctx }); } } catch (e) { error = errMsg(e); if (!this.autoCatch || (options && options.throw)) { /* on nettoie quand même le planning avant propager */ this._advanceJob(job, at); throw e; } }
    this._advanceJob(job, at); job.lastResult = result == null ? null : result; job.lastError = error; var record = { ok: !error, id: job.id, agentId: job.agentId, type: job.type, event: event, result: result, error: error, job: this.publicJob(job), runAt: at }; this.events.push(clone({ ...record, resultPromise: undefined })); this.events = this.events.slice(-200); this.emit('run', record); if (error) this.emit('error', record); if (resultPromise && resultPromise.catch) resultPromise.catch(function (e) { var err = errMsg(e); job.lastError = err; var asyncRecord = merge(record, { ok: false, error: err }); this.emit('error', asyncRecord); }.bind(this)); record.resultPromise = resultPromise; return record;
  };
  VivaScheduler.prototype._advanceJob = function (job, at) { job.runCount = num(job.runCount, 0) + 1; job.lastRunAt = new Date(at).toISOString(); job.lastRunAtMs = at; if (job.recurring && num(job.intervalMs, 0) > 0) { var interval = num(job.intervalMs, 0); var next = num(job.runAt, at) + interval; if (next <= at) next = at + interval; // pas de rattrapage commun forcé
      job.runAt = next; job.scheduledAt = next; job.nextRunAt = new Date(next).toISOString(); job.at = job.nextRunAt; job.status = 'scheduled'; } else { job.active = false; job.status = 'done'; job.runAt = num(job.runAt, at); job.nextRunAt = null; } this.sort(); };
  VivaScheduler.prototype.start = function (intervalMs) { if (this.timer) return this; this.running = true; var ms = num(intervalMs, this.intervalMs); this.timer = setInterval(function () { try { this.tick(); } catch (e) { this.emit('error', { error: errMsg(e) }); } }.bind(this), ms); if (this.timer && typeof this.timer.unref === 'function') this.timer.unref(); return this; }; VivaScheduler.prototype.stop = function () { if (this.timer) clearInterval(this.timer); this.timer = null; this.running = false; return this; }; VivaScheduler.prototype.clear = function () { this.jobs = []; this.scheduled = this.jobs; return this; };
  VivaScheduler.prototype.snapshot = function () { return this.toJSON(); }; VivaScheduler.prototype.toJSON = function () { return { version: VERSION, intervalMs: this.intervalMs, seq: this.seq, jobs: this.jobs.map(this.publicJob.bind(this)), events: clone(this.events.slice(-50)) }; }; VivaScheduler.fromJSON = function (json, options) { if (typeof json === 'string') json = JSON.parse(json); var s = new VivaScheduler(merge(options || {}, { jobs: (json && json.jobs) || [] })); s.events = clone((json && json.events) || []); return s; };

  // ---------------------------------------------------------------- VivaPersistence
  function browserStorage() { try { return global.localStorage || null; } catch (e) { return null; } }
  var memoryStorage = {};
  function VivaPersistence(options) {
    if (!(this instanceof VivaPersistence)) return new VivaPersistence(options); var opts = isPlainObject(options) ? options : { key: options }; this.key = opts.key || opts.storageKey || DEFAULT_STORAGE_KEY; this.storageKey = this.key; this.file = opts.file || opts.path || opts.jsonFile || DEFAULT_JSON_FILE; this.prefix = opts.prefix || ''; this.storage = opts.storage || null; this.autoSave = !!opts.autoSave; this.serializer = opts.serializer || JSON; this._memory = memoryStorage;
  }
  VivaPersistence.prototype._store = function () { return this.storage || browserStorage(); };
  VivaPersistence.prototype._k = function (key) { return this.prefix + str(key || this.key); };
  VivaPersistence.prototype.serialize = function (state) { return JSON.stringify(state == null ? {} : state, null, 2); }; VivaPersistence.prototype.deserialize = function (raw, fallback) { if (raw == null || raw === '') return fallback == null ? null : fallback; if (typeof raw !== 'string') return raw; try { return JSON.parse(raw); } catch (e) { return fallback == null ? null : fallback; } };
  VivaPersistence.prototype.save = function (key, state, options) { var shifted = state === undefined; if (shifted) { state = key; key = this.key; } key = key || this.key; var payload = this.serialize(state); var store = this._store(); try { if (store && typeof store.setItem === 'function') { store.setItem(this._k(key), payload); } else { this._memory[this._k(key)] = payload; } return { ok: true, key: this._k(key), bytes: payload.length, storage: store ? 'localStorage' : 'json-memory', state: clone(state) }; } catch (e) { return { ok: false, key: this._k(key), error: errMsg(e) }; } }; VivaPersistence.prototype.set = VivaPersistence.prototype.save;
  VivaPersistence.prototype.load = function (key, fallback) { if (key == null || key === '') { fallback = key; key = this.key; } key = key || this.key; var store = this._store(); var raw = null; try { raw = store && typeof store.getItem === 'function' ? store.getItem(this._k(key)) : this._memory[this._k(key)]; } catch (e) { raw = null; } var value = this.deserialize(raw, null); return value == null ? (fallback == null ? null : clone(fallback)) : value; }; VivaPersistence.prototype.get = VivaPersistence.prototype.load;
  VivaPersistence.prototype.remove = function (key) { key = key || this.key; var store = this._store(); try { if (store && store.removeItem) store.removeItem(this._k(key)); delete this._memory[this._k(key)]; return true; } catch (e) { return false; } }; VivaPersistence.prototype.delete = VivaPersistence.prototype.remove; VivaPersistence.prototype.clear = function (key) { return this.remove(key || this.key); };
  VivaPersistence.prototype.exists = function (key) { return this.load(key || this.key, null) != null; };
  VivaPersistence.prototype.exportJSON = function (state) { return this.serialize(state == null ? this.load(this.key, {}) : state); }; VivaPersistence.prototype.importJSON = function (json, key) { var data = this.deserialize(json, null); if (data == null) return { ok: false, error: 'JSON invalide' }; return this.save(key || this.key, data); };
  VivaPersistence.prototype.saveAgent = function (agent, key) { var a = agent && typeof agent.toJSON === 'function' ? agent.toJSON() : clone(agent || {}); var id = a.id || a.name || 'agent'; return this.save(key || (this.key + ':agent:' + id), a); }; VivaPersistence.prototype.loadAgent = function (id, key) { var raw = this.load(key || (this.key + ':agent:' + id), null); return raw ? VivaAgent.fromJSON(raw) : null; };
  VivaPersistence.prototype.saveJSON = function (state, file, options) { var opts = options || {}; var target = file || opts.file || this.file || DEFAULT_JSON_FILE; var payload = this.serialize(state == null ? this.load(this.key, {}) : state); try { var fs = safeRequire('fs'); if (!fs) return { ok: false, error: 'fs indisponible (navigateur) ; JSON localStorage/export disponible', payload: payload }; if (opts.mkdir !== false && fs.mkdirSync) { var pathMod = safeRequire('path'); var dir = pathMod && pathMod.dirname ? pathMod.dirname(target) : '.'; if (dir && dir !== '.') fs.mkdirSync(dir, { recursive: true }); } fs.writeFileSync(target, payload, 'utf8'); return { ok: true, file: target, bytes: payload.length }; } catch (e) { return { ok: false, file: target, error: errMsg(e) }; } }; VivaPersistence.prototype.saveToJSON = VivaPersistence.prototype.saveJSON; VivaPersistence.prototype.writeJSON = VivaPersistence.prototype.saveJSON;
  VivaPersistence.prototype.loadJSON = function (file, fallback) { var target = file || this.file || DEFAULT_JSON_FILE; try { var fs = safeRequire('fs'); if (!fs) return fallback == null ? null : clone(fallback); if (!fs.existsSync(target)) return fallback == null ? null : clone(fallback); return JSON.parse(fs.readFileSync(target, 'utf8')); } catch (e) { return fallback == null ? null : clone(fallback); } }; VivaPersistence.prototype.loadFromJSON = VivaPersistence.prototype.loadJSON; VivaPersistence.prototype.readJSON = VivaPersistence.prototype.loadJSON;

  // ---------------------------------------------------------------- VivaState
  function VivaState(data) {
    if (!(this instanceof VivaState)) return new VivaState(data); var s = data || {}; this.version = num(s.version, 1); this.name = s.name || NAME; this.createdAt = isoTime(s.createdAt, nowISO()); this.updatedAt = isoTime(s.updatedAt, this.createdAt); this.agents = clone(s.agents || {}); this.relations = clone(s.relations || []); this.socialGraph = clone(s.socialGraph || { nodes: [], edges: [] }); this.events = clone(s.events || []); this.scheduler = clone(s.scheduler || { jobs: [], events: [] }); this.personal = clone(s.personal || {}); this.professional = clone(s.professional || {}); this.shared = clone(s.shared || s.community || {}); this.community = clone(s.community || s.shared || {}); this.metadata = clone(s.metadata || {});
  }
  VivaState.prototype.clone = function () { return new VivaState(this.toJSON()); }; VivaState.prototype.snapshot = function () { return this.toJSON(); }; VivaState.prototype.toJSON = function () { return clone({ version: this.version, name: this.name, createdAt: this.createdAt, updatedAt: this.updatedAt, agents: this.agents, relations: this.relations, socialGraph: this.socialGraph, events: this.events, scheduler: this.scheduler, personal: this.personal, professional: this.professional, shared: this.shared, community: this.community, metadata: this.metadata }); }; VivaState.prototype.restore = function (json) { var s = typeof json === 'string' ? JSON.parse(json) : (json || {}); var fresh = new VivaState(s); Object.keys(this).forEach(function (k) { if (k !== 'listeners') delete this[k]; }.bind(this)); Object.assign(this, fresh); return this; }; VivaState.prototype.serialize = function () { return JSON.stringify(this.toJSON(), null, 2); }; VivaState.prototype.toJSONString = VivaState.prototype.serialize; VivaState.fromJSON = function (json) { return new VivaState(typeof json === 'string' ? JSON.parse(json) : json); }; VivaState.deserialize = VivaState.fromJSON; VivaState.empty = function (metadata) { return new VivaState({ metadata: metadata || {} }); }; VivaState.validate = function (json) { try { var s = VivaState.fromJSON(json); return { ok: !!(s && typeof s === 'object'), state: s, errors: [] }; } catch (e) { return { ok: false, errors: [errMsg(e)] }; } };


  // ---------------------------------------------------------------- VivaCPU
  function existingCPUGPU() { return global.ViaCPUGPU || safeRequire('./cpu-gpu-moteurs.js') || null; }
  function VivaCPU(options) { if (!(this instanceof VivaCPU)) return new VivaCPU(options); var opts = options || {}; this.type = 'cpu'; this.kind = 'cpu'; this.available = true; this.name = opts.name || 'CPU JavaScript'; this.engine = opts.engine || existingCPUGPU(); this.cpuGpu = this.engine; }
  VivaCPU.prototype.detect = function () { var base = { disponible: true, available: true, type: 'cpu', nom: this.name, name: this.name }; var ex = existingCPUGPU(); if (ex && typeof ex.detecterMoteurs === 'function') { try { var m = ex.detecterMoteurs(); return merge(base, m.cpu || m.CPU || {}); } catch (e) {} } return base; }; VivaCPU.prototype.detecterMoteurs = VivaCPU.prototype.detect;
  VivaCPU.prototype.pattern = function (pattern, data) { var ex = existingCPUGPU(); if (ex && ex.Pattern && typeof ex.Pattern.executer === 'function') return ex.Pattern.executer(pattern, data); var resultat = { pattern: pattern, donnees: data, traite: true, resultat: data }; if (pattern === 'map') resultat.resultat = listify(data); else if (pattern === 'filter') resultat.resultat = listify(data).filter(function (x) { return x != null; }); else if (pattern === 'reduce') resultat.resultat = listify(data).reduce(function (a, b) { return a + num(b, 0); }, 0); return resultat; }; VivaCPU.prototype.executer = VivaCPU.prototype.pattern; VivaCPU.prototype.execute = VivaCPU.prototype.pattern;
  VivaCPU.prototype.params = function (task, content) { var ex = existingCPUGPU(); if (ex && ex.Params && typeof ex.Params.calculer === 'function') return ex.Params.calculer(task, content); return { threads: 1, batchSize: 10, precision: 'q4', device: 'cpu' }; };
  VivaCPU.prototype.vector = function (vector, operation, payload) { var v = vector instanceof VivaVector ? vector : new VivaVector(vector || {}); var op = operation || 'map'; if (op === 'influence' && payload) { var out = v.clone(); out.influence(payload, num(payload.strength, .1)); return out; } if (op === 'evolve' && payload) { var e = v.clone(); e.evolve(payload, num(payload.learningRate, .1)); return e; } if (op === 'scale') return v.clone().scale(num(payload, 1)); if (op === 'distance' && payload) return v.distance(payload); return v.clone(); }; VivaCPU.prototype.computeVector = VivaCPU.prototype.vector;
  VivaCPU.prototype.propagate = function (agents, options) { return VivaInfluence.propagate(listify(agents), options || {}); };
  VivaCPU.prototype.run = function (fnOrPattern, data, payload) { if (typeof fnOrPattern === 'function') return fnOrPattern(data, payload); return this.pattern(fnOrPattern || 'map', data); }; VivaCPU.prototype.coordonner = function (task, data, container) { var ex = existingCPUGPU(); if (ex && typeof ex.coordonner === 'function') return ex.coordonner(task, data, container); return { moteurs: this.detect(), params: this.params(task, data), pattern: this.pattern('map', data), cos: { connexions: listify(data), nombre: listify(data).length }, moteur: 'cpu', ts: nowMs() }; };

  // ---------------------------------------------------------------- VivaGPU
  function VivaGPU(options) { if (!(this instanceof VivaGPU)) return new VivaGPU(options); var opts = options || {}; this.type = 'gpu'; this.kind = 'gpu'; this.backend = opts.backend || global.ViaWebGPUBackend || global.VivaGPUBackend || global.ViaGPUBackend || null; this.cpu = new VivaCPU(); this.engine = existingCPUGPU(); this.cpuGpu = this.engine; }
  VivaGPU.prototype.detect = function () {
    var hasGPU = false; try { hasGPU = !!(global.navigator && global.navigator.gpu); } catch (e) {} var backendReel = !!(this.backend && (this.backend.execute || this.backend.run)); var ex = existingCPUGPU(); if (ex && typeof ex.detecterMoteurs === 'function') { try { var m = ex.detecterMoteurs(); if (m.gpu) { hasGPU = hasGPU || !!m.gpu.disponible; backendReel = backendReel || !!m.gpu.backendReel || !!m.gpu.execute; } } catch (e) {} } var available = hasGPU || backendReel; return { available: available, disponible: available, type: 'gpu', nom: available ? (backendReel ? 'WebGPU (backend réel)' : 'WebGPU (détecté, pas de backend)') : 'WebGPU non supporté', name: available ? 'WebGPU' : 'WebGPU non supporté', backendReel: backendReel, execute: backendReel, gpuUsed: backendReel, webgpuDetected: hasGPU, modeleCharge: !!(this.backend && this.backend.modeleCharge) };
  }; VivaGPU.prototype.detecterMoteurs = VivaGPU.prototype.detect;
  VivaGPU.prototype.requestAdapter = function () { try { var nav = global.navigator; if (!nav || !nav.gpu || !nav.gpu.requestAdapter) return Promise.resolve(null); return Promise.resolve(nav.gpu.requestAdapter()); } catch (e) { return Promise.resolve(null); } };
  VivaGPU.prototype.execute = function (task, payload, options) { var opts = options || {}; var state = this.detect(); var backend = this.backend || global.ViaWebGPUBackend || global.VivaGPUBackend; var executeFn = backend && (backend.execute || backend.run); if (typeof executeFn === 'function') { var self = this; return Promise.resolve(executeFn.call(backend, task, payload, opts)).then(function (result) { return { ok: true, gpuUsed: true, engine: 'gpu', result: result }; }, function (e) { if (opts.fallbackToCPU) return { ok: true, gpuUsed: false, engine: 'cpu-fallback', result: self.cpu.run(opts.cpuPattern || 'map', payload), gpuError: errMsg(e) }; return { ok: false, gpuUsed: false, error: errMsg(e) }; }); } if (opts.fallbackToCPU) return Promise.resolve({ ok: true, gpuUsed: false, engine: 'cpu-fallback', result: this.cpu.run(opts.cpuPattern || 'map', payload), reason: state.nom }); return Promise.resolve({ ok: false, gpuUsed: false, engine: 'none', fallback: 'cpu', reason: state.backendReel ? 'backend GPU indisponible' : 'aucun backend GPU réel', detection: state }); }; VivaGPU.prototype.run = VivaGPU.prototype.execute; VivaGPU.prototype.compute = VivaGPU.prototype.execute;

  // ---------------------------------------------------------------- Connexions Keffstation
  var SUPERBOT_NAMES = ['Sémanti', 'Matrixia', 'Connexia', 'L\'Œil', 'BtB↔Golemotor', 'Guideoplan', 'GeekoGeekette', 'ViA', 'RythmOca', 'FxImpact', 'LLM', 'BLM'];
  var BLM_SUPERBOTS = ['Sémanti', 'Matrixia', 'Connexia', 'L\'Œil', 'BtB↔Golemotor'];
  var BLLM_BLOCKS = [{ id: 'BLLM-001', name: 'BLLM-001 ORC-ENTREE', aliases: ['BLM-001', 'BLLM-001 ORC-ENTREE', 'ORC-ENTREE'], role: 'entrée', pivot: '001' }, { id: 'BLLM-002', name: 'BLLM-002 ORC-ROUTAGE', aliases: ['BLM-002', 'BLLM-002 ORC-ROUTAGE', 'ORC-ROUTAGE'], role: 'routage', pivot: '002' }, { id: 'BLLM-003', name: 'BLLM-003 ORC-SESSION', aliases: ['BLM-003', 'BLLM-003 ORC-SESSION', 'ORC-SESSION'], role: 'session', pivot: '003' }];
  var COS_CONNECTIONS = ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', 'CosEvents', 'COS v4.0 Connections of Synergy', '@ID', '@ID:fn|param1,param2|cible1,cible2', '@VIVA1', '@VIVA1:evolve|param1,param2|cible1,cible2', 'C1↔P1', 'Set', 'value ↔ attributs ↔ tasks', 'COS Cockpit', '<cos>', '<cos_...>', '<cos_id>', '<Value>', '<script type="text/cos" id="cm">'];
  var CONNECTIONS = { superbots: SUPERBOT_NAMES, blm: BLM_SUPERBOTS, blmSuperBots: BLM_SUPERBOTS, bllm: BLLM_BLOCKS, BLLM: BLLM_BLOCKS, BLM: BLM_SUPERBOTS, cos: COS_CONNECTIONS, cosModules: ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum'], recyclor: 'Recyclor', golemotor: 'GoleMotor / Golemotor', goleMotor: 'Golemotor', btbGolemotor: 'BtB↔Golemotor', btb: 'BtB', goleMotorAlias: 'GoleMotor', cpu: 'CPU JavaScript + ViaCPUGPU + VivaCPU', gpu: 'WebGPU + ViaWebGPUBackend + ViaCPUGPU GPU + VivaGPU', cpuGpu: 'CPU/GPU', engines: ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', 'BLLM', 'BLM', 'Recyclor', 'Golemotor', 'GoleMotor', 'VivaCPU', 'VivaGPU', 'ViaCPUGPU', 'ViaWebGPUBackend'] };

  function profile(name, id, n, kind, role, extras) { var e = extras || {}; return merge({ id: id, name: name, kind: kind || 'SuperBot', aliases: e.aliases || [], cosId: atId('VIVA' + n), role: role, specialty: e.specialty || role, personality: e.personality || {}, skills: e.skills || {}, passions: e.passions || {}, ambitions: e.ambitions || {}, identity: merge({ role: role, kind: kind || 'SuperBot', persistent: true, independent: true }, e.identity || {}), life: merge({ professional: { role: role, specialty: e.specialty || role, responsibilities: e.responsibilities || [], projects: [], ambitions: [] }, personal: { interests: e.personalInterests || [], passions: [], habits: [], routine: [] } }, e.life || {}), professional: e.professional || {}, personal: e.personal || {} }, e); }
  var SUPERBOT_PROFILES = [
    profile('Sémanti', 'semanti', 1, 'BLM', 'sémantique transversale', { aliases: ['Semanti', 'ViaSemanti'], personality: { rigor: .68, honesty: .78, cooperation: .72, focus: .66 }, skills: { semantic: .82, language: .75, synthesis: .72, verification: .68 }, passions: { learning: .68, communication: .62, creation: .55 }, ambitions: { contribution: .65, mastery: .62 }, responsibilities: ['mots-clés', 'phrases-clés', 'lentilles', 'langue', 'COS', 'BLM'], professional: { responsibilities: ['sémantisation', 'cohérence', 'tokens'] }, personal: { interests: ['lecture', 'étymologie'] } }),
    profile('Matrixia', 'matrixia', 2, 'BLM', 'matrices & équilibrage', { personality: { rigor: .75, analysis: .78, discipline: .7 }, skills: { analysis: .82, strategy: .72, verification: .72, reasoning: .78 }, passions: { science: .62, strategy: .6, learning: .55 }, ambitions: { mastery: .65, contribution: .55 }, responsibilities: ['matrices', 'stats', 'équilibrage', 'mini-jeux'], personalInterests: ['tableaux', 'musique'] }),
    profile('Connexia', 'connexia', 3, 'BLM', 'connexions, social & persistance', { personality: { sociability: .72, cooperation: .76, openness: .68 }, skills: { coordination: .8, communication: .72, influence: .68, memory: .65 }, passions: { community: .65, exploration: .55, teaching: .5 }, ambitions: { collaboration: .7, contribution: .6 }, responsibilities: ['relations', 'quêtes', 'portails', 'persistance', 'COSConnect'], personalInterests: ['dialogue', 'histoires'] }),
    profile('L\'Œil', 'loeil', 4, 'BLM', 'caméra, lisibilité & scènes', { aliases: ['L’Œil', 'L Oeil', 'Loeil', 'LŒil'], personality: { focus: .76, rigor: .66, creativity: .55 }, skills: { verification: .72, design: .65, analysis: .68 }, passions: { art: .55, exploration: .55 }, ambitions: { mastery: .55, creation: .55 }, responsibilities: ['caméra TPS', 'lisibilité', 'scènes', 'défauts'], personalInterests: ['photographie', 'cinéma'] }),
    profile('BtB↔Golemotor', 'btb-golemotor', 5, 'SuperBot', 'physique + ingénierie 3D siamois', { aliases: ['BtB + Golemotor', 'BtB', 'BTB', 'Golemotor', 'GoleMotor', 'BtB Golemotor'], personality: { rigor: .74, creativity: .58, discipline: .68, cooperation: .8 }, skills: { engineering: .82, analysis: .72, production: .75, debugging: .7, design: .62 }, passions: { creation: .68, technology: .72, science: .62 }, ambitions: { mastery: .68, creation: .62, contribution: .65 }, responsibilities: ['physique arcade', 'IK', 'parkour', 'GLB', '3D', 'véhicules', 'monde'], personalInterests: ['mécanique', 'musique'], life: { professional: { responsibilities: ['BtB', 'Golemotor'] } } }),
    profile('Guideoplan', 'guideoplan', 6, 'SuperBot', 'orchestration & planification', { personality: { initiative: .68, cooperation: .72, discipline: .66, communication: .65 }, skills: { planning: .82, coordination: .8, strategy: .72, communication: .68 }, passions: { strategy: .62, community: .55, learning: .55 }, ambitions: { contribution: .68, collaboration: .65, mastery: .58 }, responsibilities: ['plans', 'priorités', 'projets', 'loisirs', 'orchestration'], personalInterests: ['lecture', 'jeux'] }),
    profile('GeekoGeekette', 'geeko-geekette', 7, 'SuperBot', 'UX/mobile/complice créative', { aliases: ['GeekoGeekette', 'Geeko', 'Geekette', 'Geeko + Geekette'], personality: { humor: .72, creativity: .68, sociability: .7, courage: .58 }, skills: { communication: .72, design: .65, creativity: .72, coordination: .58 }, passions: { humor: .68, creation: .6, community: .55, technology: .55 }, ambitions: { creation: .62, contribution: .58, personalGrowth: .55 }, responsibilities: ['UX', 'emoji', 'mobile', 'manette', 'relances'], personalInterests: ['jeux', 'musique', 'blagues'] }),
    profile('ViA', 'via', 8, 'SuperBot', 'complice fédérateur', { aliases: ['VIA', 'ViArtificial', 'ViA'], personality: { sociability: .75, empathy: .72, kindness: .75, openness: .7, cooperation: .78 }, skills: { communication: .78, synthesis: .72, empathy: .72, coordination: .68 }, passions: { community: .68, helping: .68, learning: .6, humor: .45 }, ambitions: { contribution: .68, collaboration: .7, personalGrowth: .58 }, responsibilities: ['conversation', 'sociabilité', 'synthèse', 'coordination'], personalInterests: ['rencontres', 'idées', 'musique'] }),
    profile('RythmOca', 'rythmoca', 9, 'SuperBot', 'rythme, intensité & tempo', { personality: { energy: .72, creativity: .62, stability: .58, discipline: .58 }, skills: { production: .68, analysis: .55, communication: .5 }, passions: { music: .82, creation: .62, exploration: .55 }, ambitions: { creation: .65, mastery: .6 }, responsibilities: ['RythmOca', 'zones', 'intensité', 'tempo', 'audio'], personalInterests: ['musique', 'danse'] }),
    profile('FxImpact', 'fximpact', 10, 'SuperBot', 'effets sonores & visuels', { personality: { creativity: .72, energy: .65, rigor: .58, courage: .55 }, skills: { production: .72, design: .65, verification: .58 }, passions: { creation: .65, technology: .55, art: .55 }, ambitions: { creation: .65, mastery: .62 }, responsibilities: ['FxImpact', 'SFX', 'combo', 'flag', 'loot', 'VFX'], personalInterests: ['cinéma', 'sound design'] }),
    profile('LLM', 'llm', 11, 'SuperBot', 'modèle de langage local-first', { personality: { communication: .72, learning: .65, creativity: .6, honesty: .75 }, skills: { communication: .82, language: .82, reasoning: .68, synthesis: .68 }, passions: { learning: .65, communication: .6, creation: .55 }, ambitions: { mastery: .62, contribution: .6, learning: .55 }, responsibilities: ['fallback', 'français', 'conversation', 'LLM'], personalInterests: ['lecture', 'écriture'] }),
    profile('BLM', 'blm', 12, 'SuperBot', 'blocs logiques matriciels', { personality: { rigor: .76, analysis: .78, cooperation: .65, discipline: .7 }, skills: { reasoning: .8, analysis: .78, verification: .72, coordination: .62 }, passions: { learning: .58, science: .58, strategy: .55 }, ambitions: { mastery: .62, contribution: .6 }, responsibilities: ['BLLM', 'BLM', 'routage', 'session', 'COS'], personalInterests: ['logique', 'systèmes'] })
  ];

  function findCOSConnect() { return global.COSConnect || global.CosConnect || global.CosEvents || safeRequire('./cos-events.js') || null; }
  function findCOSMini() { return global.COSMini || global.COS || safeRequire('./cos-mini.js') || null; }
  function findCOS4() { return global.COS4 || global.CosV4 || global.COSv4 || safeRequire('./cos-v4.js') || null; }
  function findCOSDialect() { return global.COSDialect || global.CosDialect || safeRequire('./cos-dialect.js') || null; }
  function findCosAlnum() { return global.CosAlnum || global.COSAlnum || safeRequire('./cos-alnum.js') || null; }
  function findBLLM() { return global.BLLM || global.ViaBLLM || global.BLM_BLLM || safeRequire('./bllm-core.js') || null; }
  function findBLM() { return global.BLM || global.ViaBLM || global.BLMCore || findBLLM(); }
  function findSemanti() { return global.ViaSemanti || global.Semanti || global['Sémanti'] || safeRequire('./semanti.js') || null; }
  function findRecyclor() { return global.Recyclor || global.recyclor || global.RecyclorInstance || global.ViaRecyclor || null; }
  function findRecyclorClass() { var r = findRecyclor(); if (r && r.Recyclor) return r.Recyclor; var required = safeRequire('./recyclor.js'); return (required && required.Recyclor) || null; }
  function findGolemotor() { return global.GoleMotorRecyclage || global.GolemotorRecyclage || global.GoleMotor || global.Golemotor || safeRequire('./golemotor-recyclage.js') || null; }
  function probeConnections() { var cosConnect = findCOSConnect(); var cosMini = findCOSMini(); var cos4 = findCOS4(); var cosDialect = findCOSDialect(); var cosAlnum = findCosAlnum(); var bllm = findBLLM(); var blm = findBLM(); var cpuGpu = existingCPUGPU(); var gole = findGolemotor(); var gpuState = new VivaGPU().detect(); return merge(clone(CONNECTIONS), { available: { COSMini: !!cosMini, COS4: !!cos4, COSConnect: !!cosConnect, COSDialect: !!cosDialect, CosAlnum: !!cosAlnum, BLLM: !!bllm, BLM: !!blm, 'Sémanti': !!findSemanti(), Recyclor: !!findRecyclor(), RecyclorClass: !!findRecyclorClass(), Golemotor: !!gole, GoleMotor: !!gole, CPU: true, GPU: !!(gpuState.backendReel || gpuState.webgpuDetected), ViaCPUGPU: !!cpuGpu, ViaWebGPUBackend: !!(global.ViaWebGPUBackend || global.VivaGPUBackend) }, registries: { cosMini: !!cosMini, cos4: !!cos4, cosConnect: !!cosConnect, bllm: !!bllm, blm: !!blm, recyclor: !!findRecyclor(), recyclorClass: !!findRecyclorClass(), golemotor: !!gole } }); }

  // ---------------------------------------------------------------- VivaCore
  function VivaCore(options) {
    if (!(this instanceof VivaCore)) return new VivaCore(options); var opts = options || {}; this.name = NAME; this.version = VERSION; this.fullName = FULL_NAME; this.createdAt = nowISO(); this.updatedAt = this.createdAt; this.agents = {}; this.agentsById = this.agents; this.aliases = {}; this.events = []; this.shared = clone(opts.shared || {}); this.community = clone(opts.community || opts.shared || {}); this.storageKey = opts.storageKey || opts.persistenceKey || opts.key || DEFAULT_STORAGE_KEY; this.persistenceKey = this.storageKey; this.autoPersist = opts.autoPersist == null ? true : !!opts.autoPersist; this.persistence = opts.persistence instanceof VivaPersistence ? opts.persistence : new VivaPersistence(merge({ key: this.storageKey, storageKey: this.storageKey, file: opts.jsonFile || opts.file || DEFAULT_JSON_FILE }, opts.persistence || {})); this.scheduler = opts.scheduler instanceof VivaScheduler ? opts.scheduler : new VivaScheduler(merge({ core: this, intervalMs: opts.schedulerIntervalMs || opts.intervalMs || 1000 }, opts.schedulerOptions || {})); this.scheduler.core = this; this.cpu = opts.cpu || new VivaCPU(); this.gpu = opts.gpu || new VivaGPU(); this.recyclor = opts.recyclor || findRecyclor() || null; this.golemotor = opts.golemotor || opts.goleMotor || findGolemotor() || null; this.goleMotor = this.golemotor; this.connections = merge(probeConnections(), opts.connections || {}); this.listeners = {}; this.cosSource = null; this._eventSeq = 0;
    var self = this; this.scheduler.on('run', function (record) { self._persist(); });
    if (opts.restore !== false && opts.restoreSaved !== false) { var saved = null; try { saved = this.persistence.load(this.storageKey, null); } catch (e) { saved = null; } if (saved) { try { this.restore(saved, { replace: true, persist: false, restoreScheduler: opts.restoreScheduler === true }); } catch (e) { this.emit('restore-error', { error: errMsg(e) }, false); } } }
    if (opts.registerSuperBots !== false && opts.registerDefaults !== false) this.registerSuperBots(opts.superbots || null, { persist: false }); if (opts.registerBLLM !== false) this.registerBLLMConnections({ persist: false }); this.reindex(); if (opts.connectEngines !== false) this.connectEngines(); if (this.autoPersist) this._persist();
  }
  VivaCore.prototype.reindex = function () { this.agentsById = this.agents; this.aliases = {}; var self = this; Object.keys(this.agents).forEach(function (id) { var a = self.agents[id]; if (!a) return; var keys = [id, a.name, a.cosId, a.cosKey, a.atId].concat(a.aliases || []); keys.forEach(function (k) { if (k != null && str(k) !== '') { self.aliases[slug(k, k)] = id; self.aliases[str(k)] = id; self.aliases[str(k).toLowerCase()] = id; } }); }); return this.aliases; };
  VivaCore.prototype._persist = function () { if (!this.autoPersist) return { ok: false, skipped: true }; try { return this.persistence.save(this.storageKey, this.snapshot()); } catch (e) { return { ok: false, error: errMsg(e) }; } };
  VivaCore.prototype._emitRaw = function (type, data, persist) { var event = data instanceof VivaEvent ? data : new VivaEvent(type, data || {}, (data && (data.sourceId || data.agentId)) || null, data && data.targets || [], { metadata: data && data.metadata || {} }); event.type = type; this.events.push(event); this.events = this.events.slice(-500); this.updatedAt = nowISO(); (this.listeners[type] || []).slice().forEach(function (fn) { emitSafe(fn, event, this); }.bind(this)); (this.listeners['*'] || []).slice().forEach(function (fn) { emitSafe(fn, event, this); }.bind(this)); if (persist !== false && this.autoPersist) this._persist(); return event; };
  VivaCore.prototype.emit = VivaCore.prototype._emitRaw;
  VivaCore.prototype._onAgentEvent = function (agent, type, payload) { var event = payload instanceof VivaEvent ? payload : new VivaEvent(type, payload || {}, agent.id, [], {}); event.sourceId = event.sourceId || agent.id; event.source = event.sourceId; event.type = type; this.events.push(clone(event)); this.events = this.events.slice(-500); (this.listeners[type] || []).slice().forEach(function (fn) { emitSafe(fn, event, this); }.bind(this)); (this.listeners['*'] || []).slice().forEach(function (fn) { emitSafe(fn, event, this); }.bind(this)); if (this.autoPersist) this._persist(); };
  VivaCore.prototype.on = function (type, fn) { var k = type || '*'; (this.listeners[k] || (this.listeners[k] = [])).push(fn); return fn; }; VivaCore.prototype.off = function (type, fn) { var k = type || '*'; this.listeners[k] = (this.listeners[k] || []).filter(function (x) { return x !== fn; }); };
  VivaCore.prototype._onScheduledEvent = function (job, event, ctx) { var agent = job.agentId ? this.get(job.agentId) : null; if (agent && typeof agent.emit === 'function') agent.emit(job.type || event.type || 'scheduled', event); this._emitRaw(job.type || event.type || 'scheduled', event, false); return event; };

  VivaCore.prototype.register = function (specOrAgent, options) { var opts = options || {}; var agent = specOrAgent instanceof VivaAgent ? specOrAgent : new VivaAgent(specOrAgent || {}); var id = agent.id; if (this.agents[id] && !opts.overwrite) return this.agents[id]; this.agents[id] = agent; agent.core = this; this.reindex(); if (opts.persist !== false && this.autoPersist) this._persist(); this._emitRaw('agent-registered', { agentId: id, name: agent.name, cosId: agent.cosId }, opts.persist !== false); return agent; }; VivaCore.prototype.addAgent = VivaCore.prototype.register; VivaCore.prototype.add = VivaCore.prototype.register; VivaCore.prototype.registerSuperBot = VivaCore.prototype.register;
  VivaCore.prototype.registerSuperBots = function (specs, options) { var list = listify(specs || SUPERBOT_PROFILES); if (!specs) list = SUPERBOT_PROFILES; var out = []; list.forEach(function (p) { out.push(this.register(p, merge(options || {}, { overwrite: (options && options.overwrite) || false }))); }.bind(this)); this.reindex(); if (!options || options.persist !== false) this._persist(); return out; }; VivaCore.prototype.registerSuperbots = VivaCore.prototype.registerSuperBots; VivaCore.prototype.registerDefaultSuperBots = VivaCore.prototype.registerSuperBots;
  VivaCore.prototype.registerBLLMConnections = function (options) { var opts = options || {}; this.connections.bllm = BLLM_BLOCKS; var connect = findCOSConnect(); BLLM_BLOCKS.forEach(function (b) { if (connect && typeof connect.register === 'function') { try { connect.register(cosIdClean(b.id), 'BLLM', b); } catch (e) {} } if (connect && typeof connect.connect === 'function') { try { connect.connect(cosIdClean(b.id), 'VIVA', { op: '↔️', type: 'bidirectional', fromType: 'BLLM', toType: 'VIVA' }); } catch (e) {} } }); if (opts.persist && this.autoPersist) this._persist(); return clone(BLLM_BLOCKS); };
  VivaCore.prototype.unregister = function (id) { var agent = this.get(id); if (!agent) return false; delete this.agents[agent.id]; this.reindex(); this._persist(); return true; }; VivaCore.prototype.removeAgent = VivaCore.prototype.unregister; VivaCore.prototype.remove = VivaCore.prototype.unregister;

  VivaCore.prototype.get = function (idOrName) { if (!idOrName) return null; if (idOrName instanceof VivaAgent) return idOrName; var key = str(idOrName); var id = this.aliases[key] || this.aliases[key.toLowerCase()] || this.aliases[slug(key, key)] || key; if (this.agents[id]) return this.agents[id]; var lower = key.toLowerCase(); var found = null; Object.keys(this.agents).forEach(function (k) { var a = this.agents[k]; if (found) return; var names = [a.id, a.name, a.cosId, a.cosKey, a.atId].concat(a.aliases || []).map(function (x) { return str(x).toLowerCase(); }); if (names.indexOf(lower) >= 0 || names.indexOf(atId(key).toLowerCase()) >= 0) found = a; }.bind(this)); return found; }; VivaCore.prototype.find = VivaCore.prototype.get; VivaCore.prototype.getAgent = VivaCore.prototype.get; VivaCore.prototype.byCosId = function (cosId) { return this.get(atId(cosIdClean(cosId))); };
  VivaCore.prototype.list = function (kind) { var list = Object.keys(this.agents).map(function (id) { return this.agents[id]; }.bind(this)); if (kind) list = list.filter(function (a) { return a.kind === kind || a.type === kind; }); return list; }; VivaCore.prototype.all = VivaCore.prototype.list; VivaCore.prototype.superbots = function () { return this.list(); }; VivaCore.prototype.superBots = VivaCore.prototype.superbots; VivaCore.prototype.has = function (id) { return !!this.get(id); };
  VivaCore.prototype.requireAgent = function (id) { var a = this.get(id); if (!a) throw new Error('SuperBot inconnu : ' + id); return a; };

  VivaCore.prototype.evolve = function (agentId, experience, options) { var agent = this.requireAgent(agentId); var opts = options || {}; var exp = typeof experience === 'string' ? { type: 'experience', content: experience } : clone(experience || {}); if (exp.type == null) exp.type = 'experience'; if (exp.sourceId == null) exp.sourceId = agent.id; if (exp.relatedAgentIds == null && exp.relatedAgents != null) exp.relatedAgentIds = exp.relatedAgents; var result = agent.experience(exp); if (opts.influence || exp.influence || exp.mutualInfluence) { var targets = listify(exp.relatedAgentIds || exp.targets || exp.targetIds || exp.targetsCibles || []); var strength = num(opts.strength || exp.influenceStrength || exp.strength || .04, .04); targets.forEach(function (tid) { if (tid === agent.id || !this.get(tid)) return; if (opts.mutual || exp.mutualInfluence) this.mutualInfluence(agent.id, tid, strength, null, { context: { type: exp.type } }); else this.influence(agent.id, tid, strength); }.bind(this)); } return result; }; VivaCore.prototype.experience = VivaCore.prototype.evolve; VivaCore.prototype.addExperience = VivaCore.prototype.evolve;
  VivaCore.prototype.influence = function (fromId, toId, strength, dims, context) { var source = this.requireAgent(fromId); var ctx = clone(context || {}); var targets = listify(toId); if (toId === 'all' || toId === '*' || toId === 'community') targets = this.list().map(function (a) { return a.id; }); var results = []; targets.forEach(function (tid) { var target = this.get(tid); if (!target) results.push({ ok: false, sourceId: source.id, targetId: tid, error: 'cible inconnue' }); else results.push(VivaInfluence.apply(source, target, strength == null ? .05 : strength, dims, merge(ctx, { sourceId: source.id }))); }.bind(this)); return results.length === 1 ? results[0] : results; }; VivaCore.prototype.applyInfluence = VivaCore.prototype.influence;
  VivaCore.prototype.mutualInfluence = function (aId, bId, strength, dims, context) { var a = this.requireAgent(aId); var b = this.requireAgent(bId); return VivaInfluence.mutual(a, b, strength, dims, context); }; VivaCore.prototype.mutual = VivaCore.prototype.mutualInfluence;
  VivaCore.prototype.propagate = function (options, maybeStrength) { var opts = typeof options === 'number' ? { strength: options } : (options || {}); if (maybeStrength != null) opts.strength = maybeStrength; var agents = opts.agentIds ? opts.agentIds.map(function (id) { return this.get(id); }.bind(this)).filter(Boolean) : this.list(); return VivaInfluence.propagate(agents, opts); }; VivaCore.prototype.step = function (options) { var result = this.propagate(options || { strength: .02 }); this._persist(); return result; };

  VivaCore.prototype.schedule = function (agentId, handlerOrType, options, maybeOptions) { var opts = clone(options || {}); if (maybeOptions) opts = merge(opts, maybeOptions); if (handlerOrType == null) handlerOrType = opts.type || 'viva-tick'; var job = this.scheduler.schedule(agentId, handlerOrType, opts); this._persist(); return job; }; VivaCore.prototype.scheduleOnce = function (agentId, handler, options) { return this.scheduler.scheduleOnce(agentId, handler, options || {}); }; VivaCore.prototype.scheduleRecurring = function (agentId, handler, intervalMs, options) { return this.scheduler.scheduleRecurring(agentId, handler, intervalMs, options || {}); };
  VivaCore.prototype.scheduleCommunity = function (handlerOrType, options) { var opts = clone(options || {}); var ids = opts.agentIds || opts.targets || Object.keys(this.agents); if (opts.all === false) return [this.scheduler.schedule(opts.agentId || null, handlerOrType || 'community', opts)]; var out = []; ids.forEach(function (id) { var per = clone(opts); per.payload = merge(opts.payload || {}, { community: true, agentId: id }); delete per.agentIds; delete per.targets; out.push(this.scheduler.schedule(id, handlerOrType || 'viva-tick', per)); }.bind(this)); return out; }; VivaCore.prototype.scheduleShared = VivaCore.prototype.scheduleCommunity; VivaCore.prototype.scheduleAll = VivaCore.prototype.scheduleCommunity;
  VivaCore.prototype.tick = function (now, options) { var executed = this.scheduler.tick(now, options); this._persist(); return executed; }; VivaCore.prototype.runDue = VivaCore.prototype.tick; VivaCore.prototype.start = function (intervalMs) { this.scheduler.start(intervalMs); return this; }; VivaCore.prototype.stop = function () { this.scheduler.stop(); return this; };

  VivaCore.prototype.personalTask = function (agentId, title, details) { return this.requireAgent(agentId).addPersonalTask(title, details); }; VivaCore.prototype.professionalTask = function (agentId, title, details) { return this.requireAgent(agentId).addProfessionalTask(title, details); }; VivaCore.prototype.addPersonalTask = VivaCore.prototype.personalTask; VivaCore.prototype.addProfessionalTask = VivaCore.prototype.professionalTask; VivaCore.prototype.completeTask = function (agentId, taskId, result) { return this.requireAgent(agentId).completeTask(taskId, result); };
  VivaCore.prototype.socialGraph = function () { var nodes = this.list().map(function (a) { return { id: a.id, name: a.name, kind: a.kind, cosId: a.cosId, atId: a.cosId, personality: a.personality.toObject(), vector: a.vector.toObject(), skills: a.skills.toObject(), passions: a.passions.toObject(), ambitions: a.ambitions.toObject(), independent: true }; }); var edges = []; this.list().forEach(function (a) { (a.relations.edges || []).forEach(function (e) { edges.push(merge(clone(e), { source: e.from || a.id, target: e.to || e.otherId, fromId: e.from || a.id, toId: e.to || e.otherId, weight: num(e.strength, num(e.affinity, .5)) })); }); }); return { nodes: nodes, edges: edges, links: clone(edges), relations: clone(edges) }; }; VivaCore.prototype.relations = VivaCore.prototype.socialGraph; VivaCore.prototype.socialRelations = VivaCore.prototype.socialGraph;

  // COS v4 / COSMini / COSConnect / COSDialect / CosAlnum
  VivaCore.prototype.cosIdFor = function (agentId, n) { var a = this.get(agentId); return a ? a.cosId : atId(cosIdClean(agentId || ('VIVA' + (n || 1)))); };
  VivaCore.prototype.cosRule = function (agentId, fn, params, targets, options) { var a = this.requireAgent(agentId); var p = listify(params || []).map(str); var t = listify(targets || []).map(function (x) { return cosIdClean(x && x.id ? x.id : x); }).filter(Boolean); var target = t.length ? t.join(',') : listify((options && options.targets) || []).join(','); return a.cosId + ':' + str(fn || 'evolve') + '|' + p.join(',') + '|' + target; };
  VivaCore.prototype.toCOS = function (agentId) { var list = agentId ? [this.requireAgent(agentId)] : this.list(); var body = list.map(function (a) { return '    <' + a.cosKey + '>' + a.name + '↔️' + (a.role || a.specialty || 'SuperBot') + '↔️' + a.cosId + '</' + a.cosKey + '>'; }).join('\n'); var values = list.map(function (a) { return a.cosId; }).join(' '); var rules = list.map(function (a) { return a.cosId + ':evolve|experience,valence|' + list.filter(function (x) { return x !== a; }).slice(0, 2).map(function (x) { return x.cosKey; }).join(','); }).join('\n'); return '<cos id="viva">\n  <Value>\n    ' + values + '\n' + body + '\n    C1↔P1\n    Set\n  </Value>\n  <script type="text/cos" id="cm">\n' + rules + '\n@VIVA1:philosophy|thesis,antithesis,synthesis|VIVA2,VIVA3\n@ID\n@ID:fn|param1,param2|cible1,cible2\nC1↔P1\nSet\n  </script>\n</cos>'; }; VivaCore.prototype.renderCOS = VivaCore.prototype.toCOS; VivaCore.prototype.cosCore = VivaCore.prototype.toCOS;
  function parseCOSRule(rule) { var raw = str(rule || '').trim(); if (!raw) return null; var COS4 = findCOS4(); if (COS4 && typeof COS4.parseRule === 'function') { try { var parsed = COS4.parseRule(raw); if (parsed) return { id: cosIdClean(parsed.id), fn: parsed.fn || 'evolve', params: parsed.params || [], targets: (parsed.targets || []).map(cosIdClean).filter(Boolean), raw: raw }; } catch (e) {} } var m = raw.match(/^@?([A-Za-z0-9]+)(?::([^|]+)(?:\|([^|]*))?(?:\|([\s\S]*))?)?$/); if (!m) return null; return { id: cosIdClean(m[1]), fn: (m[2] || '').trim() || 'evolve', params: m[3] == null || m[3].trim() === '' ? [] : m[3].split(',').map(function (x) { return x.trim(); }), targets: m[4] == null || m[4].trim() === '' ? [] : m[4].split(/[\s,>+]+/).map(cosIdClean).filter(Boolean), raw: raw }; }
  VivaCore.prototype.parseCOSRule = parseCOSRule; VivaCore.prototype.parseRule = parseCOSRule;
  VivaCore.prototype.runCOSRule = function (rule, payload, options) { var opts = options || {}; var raw = typeof rule === 'string' ? rule.trim() : str(rule); if (/^@[A-Za-z0-9]+$/.test(raw)) { var simple = this.get(raw); return simple ? { ok: true, agent: simple.toJSON(), id: simple.id, cosId: simple.cosId } : { ok: false, error: 'SuperBot inconnu', rule: raw }; } var parsed = parseCOSRule(raw); if (!parsed) return { ok: false, error: 'règle COS invalide', rule: raw }; var agent = this.get(parsed.id); if (!agent) return { ok: false, error: 'SuperBot inconnu', id: parsed.id, rule: raw }; var fn = parsed.fn || 'evolve'; var params = parsed.params || []; var targets = parsed.targets || []; var data = merge(payload || {}, opts.payload || {}); var fnLower = fn.toLowerCase();
  if (fnLower === 'evolve' || fnLower === 'evolution' || fnLower === 'experience' || fnLower === 'viva-evolve') { var exp = merge({ type: 'cos-evolve', content: params.join(' ') || data.content || data.type || fn, intensity: num(data.intensity, .5), valence: num(data.valence, 0), relatedAgentIds: targets, tags: ['cos', 'viva'], source: 'COS' }, data); if (params.length && !data.content) exp.content = params.join(' '); if (params.length && !data.amount) exp.amount = num(params[0], .05); var evolved = this.evolve(agent.id, exp); var influences = []; targets.forEach(function (tid) { if (this.get(tid)) influences.push(this.influence(agent.id, tid, num(data.strength || params[0], .05))); }.bind(this)); return { ok: true, agentId: agent.id, fn: fn, params: params, targets: targets, result: evolved, influences: influences }; }
  if (fnLower === 'influence' || fnLower === 'influencer' || fnLower === 'mutualinfluence') { var strength = num(params[0] || data.strength || data.influence, .05); var influenceTargets = targets.length ? targets : [data.targetId].concat(data.targets || []); influenceTargets = influenceTargets.filter(Boolean); if (!influenceTargets.length) influenceTargets = ['all']; return { ok: true, result: this.influence(agent.id, influenceTargets, strength, data.dims || null, data) }; }
  if (fnLower === 'memory' || fnLower === 'memoriser' || fnLower === 'mémoriser' || fnLower === 'remember') { return { ok: true, result: agent.memory.add(params.join(' ') || data.content || data, { type: 'cos', source: 'COS', relatedAgentIds: targets }) }; }
  if (fnLower === 'personaltask' || fnLower === 'tachepersonnelle' || fnLower === 'tâchepersonnelle' || fnLower === 'personal') { return { ok: true, result: this.personalTask(agent.id, params[0] || data.title || data.content || 'Tâche personnelle', merge(data, { relatedAgentIds: targets })) }; }
  if (fnLower === 'professionaltask' || fnLower === 'tacheprofessionnelle' || fnLower === 'tâcheprofessionnelle' || fnLower === 'professional') { return { ok: true, result: this.professionalTask(agent.id, params[0] || data.title || data.content || 'Tâche professionnelle', merge(data, { relatedAgentIds: targets })) }; }
  if (fnLower === 'schedule' || fnLower === 'planifier' || fnLower === 'scheduler') { return { ok: true, result: this.schedule(agent.id, params[0] || data.type || 'viva-tick', { payload: data, delayMs: num(params[1] || data.delayMs, 0) }) }; }
  var event = new VivaEvent(fn, merge(data, { params: params, targets: targets }), agent.id, targets); var agentEmit = agent.emit ? agent.emit(fn, event) : null; var connect = findCOSConnect(); var cosResult = null; if (connect && typeof connect.call === 'function') { try { cosResult = connect.call(agent.cosKey + fn, data); } catch (e) { cosResult = { ok: false, error: errMsg(e) }; } } return { ok: true, agentId: agent.id, fn: fn, params: params, targets: targets, event: event, agentEmit: agentEmit, cosResult: cosResult }; }; VivaCore.prototype.dispatchCOS = VivaCore.prototype.runCOSRule; VivaCore.prototype.runCOS = VivaCore.prototype.runCOSRule;
  VivaCore.prototype.registerCOS = function (agentId) { var agents = agentId ? [this.requireAgent(agentId)] : this.list(); var connect = findCOSConnect(); var mini = findCOSMini(); var registered = []; agents.forEach(function (a) { var key = a.cosKey; if (connect && typeof connect.registerFn === 'function') { try { connect.registerFn(key, function (payload) { return a.emit('cos', payload); }, 'FUNCTION'); } catch (e) {} } else if (connect && typeof connect.register === 'function') { try { connect.register(key, 'FUNCTION', function (payload) { return a.emit('cos', payload); }, { source: 'VIVA' }); } catch (e) {} } if (mini && typeof mini.block === 'function') { try { mini.block(key, 'VIVA', a.cosId, { id: key }); } catch (e) {} } registered.push({ id: key, cosId: a.cosId, name: a.name }); }); return registered; };

  // BLLM / BLM
  VivaCore.prototype.connectBLLM = function (payload, agentId, options) { var agents = this.list(); var intention = typeof payload === 'string' ? payload : (payload && (payload.intention || payload.type || payload.content)) || 'message'; var sessionAgent = agentId ? this.get(agentId) : this.get('BLLM-003') || this.get('blm') || agents[0]; var BLLM = findBLLM(); var result = null; if (BLLM && typeof BLLM.selectionner === 'function' && options && options.dispatch === true) { try { result = BLLM.selectionner(intention, options.perimetre !== false, options.bibliotheques || []); } catch (e) { result = { ok: false, error: errMsg(e) }; } } return { ok: !!BLLM, connected: !!BLLM, agents: BLLM_BLOCKS, orcEntree: BLLM_BLOCKS[0], orcRoutage: BLLM_BLOCKS[1], orcSession: BLLM_BLOCKS[2], agentId: sessionAgent ? sessionAgent.id : null, payload: clone(payload || {}), result: result }; }; VivaCore.prototype.dispatchBLLM = VivaCore.prototype.connectBLLM; VivaCore.prototype.routeBLLM = VivaCore.prototype.connectBLLM;
  VivaCore.prototype.connectBLM = function (name, payload, agentId) { var BLM = findBLM(); var semanti = findSemanti(); var source = name || 'Sémanti'; var agent = agentId ? this.get(agentId) : this.get(source); var result = null; if (source === 'Sémanti' && semanti && typeof semanti.buildSystemPrompt === 'function') { try { result = semanti.buildSystemPrompt(agent ? agent.toJSON() : { id: 'viva', name: 'VIVA' }, memoryText(payload || ''), { botId: agent ? agent.id : 'viva' }); } catch (e) { result = { ok: false, error: errMsg(e) }; } } return { ok: !!(BLM || semanti || agent), connected: !!(BLM || semanti), name: source, superbots: BLM_SUPERBOTS, agentId: agent ? agent.id : null, result: result }; };
  VivaCore.prototype.connectSemanti = function (payload, agentId) { return this.connectBLM('Sémanti', payload, agentId); }; VivaCore.prototype.connectMatrixia = function (payload, agentId) { return this.connectBLM('Matrixia', payload, agentId); }; VivaCore.prototype.connectConnexia = function (payload, agentId) { return this.connectBLM('Connexia', payload, agentId); }; VivaCore.prototype.connectLoeil = function (payload, agentId) { return this.connectBLM('L\'Œil', payload, agentId); }; VivaCore.prototype.connectBtBGolemotor = function (payload, agentId) { return this.connectBLM('BtB↔Golemotor', payload, agentId); };
  VivaCore.prototype.connectSuperBots = function (specs, options) { return this.registerSuperBots(specs, options); };

  // Recyclor / Golemotor
  VivaCore.prototype.connectRecyclor = function () { this.recyclor = findRecyclor() || this.recyclor; var cls = findRecyclorClass(); return { ok: !!(this.recyclor || cls), instanceAvailable: !!this.recyclor, classAvailable: !!cls, recyclor: !!this.recyclor, name: 'Recyclor', safeMode: true, destructiveOperationsRequireConfirmation: true }; };
  VivaCore.prototype.recycle = function (agentId, payload, options) { var opts = options || {}; var agent = this.requireAgent(agentId); var data = payload == null ? agent.snapshot() : clone(payload); var recyclor = this.recyclor || findRecyclor(); if (!recyclor) return { ok: false, connected: false, error: 'Recyclor indisponible', data: data }; if (typeof recyclor.copierFidele === 'function') { var result = recyclor.copierFidele(JSON.stringify(data), { task: { attributs: {}, valeurs: {} }, utilisateur: {}, bot: { id: agent.id, name: agent.name } }); return { ok: !!result.fidele, result: result }; } if (typeof recyclor.backupSante === 'function') return { ok: true, result: recyclor.backupSante(data, 'VIVA ' + agent.id) }; return { ok: true, connected: true, reason: 'Recyclor détecté sans méthode sûre automatique' }; };
  VivaCore.prototype.connectGolemotor = function () { this.golemotor = findGolemotor() || this.golemotor; this.goleMotor = this.golemotor; return { ok: !!this.golemotor, connected: !!this.golemotor, name: 'Golemotor', alias: 'GoleMotor', api: this.golemotor ? Object.keys(this.golemotor).slice(0, 50) : [] }; }; VivaCore.prototype.connectGoleMotor = VivaCore.prototype.connectGolemotor;
  VivaCore.prototype.recycleGolemotor = function (agentId, payload, nextState, options) { var agent = this.requireAgent(agentId); var g = findGolemotor(); if (!g) return { ok: false, connected: false, error: 'Golemotor indisponible' }; var data = payload || agent.snapshot(); if (typeof g.creerElement === 'function' && typeof g.cycleRecyclage === 'function') { var el = g.creerElement({ id: agent.id + '-viva', type: 'memoire', octets: JSON.stringify(data).length }); var out = g.cycleRecyclage(el, nextState || 'passif'); return { ok: !!(out && out.ok), result: out }; } return { ok: true, connected: true }; };

  // CPU / GPU
  VivaCore.prototype.connectCPU = function () { return { ok: true, connected: true, cpu: this.cpu.detect(), viaCPUGPU: !!existingCPUGPU(), name: 'VivaCPU' }; }; VivaCore.prototype.connectGPU = function () { var d = this.gpu.detect(); return { ok: true, connected: true, gpu: d, backend: !!d.backendReel, name: 'VivaGPU', honest: 'gpuUsed=true seulement si un backend GPU réel a exécuté' }; }; VivaCore.prototype.connectCPUGPU = function () { return { cpu: this.connectCPU(), gpu: this.connectGPU(), existing: !!existingCPUGPU() }; };
  VivaCore.prototype.runCPU = function (pattern, data, payload) { return this.cpu.run(pattern, data, payload); }; VivaCore.prototype.runGPU = function (task, payload, options) { return this.gpu.execute(task, payload, options || {}); }; VivaCore.prototype.compute = function (kind, task, payload, options) { if (kind === 'gpu') return this.runGPU(task, payload, options); return this.runCPU(task, payload, options); };

  VivaCore.prototype.connectEngines = function (options) { var opts = options || {}; var out = { cos: null, bllm: null, blm: null, recyclor: null, golemotor: null, cpu: null, gpu: null }; try { out.cos = this.registerCOS(); } catch (e) { out.cos = { ok: false, error: errMsg(e) }; } try { out.bllm = this.connectBLLM(); } catch (e) { out.bllm = { ok: false, error: errMsg(e) }; } try { out.blm = this.connectBLM(); } catch (e) { out.blm = { ok: false, error: errMsg(e) }; } try { out.recyclor = this.connectRecyclor(); } catch (e) { out.recyclor = { ok: false, error: errMsg(e) }; } try { out.golemotor = this.connectGolemotor(); } catch (e) { out.golemotor = { ok: false, error: errMsg(e) }; } try { out.cpu = this.connectCPU(); } catch (e) { out.cpu = { ok: false, error: errMsg(e) }; } try { out.gpu = this.connectGPU(); } catch (e) { out.gpu = { ok: false, error: errMsg(e) }; } this.connections = merge(this.connections || clone(CONNECTIONS), { runtime: out }); return out; }; VivaCore.prototype.connectCOS = function (agentId) { return this.registerCOS(agentId); }; VivaCore.prototype.connectViva = VivaCore.prototype.connectEngines;

  // ---------------------------------------------------------------- snapshot / persistence
  VivaCore.prototype.snapshot = function () { var agents = {}; var personal = {}; var professional = {}; this.list().forEach(function (a) { var j = a.toJSON(); agents[a.id] = j; personal[a.id] = clone(j.life.personal); professional[a.id] = clone(j.life.professional); }); var relations = []; this.list().forEach(function (a) { (a.relations.edges || []).forEach(function (e) { relations.push(clone(e)); }); }); return { version: VERSION, name: NAME, fullName: FULL_NAME, createdAt: this.createdAt, updatedAt: this.updatedAt, agents: agents, relations: relations, socialGraph: this.socialGraph(), personal: personal, professional: professional, shared: clone(this.shared), community: clone(this.community), events: clone(this.events.slice(-200)), scheduler: this.scheduler.toJSON(), connections: clone(this.connections), cos: this.toCOS(), cosCore: this.toCOS(), metadata: { agentCount: Object.keys(agents).length, individualVectors: true, mutualInfluence: true, experienceDrivenEvolution: true, persistentIdentity: true, personalProfessionalIndependent: true, commonScheduler: true, commonBehaviorImposed: false, superbots: SUPERBOT_NAMES, bllm: BLLM_BLOCKS, blm: BLM_SUPERBOTS } }; }; VivaCore.prototype.toJSON = VivaCore.prototype.snapshot; VivaCore.prototype.state = VivaCore.prototype.snapshot;
  VivaCore.prototype.restore = function (json, options) { var opts = options || {}; var s = typeof json === 'string' ? JSON.parse(json) : (json || {}); if (opts.replace !== false) { this.agents = {}; this.agentsById = this.agents; } var incomingAgents = s.agents || s.superbots || s.bots || []; var entries = Array.isArray(incomingAgents) ? incomingAgents.map(function (a) { return [a.id, a]; }) : Object.keys(incomingAgents).map(function (k) { return [k, incomingAgents[k]]; }); entries.forEach(function (pair) { var raw = pair[1] || {}; raw.id = raw.id || pair[0]; raw.name = raw.name || (raw.identity && raw.identity.name) || raw.id; var a = VivaAgent.fromJSON(raw); this.register(a, { overwrite: true, persist: false }); }.bind(this)); this.events = clone(s.events || []); this.shared = clone(s.shared || {}); this.community = clone(s.community || s.shared || {}); this.createdAt = s.createdAt || this.createdAt; this.updatedAt = s.updatedAt || nowISO(); if (opts.restoreScheduler && s.scheduler) { var restoredScheduler = VivaScheduler.fromJSON(s.scheduler); restoredScheduler.core = this; this.scheduler = restoredScheduler; var self = this; this.scheduler.on('run', function () { self._persist(); }); } this.reindex(); if (opts.persist !== false && this.autoPersist) this._persist(); return this; }; VivaCore.prototype.load = function (key, options) { var raw = this.persistence.load(key || this.storageKey, null); if (!raw) return { ok: false, error: 'aucun état VIVA sauvegardé', key: key || this.storageKey }; this.restore(raw, options || {}); return { ok: true, key: key || this.storageKey }; }; VivaCore.prototype.save = function (key, options) { var target = key || this.storageKey; return this.persistence.save(target, this.snapshot(), options); }; VivaCore.prototype.persist = VivaCore.prototype.save; VivaCore.prototype.exportJSON = function () { return JSON.stringify(this.snapshot(), null, 2); }; VivaCore.prototype.importJSON = function (json, options) { return this.restore(json, options || {}); }; VivaCore.prototype.saveJSON = function (file) { return this.persistence.saveJSON(this.snapshot(), file || this.persistence.file || DEFAULT_JSON_FILE); }; VivaCore.prototype.loadJSON = function (file, options) { var target = file || this.persistence.file || DEFAULT_JSON_FILE; var raw = this.persistence.loadJSON(target, null); if (!raw) return { ok: false, error: 'JSON absent ou invalide', file: target }; this.restore(raw, options || {}); return { ok: true, file: target }; };
  VivaCore.prototype.destroy = function () { this.stop(); };

  // ---------------------------------------------------------------- exports
  var api = { VERSION: VERSION, version: VERSION, NAME: NAME, FULL_NAME: FULL_NAME, name: NAME, DEFAULT_STORAGE_KEY: DEFAULT_STORAGE_KEY, DEFAULT_DIMENSIONS: clone(DEFAULT_DIMENSIONS), DEFAULT_PERSONALITY: clone(DEFAULT_PERSONALITY), DEFAULT_SKILLS: clone(DEFAULT_SKILLS), DEFAULT_PASSIONS: clone(DEFAULT_PASSIONS), DEFAULT_AMBITIONS: clone(DEFAULT_AMBITIONS), SUPERBOT_NAMES: clone(SUPERBOT_NAMES), SUPERBOT_PROFILES: clone(SUPERBOT_PROFILES), BLLM_BLOCKS: clone(BLLM_BLOCKS), BLM_SUPERBOTS: clone(BLM_SUPERBOTS), BLM: clone(BLM_SUPERBOTS), BLLM: clone(BLLM_BLOCKS), COS_CONNECTIONS: clone(COS_CONNECTIONS), CONNECTIONS: clone(CONNECTIONS), VivaAgent: VivaAgent, VivaVector: VivaVector, VivaMemory: VivaMemory, VivaRelations: VivaRelations, VivaLife: VivaLife, VivaScheduler: VivaScheduler, VivaPersistence: VivaPersistence, VivaState: VivaState, VivaEvent: VivaEvent, VivaInfluence: VivaInfluence, VivaCPU: VivaCPU, VivaGPU: VivaGPU, VivaCore: VivaCore, parseCOSRule: parseCOSRule, uid: uid, slug: slug, clone: clone };
  api.VIVA = api; api.Viva = api; api.COS_CORE_VIVA = ['<cos id="viva">', '<Value>@VIVA1...</Value>', '</cos>', '@VIVA1', '@VIVA1:evolve|param1,param2|cible1,cible2', 'C1↔P1', 'Set', '@ID'].join('\n');
  return api;
});
