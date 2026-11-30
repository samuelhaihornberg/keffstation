// src/cos-dialect.js — COS Dialect : dialectisation COS/KiffStation + réutilisation Cockpit.
// Analyse COS, Co/Cos, data-cos, scripts typés, balises, bibliothèques, langages ; rien cassé.
'use strict';
(function (global) {
  var SMART_BANNER_HTML = [
    '<div id="smartBanner" class="smart-banner" data-cos="SMART1" data-smart-banner="preloaded" role="button" tabindex="0" aria-label="Bannière intelligente">',
    '  <span class="smart-banner-emoji" aria-hidden="true">😀</span>',
    '  <strong class="smart-banner-title">Bannière intelligente</strong>',
    '  <span class="smart-banner-info">COS + HTML · clic · sons · animations · BLM</span>',
    '</div>'
  ].join('\n');

  var LANG_PATTERNS = [
    { language: 'COS', re: /<cos\b|<co\b|data-cos\b|<attribut\b|<fonction\b|<script_Alphanumerotation/i },
    { language: 'BLM', re: /<BLM\b|BLLM|\bBLM\d{3}\b|\b0[0-9][0-9]\b/i },
    { language: 'HTML', re: /<!DOCTYPE\s+html|<html\b|<body\b|<div\b|<button\b|<section\b/i },
    { language: 'CSS', re: /<style\b|\.([A-Za-z0-9_-]+)\s*\{|:root\b|@media\b|data-cos/i },
    { language: 'JS', re: /<script\b|=>|function\s+|const\s+|let\s+|var\s+|addEventListener|document\.|window\./i },
    { language: 'CO', re: /<co\b|↔️|↔|->|➡️|⬅️/i }
  ];

  function tagNames(src) {
    var out = {}; var re = /<\/?([A-Za-z][A-Za-z0-9_:-]*)\b/g; var m;
    while ((m = re.exec(String(src || '')))) out[m[1]] = true;
    return Object.keys(out).sort();
  }

  function scriptLangs(src) {
    var out = {}; var s = String(src || '');
    s.replace(/<script_([A-Za-z0-9]+)(?:\(|\s|>)/gi, function (_, lang) { out[lang.toUpperCase()] = true; return ''; });
    s.replace(/<script\b[^>]*\btype\s*=\s*["']([^"']+)["']/gi, function (_, type) { out[type.toUpperCase()] = true; return ''; });
    return Object.keys(out).sort();
  }

  function libraries(src) {
    var out = []; var seen = {}; var s = String(src || '');
    function add(kind, name) { name = String(name || '').trim(); if (!name) return; var key = kind + ':' + name; if (seen[key]) return; seen[key] = true; out.push({ kind: kind, name: name }); }
    s.replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi, function (_, v) { add('script', v); return ''; });
    s.replace(/<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*\bhref\s*=\s*["']([^"']+)["']/gi, function (_, v) { add('stylesheet', v); return ''; });
    s.replace(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*\brel\s*=\s*["']stylesheet["']/gi, function (_, v) { add('stylesheet', v); return ''; });
    s.replace(/\bimport\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g, function (_, v) { add('import', v); return ''; });
    s.replace(/\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g, function (_, v) { add('require', v); return ''; });
    s.replace(/<script_Alphanumerotation\(aconnecter\)>/gi, function () { add('cos-css', 'script_Alphanumerotation(aconnecter)'); return ''; });
    s.replace(/<script_([A-Za-z0-9]+)\(/gi, function (_, lang) { add('cos-script', 'script_' + lang); return ''; });
    return out;
  }

  function ids(src) {
    var out = {}; var s = String(src || '');
    s.replace(/\bdata-cos\s*=\s*(?:["']\s*([A-Za-z0-9]+)\s*["']|([A-Za-z0-9]+))/gi, function (_, quoted, bare) { out[quoted || bare] = true; return ''; });
    s.replace(/\bid\s*=\s*(?:["']\s*([A-Za-z0-9]+)\s*["']|([A-Za-z0-9]+))/gi, function (_, quoted, bare) { out[quoted || bare] = true; return ''; });
    s.replace(/\bname\s*=\s*(?:["']\s*([A-Za-z0-9]+)\s*["']|([A-Za-z0-9]+))/gi, function (_, quoted, bare) { out[quoted || bare] = true; return ''; });
    return Object.keys(out).sort();
  }

  function dataCosIds(src) {
    var out = {}; var s = String(src || '');
    s.replace(/\bdata-cos\s*=\s*(?:["']\s*([A-Za-z0-9]+)\s*["']|([A-Za-z0-9]+))/gi, function (_, quoted, bare) { out[quoted || bare] = true; return ''; });
    return Object.keys(out).sort();
  }

  function defs(src, tag) {
    var out = []; var re = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi'); var m;
    while ((m = re.exec(String(src || '')))) out.push(String(m[1] || '').trim());
    return out;
  }

  function languages(src) {
    var s = String(src || ''); var out = {};
    LANG_PATTERNS.forEach(function (p) { if (p.re.test(s)) out[p.language] = true; });
    scriptLangs(s).forEach(function (l) { out[l] = true; });
    return Object.keys(out).sort();
  }

  function analyze(src) {
    var source = String(src || '');
    var COSMini = global.COSMini;
    var graph = COSMini ? COSMini.parse(source) : { blocks: [], links: [], order: [], defs: { attributs: [], fonctions: [], co: [], cos: [] } };
    var connections = graph.links || [];
    return {
      dialect: 'KiffStation COS / Co/Cos + CosAlnum',
      l3: { compression: false, note: 'dialectisation, pas troncature ; aucune définition supprimée' },
      sourceLength: source.length,
      tags: tagNames(source),
      tagNames: tagNames(source),
      ids: ids(source),
      dataCos: dataCosIds(source),
      attributs: defs(source, 'attribut'),
      fonctions: defs(source, 'fonction'),
      attributsDefs: defs(source, 'attribut'),
      fonctionsDefs: defs(source, 'fonction'),
      connections: connections,
      liens: connections,
      blocks: graph.blocks || [],
      scriptBlocks: graph.blocks || [],
      scriptLangs: scriptLangs(source),
      languages: languages(source),
      libraries: libraries(source),
      bibliotheques: libraries(source),
      order: graph.order || [],
      acyclic: graph.acyclic,
      defs: graph.defs || {},
      smartBanner: /id=["']smartBanner["']/.test(source),
      preserves: ['<attribut>', '<fonction>', '<co>', '<cos>', 'data-cos', 'script_*', 'script_Alphanumerotation(aconnecter)', 'BLM', 'BLLM', 'Co/Cos', 'HTML', 'CSS', 'JS'],
      cosMini: !!COSMini,
      cosAlnum: !!global.CosAlnum
    };
  }

  function injectSmartBanner(source) {
    var s = String(source || '');
    if (/id=["']smartBanner["']/.test(s)) return s;
    var banner = SMART_BANNER_HTML;
    if (/<body\b[^>]*>/i.test(s)) return s.replace(/<body\b[^>]*>/i, function (m) { return m + '\n' + banner + '\n'; });
    if (/<div\s+class=["']box["']/i.test(s)) return s.replace(/<div\s+class=["']box["']/i, banner + '\n<div class="box"');
    return banner + '\n' + s;
  }

  function toCOS(graphOrSource) {
    var g = typeof graphOrSource === 'string' ? (global.COSMini ? global.COSMini.parse(graphOrSource) : { blocks: [], links: [] }) : graphOrSource;
    var lines = ['<cos>'];
    (g.blocks || []).forEach(function (b) {
      lines.push('  <script_' + String(b.language || 'TXT').toUpperCase() + '(' + b.id + ')>' + (b.code || '') + '</script_' + String(b.language || 'TXT').toUpperCase() + '(' + b.id + ')>');
    });
    (g.links || []).forEach(function (l) { lines.push('  <co> ' + l.from + '->' + l.to + ' </co>'); });
    lines.push('</cos>'); return lines.join('\n');
  }

  function dialectize(source, opts) {
    var o = opts || {}; var s = String(source || '');
    if (o.injectSmartBanner !== false) s = injectSmartBanner(s);
    return s;
  }

  function applyCockpit(ctx, opts) {
    var context = ctx || global.CosCockpitContext; if (!context) return null;
    var o = opts || {};
    var cosSource = String(context.htmlCosCode || '');
    cosSource = injectSmartBanner(cosSource);
    context.htmlCosCode = cosSource;
    if (!context.htmlCode && context.htmlCode === '') context.htmlCode = '';
    if (typeof context.updatePreview === 'function') context.updatePreview();
    return {
      classic: context.htmlCode || '',
      cos: cosSource,
      htmlClassicEditor: 'htmlEditorClassic',
      cosEditor: 'htmlEditorCos',
      previewClassic: 'w4',
      previewCos: 'w5',
      analysis: analyze(cosSource),
      js: global.COSMini ? global.COSMini.toJS(global.COSMini.parse(cosSource)) : '',
      smartBanner: true,
      injected: /id=["']smartBanner["']/.test(cosSource)
    };
  }

  var api = {
    SMART_BANNER_HTML: SMART_BANNER_HTML, SMART_BANNER: SMART_BANNER_HTML,
    analyze: analyze, dialectiser: analyze, dialectize: dialectize, dialectisation: analyze,
    injectSmartBanner: injectSmartBanner, toCOS: toCOS, applyCockpit: applyCockpit,
    tagNames: tagNames, libraries: libraries, languages: languages, scriptLangs: scriptLangs, dataCosIds: dataCosIds
  };
  global.COSDialect = api;
  global.CosDialect = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : global);
