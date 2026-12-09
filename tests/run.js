#!/usr/bin/env node
// npm test -> node tests/run.js. No network, no WebGL visual test, no invented results.
const { readFileSync, existsSync, readdirSync, statSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const { join, extname } = require('node:path');

const root = join(__dirname, '..');
const rcp = join(root, 'videogames', 'rolls-crash-punch');
let failed = 0;
function ok(name, cond, extra = '') { if (cond) { console.log('ok', name); } else { failed++; console.error('FAIL', name, extra); } }
function checkSyntax(file) { const r = spawnSync(process.execPath, ['--check', file], { stdio: 'pipe' }); ok('node --check ' + file.replace(root + '/', ''), r.status === 0, (r.stderr || '').toString()); }
function read(p) { return readFileSync(p, 'utf8'); }
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    try { if (statSync(p).isDirectory()) walk(p, out); else out.push(p); } catch {}
  }
  return out;
}

// fichiers clés
[
  'package.json',
  'videogames/rolls-crash-punch/index.html',
  'videogames/rolls-crash-punch/src/main.js',
  'videogames/rolls-crash-punch/game/engine.js',
  'videogames/rolls-crash-punch/game/hud.js',
  'videogames/rolls-crash-punch/studio/studio.js',
  'videogames/rolls-crash-punch/assets/glb/stick-emoji-sample.glb',
  'videogames/rolls-crash-punch/tools/generate-glb.mjs',
  '.github/workflows/orchestrator.yml',
  '.github/scripts/cos-orchestrator.mjs',
  '.github/cos/orchestrator.cos',
  '.github/cos/llm-blm-team.cos'
].forEach(f => ok('exists ' + f, existsSync(join(root, f))));

// syntaxe JS/MJS (pas résolution CDN, pas exécution navigateur)
const jsFiles = [
  join(rcp, 'src', 'main.js'), join(rcp, 'src', 'core', 'engine.js'),
  join(rcp, 'game', 'engine.js'), join(rcp, 'game', 'hud.js'), join(rcp, 'game', 'game.js'), join(rcp, 'game', 'cos-bridge.js'),
  join(rcp, 'studio', 'studio.js'), join(rcp, 'tools', 'generate-glb.mjs'), join(root, '.github', 'scripts', 'cos-orchestrator.mjs')
];
jsFiles.forEach(checkSyntax);

// UI : boutons + fonctions + valeurs + attributs + tâches + permissions
const html = read(join(rcp, 'index.html'));
for (const id of ['play', 'screen-controls', 'fullscreen', 'fullscreen-windowed', 'normal-screen']) ok('id ' + id, html.includes('id="' + id + '"'));
for (const token of ['value=', 'data-value', 'data-action', 'data-fn', 'data-task', 'data-permission', 'aria-pressed', '@SCREEN1', '@PLAY1', 'fullscreen=(self)', 'Permissions-Policy']) ok('attr ' + token, html.includes(token));
const main = read(join(rcp, 'src', 'main.js'));
for (const token of ['setFullscreen', 'setFullscreenWindowed', 'setNormalScreen', 'setScreenMode', 'syncScreen', 'bindTap', 'requestFullscreenSafe', 'exitFullscreenSafe', 'fullscreenEnabled', 'touchend', 'touch-action']) ok('fn ' + token, main.includes(token) || read(join(rcp, 'styles.css')).includes(token));
ok('no requestFullscreen blocking await in start', !/async function start\([^)]*\)[\s\S]{0,800}await\s+requestFullscreenSafe/.test(main));

// pas Canvas2D plat ; pas COS <co> ; COS embarqué
const sources = walk(rcp).concat(walk(join(root, '.github'))).filter(p => ['.js', '.mjs', '.html', '.css', '.cos', '.yml', '.yaml'].includes(extname(p)));
const all = sources.map(p => read(p)).join('\n');
ok('no Canvas2D', !/getContext\(['"]2d['"]\)|CanvasRenderingContext2D/.test(all));
ok('no <co>', !/<\/?co\b/i.test(all));
ok('COS embedded', /<cos\b/i.test(all) && /<Value>/i.test(all) && /@ID/i.test(all) && /C1↔P1/.test(all));

// GLB binaire réel
const glb = readFileSync(join(rcp, 'assets', 'glb', 'stick-emoji-sample.glb'));
ok('GLB size', glb.length > 1000, String(glb.length));
ok('GLB magic glTF', glb.toString('ascii', 0, 4) === 'glTF');
ok('GLB version 2', glb.readUInt32LE(4) === 2);
ok('GLB total length', glb.readUInt32LE(8) === glb.length);
const jsonLen = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString('utf8', 20, 20 + jsonLen));
const names = (json.nodes || []).map(n => n.name).filter(Boolean);
for (const a of ['root', 'hips', 'spine', 'head_emoji', 'superstar_anchor', 'hand_L', 'hand_R', 'foot_L', 'foot_R']) ok('GLB anchor ' + a, names.includes(a));
ok('GLB meshes', (json.meshes || []).length > 0);
ok('GLB materials', (json.materials || []).length > 0);

// orchestrateur COS
const orch = spawnSync(process.execPath, [join(root, '.github', 'scripts', 'cos-orchestrator.mjs')], { stdio: 'pipe' });
ok('cos-orchestrator', orch.status === 0, (orch.stderr || '').toString());

// VIVA — Vie Individuelle Vectorielle Autonome (ViArtificial Labs).
checkSyntax(join(root, 'viartificial-labs', 'src', 'viva.js'));
checkSyntax(join(root, 'viartificial-labs', 'src', 'viva-philosophy.js'));
checkSyntax(join(root, 'viartificial-labs', 'src', 'viva-core.js'));
ok('VIVA cos-core.cos', existsSync(join(root, 'viartificial-labs', 'cos-core.cos')));
const vivaTests = spawnSync(process.execPath, [join(__dirname, 'viva.test.js')], { stdio: 'pipe' });
ok('VIVA tests', vivaTests.status === 0, (vivaTests.stderr || vivaTests.stdout || '').toString());
if (vivaTests.status === 0) { const out = (vivaTests.stdout || '').toString().trim(); if (out) console.log(out); }

// VIVA Philosophy — bibliothèque fondamentale + dialectique individuelle + protections inamovibles.
const vivaPhilosophyTests = spawnSync(process.execPath, [join(__dirname, 'viva-philosophy.test.js')], { stdio: 'pipe' });
ok('VIVA Philosophy tests', vivaPhilosophyTests.status === 0, (vivaPhilosophyTests.stderr || vivaPhilosophyTests.stdout || '').toString());
if (vivaPhilosophyTests.status === 0) { const out = (vivaPhilosophyTests.stdout || '').toString().trim(); if (out) console.log(out); }

if (failed) { console.error('tests failed', failed); process.exit(1); }
console.log('all tests passed');
