// src/cos-events.js — CosEvents / COSConnect : bibliothèque d'événements et de connexions typées.
// C1↔P1, fonctions, attributs, valeurs, tasks, patterns, éléments, blocs, data.
// IDs alphanumériques ; JS appelant ; aucune exécution cachée ; compatible COSMini/CosAlnum/BLM.
'use strict';
(function (global) {
  var TYPES = {
    FUNCTION: { aliases: ['function', 'fonction', 'fn', 'method', 'methode', 'js', 'JS', 'callable', 'action', 'C1'] },
    ATTRIBUTE: { aliases: ['attribute', 'attribut', 'attr', 'property', 'propriete', 'value', 'valeur', 'VALUE'] },
    VALUE: { aliases: ['value', 'valeur', 'data', 'donnee', 'donnees', 'output', 'input'] },
    TASK: { aliases: ['task', 'tache', 'tâche', 'job', 'operation', 'operation'] },
    PATTERN: { aliases: ['pattern', 'patterns', 'modele', 'motif', 'template'] },
    ELEMENT: { aliases: ['element', 'élément', 'html', 'node', 'noeud', 'target'] },
    BLOCK: { aliases: ['block', 'bloc', 'cos', 'co', 'script', 'script_*', 'bloc'] },
    DATA: { aliases: ['data', 'datas', 'donnee', 'donnees', 'dataset', 'json', 'value'] },
    JS: { aliases: ['js', 'javascript', 'script_JS', 'function', 'fonction'] },
    HTML: { aliases: ['html', 'element', 'node'] },
    CSS: { aliases: ['css', 'style'] },
    COS: { aliases: ['cos', 'co', 'connection'] },
    BLM: { aliases: ['blm', 'bllm', 'bloc'] },
    P1: { aliases: ['P1'] },
    C1: { aliases: ['C1'] }
  };

  var functions = {}, values = {}, attributes = {}, tasks = {}, patterns = {}, blocks = {}, listeners = {}, connections = [];
  var ID_RE = /^[A-Za-z0-9]+$/;

  function id(v) { return String(v == null ? '' : v).replace(/[^A-Za-z0-9]/g, ''); }
  function valid(v) { return ID_RE.test(String(v || '')); }
  function normType(t) { return String(t || 'VALUE').toUpperCase().replace(/[^A-Z0-9_*]/g, '_'); }

  function inferType(name, source, hint) {
    if (hint) return normType(hint);
    var n = String(name || '').toUpperCase(); var s = String(source || '');
    if (n === 'C1' || /\bact\s*\.\s*C1\b|\bfunction\s+C1\b|\bC1\s*\(/i.test(s)) return 'FUNCTION';
    if (n === 'P1' || /data-cos\s*=\s*["']?\s*P1\b|id=["']P1["']/i.test(s)) return 'ELEMENT';
    if (/^script_[A-Za-z0-9]+$/i.test(n)) return 'BLOCK';
    if (/^(0[0-9][0-9]|1[0-9][0-9])$/.test(n)) return 'BLM';
    return 'VALUE';
  }

  function register(name, type, value, meta) {
    var key = id(name); if (!key) throw new Error('COS ID alphanumérique requis');
    var rec = { id: key, type: normType(type || inferType(key)), value: value, meta: meta || {} };
    blocks[key] = rec;
    if (rec.type === 'FUNCTION' || rec.type === 'JS' || rec.type === 'TASK') { if (typeof value === 'function') functions[key] = value; tasks[key] = tasks[key] || value; }
    if (rec.type === 'ATTRIBUTE') attributes[key] = value;
    if (rec.type === 'PATTERN') patterns[key] = value;
    if (rec.type === 'VALUE' || rec.type === 'DATA' || rec.type === 'ELEMENT' || rec.type === 'P1') values[key] = value;
    return rec;
  }

  function registerFn(name, fn, type) { return register(name, type || 'FUNCTION', fn); }
  function setValue(name, value) { values[id(name)] = value; return value; }
  function getValue(name) { return values[id(name)]; }

  function connect(from, to, options) {
    var o = typeof options === 'string' ? { type: options } : (options || {});
    var a = id(from), b = id(to);
    var l = {
      from: a, to: b, id: a + b, op: o.op || '↔️', type: o.type || 'bidirectional',
      fromType: normType(o.fromType || inferType(a)), toType: normType(o.toType || inferType(b)),
      bidirectional: o.bidirectional !== undefined ? !!o.bidirectional : (o.type !== '->' && o.type !== 'unidirectional'),
      task: o.task || null, pattern: o.pattern || null, value: o.value
    };
    connections.push(l); return l;
  }

  function on(target, type, fn) { var key = id(target); (listeners[key] ||= []).push({ type: normType(type || '*'), fn: fn }); return fn; }
  function off(target, type, fn) { var key = id(target); listeners[key] = (listeners[key] || []).filter(function (x) { return !(x.fn === fn && (!type || x.type === normType(type))); }); }
  function emit(target, data, type) {
    var key = id(target); var list = (listeners[key] || []).slice(); var results = [];
    list.forEach(function (x) { if (x.type === '*' || !type || x.type === normType(type)) results.push(x.fn(data, { target: key, type: type || '*' })); });
    connections.filter(function (l) { return l.from === key || (l.bidirectional && l.to === key); }).forEach(function (l) {
      var next = l.from === key ? l.to : l.from; results.push(emit(next, data, type || l.type));
    });
    return results;
  }

  function call(name, data) {
    var key = id(name); var fn = functions[key] || tasks[key] || (blocks[key] && typeof blocks[key].value === 'function' ? blocks[key].value : null);
    if (typeof fn !== 'function') return { ok: false, id: key, error: 'COS FUNCTION non enregistrée', value: undefined };
    try { var out = fn(data); return { ok: true, id: key, value: out }; } catch (e) { return { ok: false, id: key, error: String((e && e.message) || e), value: undefined }; }
  }

  function run(name, data) { var r = call(name, data); emit(name, r, 'function'); return r; }

  function parse(src) {
    var source = String(src || '');
    var graph = global.COSMini ? global.COSMini.parse(source) : { blocks: [], links: [] };
    var out = { blocks: (graph.blocks || []).slice(), connections: (graph.links || []).slice(), source: source };
    (graph.blocks || []).forEach(function (b) { register(b.id, b.language === 'JS' ? 'JS' : (b.language || 'BLOCK'), b.code, b.attrs); });
    (graph.links || []).forEach(function (l) { connections.push(l); });
    return out;
  }

  function toJS(graphOrSource) {
    var g = typeof graphOrSource === 'string' ? parse(graphOrSource) : graphOrSource;
    var lines = ['/* CosEvents — JS alphanumérique + connexions typées */'];
    (g.blocks || []).forEach(function (b) { lines.push('COSConnect.register(' + JSON.stringify(b.id) + ',' + JSON.stringify(b.language || b.type || 'BLOCK') + ',' + JSON.stringify(b.code || b.value || '') + ');'); });
    (g.connections || g.links || []).forEach(function (l) {
      lines.push('COSConnect.connect(' + JSON.stringify(l.from || l.de) + ',' + JSON.stringify(l.to || l.vers) + ',{op:' + JSON.stringify(l.op || '↔️') + ',type:' + JSON.stringify(l.type || 'bidirectional') + ',fromType:' + JSON.stringify(l.fromType || inferType(l.from || l.de)) + ',toType:' + JSON.stringify(l.toType || inferType(l.to || l.vers)) + '});');
    });
    return lines.join('\n');
  }

  var api = {
    TYPES: TYPES, ID_RE: ID_RE, id: id, valid: valid, normType: normType, inferType: inferType,
    register: register, registerFn: registerFn, block: register, connect: connect, on: on, off: off, emit: emit,
    call: call, run: run, parse: parse, toJS: toJS,
    functions: functions, values: values, attributes: attributes, tasks: tasks, patterns: patterns, blocks: blocks, connections: connections, listeners: listeners,
    setValue: setValue, getValue: getValue
  };
  // C1/P1 ne sont pas des raccourcis cachés : C1 expose la vraie JS enregistrée, P1 la valeur réelle.
  Object.defineProperty(api, 'C1', { enumerable: true, get: function () { return functions.C1 || null; } });
  Object.defineProperty(api, 'P1', { enumerable: true, get: function () { return values.P1; } });
  global.CosEvents = api; global.COSConnect = api; global.CosConnect = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : global);
