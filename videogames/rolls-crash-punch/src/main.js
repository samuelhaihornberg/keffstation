// Unified Three.js (WebGL) launcher — NO Canvas2D.
// Correctifs : GLB safe URL + immediate 3D fallback + direct renderer.render + on-screen error overlay.
const canvas = document.getElementById('canvas') || document.getElementById('c') || document.createElement('canvas');
const home = document.getElementById('home');
const play = document.getElementById('play');
const hud = document.getElementById('hud');

const GLB_URL = new URL('../assets/glb/stick-emoji-sample.glb', import.meta.url).href; // safe from /keffstation/videogames/rolls-crash-punch/src/main.js
const THREE_CDN = 'https://unpkg.com/three@0.170.0/build/three.module.js';
const ENGINE_URL = new URL('../game/engine.js', import.meta.url).href;

let engine = null;
let raf = 0;
let sceneRefs = null;
let THREE = null;
let renderStatus = 'PENDING';

canvas.hidden = false;
canvas.style.position = 'fixed';
canvas.style.inset = '0';
canvas.style.width = '100vw';
canvas.style.height = '100dvh';
canvas.style.display = 'block';
canvas.style.touchAction = 'none';
canvas.style.background = '#0b1220';
if (!canvas.isConnected) document.body.appendChild(canvas);

// ---------- On-screen debug overlay ----------
const diag = document.createElement('div');
diag.id = 'rcp-diagnostic';
diag.setAttribute('role', 'status');
diag.setAttribute('aria-live', 'polite');
diag.style.cssText = [
  'position:fixed', 'left:0', 'right:0', 'bottom:0', 'z-index:9999',
  'max-height:32vh', 'overflow:auto', 'padding:8px 10px',
  'padding-bottom:max(8px,env(safe-area-inset-bottom))',
  'background:rgba(5,6,15,.88)', 'border-top:1px solid #39ffd666',
  'color:#e8ecff', 'font:11px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
  'white-space:pre-wrap', 'word-break:break-word', 'pointer-events:none'
].join(';');
diag.textContent = 'RCP diagnostic: PENDING';
document.documentElement.appendChild(diag);

function fmtErr(e) {
  if (!e) return 'unknown error';
  if (typeof e === 'string') return e;
  const msg = e.message || e.reason?.message || e.error?.message || e.filename || e.type || String(e);
  const stack = e.stack || e.reason?.stack || e.error?.stack || '';
  const src = e.filename ? ` @ ${e.filename}:${e.lineno || 0}:${e.colno || 0}` : '';
  return `${msg}${src}${stack ? '\n' + String(stack).split('\n').slice(0, 3).join('\n') : ''}`;
}
function report(kind, msg, extra = {}) {
  try {
    const url = extra.url ? `\nURL: ${extra.url}` : '';
    const type = extra.type ? `\nTYPE: ${extra.type}` : '';
    const line = `[${kind}] ${msg}${url}${type}`;
    renderStatus = `${kind}: ${msg}`;
    diag.textContent = `${line}\nSTATUS: ${renderStatus}`;
    console[kind.includes('ERROR') || kind.includes('FAIL') ? 'error' : 'log']('RCP', kind, msg, extra);
  } catch {}
}
window.rcpReport = report;

// window.onerror + unhandledrejection + WebGL failures
window.onerror = function (message, source, lineno, colno, error) {
  report('window.onerror', String(message), { url: source, type: `line ${lineno}:${colno}`, error });
  return false;
};
window.addEventListener('error', e => report('window error', fmtErr(e), { url: e.filename || e.target?.src || e.target?.href || '', type: e.type || 'error' }), true);
window.addEventListener('unhandledrejection', e => report('unhandledrejection', fmtErr(e.reason || e), { type: 'promise' }));
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); report('WebGL FAIL', 'webglcontextlost', { type: 'WebGL' }); });
canvas.addEventListener('webglcontextrestored', () => report('WebGL OK', 'webglcontextrestored', { type: 'WebGL' }));
canvas.addEventListener('webglcontextcreationerror', e => report('WebGL FAIL', e.statusMessage || 'webglcontextcreationerror', { type: 'WebGL' }));

