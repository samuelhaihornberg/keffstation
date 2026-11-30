// src/cos-mini.js — COS Mini : bibliothèque ultra courte de COS.
// <cos><co>A1->B2</co></cos> + <script_LANG(A1)>code</script_LANG(A1)>.
// Blocs multi-langages connectés par IDs alphanumériques ; rien n'est exécuté caché.
'use strict';
(function (global) {
  var Alnum = global.CosAlnum;
  if (!Alnum && typeof require === 'function') { try { Alnum = require('./cos-alnum.js'); } catch (e) {} }
  var blocks = [];
  var links = [];

  function parse(src) {
    var source = String(src || '');
    var b = Alnum ? Alnum.parseBlocks(source) : [];
    var l = Alnum ? Alnum.parseConnections(source) : [];
    var graph = Alnum ? Alnum.graph(b, l) : { blocks: b, links: l, order: [], acyclic: true };
    // Préserver les définitions COS existantes sans casser le parser BLM.
    graph.defs = {
      attributs: extractDefs(source, 'attribut'),
      fonctions: extractDefs(source, 'fonction'),
      co: extractDefs(source, 'co'),
      cos: extractDefs(source, 'cos')
    };
    graph.source = source;
    return graph;
  }

  function extractDefs(src, tag) {
    var out = []; var re = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi'); var m;
    while ((m = re.exec(String(src || '')))) out.push(String(m[1] || '').trim());
    return out;
  }

  function connect(a, b, bidirectional) {
    var l = { from: String(a), to: String(b), de: String(a), vers: String(b), op: '->', bidirectional: !!bidirectional };
    links.push(l); return l;
  }

  function block(id, language, code, attrs) {
    var b = { id: String(id), name: String(id), language: String(language || 'TXT').toUpperCase(), code: String(code || ''), content: String(code || ''), attrs: attrs || {} };
    blocks.push(b); return b;
  }

  function connectBlocks(list, edges) {
    var graph = Alnum ? Alnum.graph(list || blocks, edges || links) : { blocks: list || blocks, links: edges || links, order: [], acyclic: true };
    return graph;
  }

  function toJS(graph) { return Alnum ? Alnum.emitJS(graph) : ''; }

  function run(graph, input, handlers) {
    // Exécute seulement les callbacks explicitement fournis, dans l'ordre topologique ; jamais eval().
    var order = graph.order || graph.blocks.map(function (b) { return b.id; });
    var byId = {}; graph.blocks.forEach(function (b) { byId[b.id] = b; });
    var results = {}; var value = input;
    order.forEach(function (id) {
      var b = byId[id]; if (!b) return;
      var fn = (handlers && (handlers[id] || handlers[b.language] || handlers[b.language.toLowerCase()]));
      if (typeof fn === 'function') { value = fn(value, b, results); results[id] = value; }
    });
    return { ok: true, order: order, results: results, value: value };
  }

  var api = {
    parse: parse, analyser: parse, read: parse, lire: parse,
    block: block, connect: connect, connectBlocks: connectBlocks, connecter: connectBlocks,
    toJS: toJS, emitJS: toJS, compile: toJS,
    run: run, executer: run,
    blocks: blocks, links: links,
    extractDefs: extractDefs
  };
  global.COSMini = api;
  global.COS = global.COS || api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : global);
