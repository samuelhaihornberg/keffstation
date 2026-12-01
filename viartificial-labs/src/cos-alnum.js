// src/cos-alnum.js — CosAlnum : JavaScript alphanumérique pour connexions COS.
// Un bloc : <script_LANG(NOM)...>...</script_LANG(NOM)> ou <cos_LANG(NOM)...>...</cos_LANG(NOM)> ; NOM alphanumérique.
// Un lien : A1->B2, A1 to B2, A1➡️B2, A1⬅️B2, A1↔B2. Aucun script exécuté ici.
'use strict';
(function (global) {
  var ID_RE = /^[A-Za-z0-9]+$/;
  var BLOCK_RE = /<(?:script|cos)_([A-Za-z0-9]+)(?:\(([A-Za-z0-9]+)\))?([^>]*)>([\s\S]*?)<\/(?:script|cos)_\1(?:\(\2\))?>/gi;
  var CONN_RE = /([A-Za-z0-9]+)\s*(->|=>|→|➡️|➡|to|⬅️|⬅|←|<-|↔)\s*([A-Za-z0-9]+)/gi;

  function clean(s) { return String(s == null ? '' : s).replace(/[^A-Za-z0-9]/g, ''); }
  function valid(s) { return ID_RE.test(String(s == null ? '' : s)); }
  function id(s, fallback) { return clean(s) || clean(fallback) || 'X'; }
  function lang(s) { return clean(s).toUpperCase() || 'TXT'; }

  function parseAttrs(src) {
    var attrs = {};
    String(src || '').replace(/([A-Za-z0-9_:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g, function (_, k, __, v1, v2, v3) {
      attrs[k] = v1 !== undefined ? v1 : (v2 !== undefined ? v2 : v3);
      return '';
    });
    return attrs;
  }

  function parseBlocks(src) {
    var out = [];
    var s = String(src || '').replace(/[︎️]/g, '');
    s.replace(BLOCK_RE, function (_, language, name, attrsSrc, body) {
      var attrs = parseAttrs(attrsSrc || '');
      var inferredName = /^(JS|C|FX|AU|SHOCK|WAVE|DOM|P|STAT|BTN|BOX|BODY|H|FX|VALUE|TASK|FUNCTION|ATTRIBUTE)(\d+)?$/i.test(language + '') ? null : null;
      var blockId = id(attrs.id || attrs.name || name || attrs.nom || attrs.attribut || attrs.valeur || attrs.value, language.toUpperCase());
      out.push({
        id: blockId,
        name: blockId,
        language: lang(attrs.lang || attrs.language || language),
        tag: 'script_' + lang(attrs.lang || attrs.language || language) + '(' + blockId + ')',
        cosTag: 'cos_' + lang(attrs.lang || attrs.language || language) + '(' + blockId + ')',
        attrs: attrs,
        code: String(body || '').trim(),
        content: String(body || '').trim()
      });
      return '';
    });
    return out;
  }

  function stripBlocks(src) { return String(src || '').replace(BLOCK_RE, ''); }

  function normalizeLink(a, b, op, order) {
    var reverse = /(?:⬅️|⬅|←|<-)/.test(op || '');
    var bidirectional = op === '↔';
    var from = reverse ? b : a;
    var to = reverse ? a : b;
    return { id: clean(a) + clean(b), order: order || 0, op: op, from: from, to: to, de: from, vers: to, donneur: from, receveur: to, bidirectional: bidirectional };
  }

  function parseConnections(src) {
    var out = [];
    var s = stripBlocks(src).replace(/[︎️]/g, '');
    var coRe = /<co[^>]*>([\s\S]*?)<\/co>/gi;
    var used = {};
    function addFrom(text) {
      var re = new RegExp(CONN_RE.source, CONN_RE.flags);
      var m;
      while ((m = re.exec(text))) {
        var link = normalizeLink(id(m[1]), id(m[3]), m[2], out.length);
        var key = link.from + '>' + link.to + '>' + link.op;
        if (!used[key]) { used[key] = true; out.push(link); }
      }
    }
    var insideCo = [];
    s = s.replace(coRe, function (_, inner) { insideCo.push(inner); return ' '; });
    insideCo.forEach(addFrom);
    // Hors balises script/cos_, accepter un lien par ligne / point-virgule, sans analyser le code interne.
    s.replace(/<\/?cos(?:_[A-Za-z0-9]+(?:\([A-Za-z0-9]+\))?)?[^>]*>|<\/cos>/gi, ' ').split(/\n|;/).forEach(addFrom);
    return out;
  }

  function topo(graph) {
    var nodes = {}, indeg = {}, edges = {};
    graph.blocks.forEach(function (b) { nodes[b.id] = true; indeg[b.id] = 0; edges[b.id] = []; });
    graph.links.forEach(function (l) {
      if (!nodes[l.from]) { nodes[l.from] = true; indeg[l.from] = 0; edges[l.from] = []; }
      if (!nodes[l.to]) { nodes[l.to] = true; indeg[l.to] = 0; edges[l.to] = []; }
      edges[l.from].push(l.to); indeg[l.to]++;
      if (l.bidirectional) { edges[l.to].push(l.from); indeg[l.from]++; }
    });
    var ready = Object.keys(indeg).filter(function (n) { return indeg[n] === 0; }).sort();
    var order = [];
    while (ready.length) {
      var n = ready.shift(); order.push(n);
      (edges[n] || []).forEach(function (m) { if (--indeg[m] === 0) ready.push(m); });
      ready.sort();
    }
    if (order.length < Object.keys(nodes).length) {
      // Cycle : conserver les blocs, ordre documentaire stable ; pas d'exécution cachée.
      Object.keys(nodes).forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });
      return { order: order, acyclic: false };
    }
    return { order: order, acyclic: true };
  }

  function graphFrom(blocks, links) {
    var graph = { blocks: blocks || [], links: links || [] };
    var t = topo(graph);
    graph.order = t.order; graph.acyclic = t.acyclic;
    return graph;
  }

  function connect(a, b) { return id(a) + '->' + id(b); }

  function emitJS(graph) {
    var lines = ['(function(COS){', '  /* CosAlnum — connexions alphanumériques, blocs multi-langages ; rien n\'est exécuté automatiquement. */'];
    graph.blocks.forEach(function (b) {
      lines.push('  COS.block(' + JSON.stringify(b.id) + ',' + JSON.stringify(b.language) + ',' + JSON.stringify(b.code) + ');');
    });
    graph.links.forEach(function (l) {
      lines.push('  COS.connect(' + JSON.stringify(l.from) + ',' + JSON.stringify(l.to) + (l.bidirectional ? ',true' : '') + ');');
    });
    if (graph.order && graph.order.length) lines.push('  COS.order=' + JSON.stringify(graph.order) + ';');
    lines.push('})(window.COSMini||window.CosAlnum);');
    return lines.join('\n');
  }

  var api = { ID_RE: ID_RE, clean: clean, valid: valid, id: id, lang: lang, parseAttrs: parseAttrs, parseBlocks: parseBlocks, parseConnections: parseConnections, stripBlocks: stripBlocks, connect: connect, graph: graphFrom, topo: topo, emitJS: emitJS, normalizeLink: normalizeLink };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CosAlnum = api;
})(typeof window !== 'undefined' ? window : global);