// ---------- screen modes / fullscreen ----------
function fullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || document.webkitCurrentFullScreenElement || null;
}
function isFullscreen() { return !!fullscreenElement(); }
function fullscreenEnabled(el) {
  return !!(
    document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false && document.mozFullScreenEnabled !== false && document.msFullscreenEnabled !== false &&
    (el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen || el.mozRequestFullScreen || el.msRequestFullscreen)
  );
}
function requestFullscreenSafe(el = document.documentElement) {
  if (!el || isFullscreen()) return Promise.resolve(isFullscreen());
  if (!fullscreenEnabled(el)) return Promise.resolve(false);
  const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen || el.mozRequestFullScreen || el.msRequestFullscreen;
  if (!fn) return Promise.resolve(false);
  try {
    let ret;
    try { ret = fn.call(el, { navigationUI: 'hide' }); } catch { ret = fn.call(el); }
    return Promise.resolve(ret).then(() => true).catch(() => false);
  } catch { return Promise.resolve(false); }
}
function exitFullscreenSafe() {
  const d = document;
  const fn = d.exitFullscreen || d.webkitExitFullscreen || d.webkitCancelFullScreen || d.mozCancelFullScreen || d.msExitFullscreen;
  if (!fn || !isFullscreen()) return Promise.resolve(false);
  try { return Promise.resolve(fn.call(d)).then(() => true).catch(() => false); } catch { return Promise.resolve(false); }
}
function toggleFullscreen() { return isFullscreen() ? setNormalScreen() : setFullscreen(); }

function setPlaying() {
  if (home) home.hidden = true;
  document.body.classList.add('playing');
  canvas.hidden = false;
  canvas.style.display = 'block';
  if (hud) hud.hidden = false;
  try { engine?.resize?.(); } catch {}
  try { resize(); } catch {}
}
function updateScreenButtons() {
  const mode = document.body.dataset.screenMode || 'normal';
  const fs = isFullscreen();
  document.querySelectorAll('#screen-controls [data-screen]').forEach(b => {
    const m = b.dataset.screen;
    const on = m === 'fullscreen' ? (mode === 'fullscreen' || fs) : m === 'windowed-fullscreen' ? mode === 'windowed-fullscreen' : mode === 'normal' && !fs && mode !== 'windowed-fullscreen';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('active', !!on);
  });
}
function setScreenMode(mode = 'normal') {
  const body = document.body;
  const fs = isFullscreen();
  const m = mode === 'fullscreen' ? 'fullscreen' : mode === 'windowed-fullscreen' ? 'windowed-fullscreen' : 'normal';
  body.dataset.screenMode = m;
  body.classList.toggle('mode-fullscreen', m === 'fullscreen');
  body.classList.toggle('mode-windowed-fullscreen', m === 'windowed-fullscreen');
  body.classList.toggle('mode-normal-screen', m === 'normal');
  body.classList.toggle('is-fullscreen', fs);
  body.classList.toggle('native-fullscreen', fs);
  body.classList.toggle('fullscreen', m === 'fullscreen' || fs);
  body.classList.toggle('fullscreen-windowed', m === 'windowed-fullscreen');
  body.classList.toggle('windowed-fullscreen', m === 'windowed-fullscreen');
  body.classList.toggle('normal-screen', m === 'normal' && !fs);
  body.classList.add('playing');
  if (home) home.hidden = true;
  canvas.hidden = false;
  canvas.style.display = 'block';
  try { engine?.resize?.(); } catch {}
  try { resize(); } catch {}
  updateScreenButtons();
}
function syncScreen() {
  const fs = isFullscreen();
  const current = document.body.dataset.screenMode || 'normal';
  document.body.classList.toggle('is-fullscreen', fs);
  document.body.classList.toggle('native-fullscreen', fs);
  document.body.classList.toggle('playing', true);
  if (fs && current !== 'windowed-fullscreen') setScreenMode('fullscreen');
  else if (!fs && current === 'fullscreen') setScreenMode('normal');
  else setScreenMode(current);
  try { engine?.resize?.(); } catch {}
  try { resize(); } catch {}
  updateScreenButtons();
}

function setFullscreen() {
  setPlaying(); setScreenMode('normal');
  try { engine.composer = null; engine.usePost = false; } catch {}
  requestFullscreenSafe(document.documentElement).then(ok => { setScreenMode(ok || isFullscreen() ? 'fullscreen' : 'windowed-fullscreen'); syncScreen(); }).catch(() => { setScreenMode('windowed-fullscreen'); });
  return Promise.resolve(true);
}
function setFullscreenWindowed() {
  setPlaying();
  try { engine.composer = null; engine.usePost = false; } catch {}
  return exitFullscreenSafe().then(() => { setScreenMode('windowed-fullscreen'); syncScreen(); }).catch(() => setScreenMode('windowed-fullscreen'));
}
function setNormalScreen() {
  setPlaying();
  try { engine.composer = null; engine.usePost = false; } catch {}
  return exitFullscreenSafe().then(() => { setScreenMode('normal'); syncScreen(); }).catch(() => setScreenMode('normal'));
}
function bindTap(el, fn) {
  if (!el || el.dataset.cosBound === '1') return;
  el.dataset.cosBound = '1';
  let lastTouch = 0;
  const fire = (e) => {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (e.type === 'click' && Date.now() - lastTouch < 600) { e.preventDefault(); return; }
    if (e.type === 'touchend' || e.type === 'touchcancel') { lastTouch = Date.now(); e.preventDefault(); e.stopPropagation(); }
    else { e.preventDefault(); e.stopPropagation(); }
    try { fn(e); } catch (err) { console.warn('tap', err); report('button ERROR', fmtErr(err), { type: e.type }); }
  };
  el.addEventListener('click', fire);
  el.addEventListener('touchend', fire, { passive: false });
  el.addEventListener('touchcancel', fire, { passive: false });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); try { fn(e); } catch (err) { console.warn('key', err); } } });
}
function handleScreenControl(b, e) {
  e?.preventDefault?.(); e?.stopPropagation?.();
  const action = b.dataset.action || b.dataset.fn || b.dataset.task || b.dataset.screen || b.dataset.value || b.value;
  const mode = b.dataset.screen || b.dataset.mode || b.dataset.value || b.value;
  if (action === 'setFullscreen' || mode === 'fullscreen' || action === 'fullscreen') setFullscreen();
  else if (action === 'setFullscreenWindowed' || mode === 'windowed-fullscreen' || mode === 'fullscreen-windowed' || action === 'fullscreen-windowed' || action === 'windowed-fullscreen') setFullscreenWindowed();
  else if (action === 'setNormalScreen' || mode === 'normal' || action === 'normal' || action === 'normal-screen') setNormalScreen();
  else setNormalScreen();
}
function setupScreenControls() {
  const root = document.getElementById('screen-controls');
  const fullscreenBtn = document.getElementById('fullscreen') || document.getElementById('fullscreenBtn');
  const windowedBtn = document.getElementById('fullscreen-windowed') || document.getElementById('windowedFullscreenBtn') || document.getElementById('fullscreen-windowedBtn');
  const normalBtn = document.getElementById('normal-screen') || document.getElementById('normalScreenBtn');
  bindTap(fullscreenBtn, e => handleScreenControl(fullscreenBtn, e));
  bindTap(windowedBtn, e => handleScreenControl(windowedBtn, e));
  bindTap(normalBtn, e => handleScreenControl(normalBtn, e));
  root?.querySelectorAll?.('[data-screen],[data-action],[data-fn],[data-task],[data-value],button').forEach(b => {
    if (b === fullscreenBtn || b === windowedBtn || b === normalBtn) return;
    bindTap(b, e => handleScreenControl(b, e));
  });
  updateScreenButtons();
}

// ---- Play : démarre immédiatement, sans dépendre du GLB ni du post-traitement ----
function start(ev) {
  ev?.preventDefault?.();
  try {
    setPlaying();
    setScreenMode(document.body.dataset.screenMode === 'windowed-fullscreen' ? 'windowed-fullscreen' : document.body.dataset.screenMode === 'fullscreen' && isFullscreen() ? 'fullscreen' : 'normal');
    try { engine.composer = null; engine.usePost = false; } catch {}
    syncScreen();
    if (!raf) raf = requestAnimationFrame(frame); // sécurité si init pas finie
  } catch (e) { console.warn('start', e); report('start ERROR', fmtErr(e)); }
}

if (play) {
  play.type = 'button';
  play.value = play.value || 'start';
  play.dataset.action = play.dataset.action || 'start';
  bindTap(play, start);
}
window.toggleFullscreen = toggleFullscreen;
window.setFullscreen = setFullscreen;
window.setFullscreenWindowed = setFullscreenWindowed;
window.setNormalScreen = setNormalScreen;
window.setScreenMode = setScreenMode;
window.startRollsCrashPunch = start;
setupScreenControls();
if (!play) start();

function resize() {
  const w = Math.max(1, window.innerWidth || canvas.clientWidth || 1);
  const h = Math.max(1, window.innerHeight || canvas.clientHeight || 1);
  canvas.style.width = '100vw';
  canvas.style.height = '100dvh';
  try {
    if (engine) {
      engine.canvas = engine.canvas || canvas;
      engine.resize?.();
      engine.renderer?.setSize?.(w, h, false);
      engine.camera.aspect = w / h;
      engine.camera.updateProjectionMatrix?.();
      engine.camera.lookAt?.(0, 1, 0);
    }
  } catch (e) { report('resize ERROR', fmtErr(e)); }
}
addEventListener('resize', resize);
addEventListener('orientationchange', resize);
addEventListener('fullscreenchange', syncScreen);
addEventListener('webkitfullscreenchange', syncScreen);
addEventListener('mozfullscreenchange', syncScreen);
addEventListener('MSFullscreenChange', syncScreen);
addEventListener('fullscreenerror', () => syncScreen());
addEventListener('webkitfullscreenerror', () => syncScreen());
addEventListener('mozfullscreenerror', () => syncScreen());
addEventListener('MSFullscreenError', () => syncScreen());
window.visualViewport?.addEventListener?.('resize', resize);
window.visualViewport?.addEventListener?.('scroll', resize);
document.addEventListener('fullscreenchange', syncScreen);
document.addEventListener('webkitfullscreenchange', syncScreen);

function frame(t) {
  const time = (t || 0) / 1000;
  if (sceneRefs) {
    const { stick, head, armL, armR, legL, legR } = sceneRefs;
    stick.rotation.y = Math.sin(time * .6) * .08;
    head.position.y = 1.55 + Math.sin(time * 2.2) * .015;
    armL.rotation.z = .5 + Math.sin(time * 8) * .08;
    armR.rotation.z = -.5 - Math.sin(time * 8) * .08;
    legL.rotation.z = Math.sin(time * 8) * .06;
    legR.rotation.z = -Math.sin(time * 8) * .06;
  }
  try {
    if (engine) {
      engine.composer = null; engine.usePost = false; // temporaire : direct renderer.render
      engine.render?.();
    }
  } catch (e) { report('render ERROR', fmtErr(e), { type: 'render' }); }
  raf = requestAnimationFrame(frame);
}

// ---- async init ne bloque jamais Play / boutons ; immediate fallback dès start ----
async function init() {
  try {
    const engineMod = await import(ENGINE_URL);
    const RollsCrashEngine = engineMod.RollsCrashEngine || engineMod.default;
    THREE = engineMod.THREE || THREE;
    if (!RollsCrashEngine) throw new Error('RollsCrashEngine indisponible');

    engine = new RollsCrashEngine(canvas);
    engine.composer = null; engine.usePost = false; // Correctif 2 : pas EffectComposer / UnrealBloomPass
    if (!THREE) THREE = await import(THREE_CDN); // fallback, non bloquant
    resize();

    // scène de secours visible immédiatement
    const bg = new THREE.Color(0x0b1220);
    engine.scene.background = bg;
    engine.renderer.setClearColor(0x0b1220, 1);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 20, 20), new THREE.MeshStandardMaterial({ color: 0x24324a, roughness: .65, metalness: .05 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0; floor.receiveShadow = true; floor.name = 'fallback-ground'; engine.scene.add(floor);
    const grid = new THREE.GridHelper(30, 30, 0x39ffd6, 0x334466); grid.position.y = .002; grid.name = 'fallback-grid'; engine.scene.add(grid);

    const stickMat = new THREE.MeshPhysicalMaterial({ color: 0xe8ecff, roughness: .35, metalness: .05, clearcoat: .2 });
    const stick = new THREE.Group(); stick.name = 'stick-emoji-test-fallback';
    const capsule = (r, hh) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, hh, 8, 16), stickMat); m.castShadow = true; return m; };
    const torso = capsule(.16, .55); torso.position.y = 1; stick.add(torso);
    const hips = capsule(.13, .25); hips.position.y = .55; stick.add(hips);
    const head = new THREE.Group(); head.name = 'head_emoji'; head.position.y = 1.55;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.18, .025, 12, 24), stickMat); ring.rotation.x = Math.PI / 2; head.add(ring); stick.add(head);
    const armL = capsule(.045, .5); armL.position.set(-.35, 1.05, 0); armL.rotation.z = .5;
    const armR = capsule(.045, .5); armR.position.set(.35, 1.05, 0); armR.rotation.z = -.5; stick.add(armL, armR);
    const legL = capsule(.055, .6); legL.position.set(-.13, .25, 0);
    const legR = capsule(.055, .6); legR.position.set(.13, .25, 0); stick.add(legL, legR); engine.scene.add(stick);
    sceneRefs = { stick, head, armL, armR, legL, legR };

    // lumières fortes (ambient + directional) ; no pure black
    engine.scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    engine.scene.add(new THREE.HemisphereLight(0x9fdcff, 0x223344, 1.0));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); engine.scene.add(sun);
    const rim = new THREE.PointLight(0x39ffd6, 1.2, 12); rim.position.set(-3, 3, -2); engine.scene.add(rim);

    // caméra correcte
    engine.camera.position.set(0, 2.4, 5); engine.camera.lookAt(0, 1, 0); resize();

    // WebGL status
    try {
      const gl = engine.renderer.getContext?.();
      if (!gl) throw new Error('no WebGL context');
      const dbg = gl.getExtension?.('WEBGL_debug_renderer_info');
      const rendererName = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'WebGL';
      renderStatus = `WebGL OK / renderer ${rendererName}`;
      diag.textContent = `STATUS: ${renderStatus}`;
      engine.renderer.onContextCreationError?.(() => report('WebGL FAIL', 'onContextCreationError', { type: 'WebGL' }));
    } catch (e) { report('WebGL FAIL', fmtErr(e), { type: 'WebGL' }); }

    // GLB safe URL + non bloquant ; fallback reste visible si échec/latence
    try {
      const g = await engine.loadGLB(GLB_URL);
      g.position.set(2, 0, 0); g.scale.setScalar(.8);
      renderStatus = `WebGL OK / GLB OK / ${GLB_URL}`;
      diag.textContent = `STATUS: ${renderStatus}`;
    } catch (e) {
      report('GLTFLoader ERROR', fmtErr(e), { url: GLB_URL, type: 'GLTFLoader' });
      // pas d'écran noir : fallback 3D déjà visible
    }

    if (!raf) raf = requestAnimationFrame(frame);
    engine.render?.();
  } catch (e) {
    report('init ERROR', fmtErr(e), { url: ENGINE_URL, type: 'WebGL/init' });
    // même si Three/WebGL/GLB échoue, boutons + écran + overlay ne sont pas bloqués
  }
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
await init();
