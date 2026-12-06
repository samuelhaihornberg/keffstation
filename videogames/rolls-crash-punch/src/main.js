// Unified Three.js (WebGL) launcher — no Canvas2D game rendering.
// Robust Play button: register listener BEFORE any await; never let async init block `start`.
const canvas = document.getElementById('canvas') || document.getElementById('c') || document.createElement('canvas');
const home = document.getElementById('home');
const play = document.getElementById('play');
const hud = document.getElementById('hud');

canvas.hidden = false;
canvas.style.position = 'fixed';
canvas.style.inset = '0';
canvas.style.width = '100vw';
canvas.style.height = '100dvh';
canvas.style.display = 'block';
canvas.style.touchAction = 'none';
if (!canvas.isConnected) document.body.appendChild(canvas);

let engine = null;
let RollsCrashEngine = null;
let raf = 0;
let started = false;


// ---- Fullscreen + normal screen : best-effort, jamais bloquant, compatible tous OS/navigateurs ----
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
    return Promise.resolve(ret).then(() => true).catch(() => false); // ne rejette jamais, ne bloque jamais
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

// modes d'affichage : fullscreen natif + fullscreen windowed (CSS) + normal screen ; jamais bloquant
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
  requestFullscreenSafe(document.documentElement).then(ok => { setScreenMode(ok || isFullscreen() ? 'fullscreen' : 'windowed-fullscreen'); syncScreen(); }).catch(() => { setScreenMode('windowed-fullscreen'); });
  return Promise.resolve(true);
}
function setFullscreenWindowed() {
  setPlaying();
  return exitFullscreenSafe().then(() => { setScreenMode('windowed-fullscreen'); syncScreen(); }).catch(() => setScreenMode('windowed-fullscreen'));
}
function setNormalScreen() {
  setPlaying();
  return exitFullscreenSafe().then(() => { setScreenMode('normal'); syncScreen(); }).catch(() => setScreenMode('normal'));
}
function bindTap(el, fn) {
  if (!el || el.dataset.cosBound === '1') return;
  el.dataset.cosBound = '1';
  let lastTouch = 0;
  const fire = (e) => {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (e.type === 'click' && Date.now() - lastTouch < 600) { e.preventDefault(); return; } // évite touchend+click doublon
    if (e.type === 'touchend' || e.type === 'touchcancel') { lastTouch = Date.now(); e.preventDefault(); e.stopPropagation(); }
    else { e.preventDefault(); e.stopPropagation(); }
    try { fn(e); } catch (err) { console.warn('tap', err); }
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
  // UNE seule liaison par bouton. `data-*`, `value`, `@ID`, `data-task`, `data-permission`, `aria-*`.
  bindTap(fullscreenBtn, e => handleScreenControl(fullscreenBtn, e));
  bindTap(windowedBtn, e => handleScreenControl(windowedBtn, e));
  bindTap(normalBtn, e => handleScreenControl(normalBtn, e));
  root?.querySelectorAll?.('[data-screen],[data-action],[data-fn],[data-task],[data-value],button').forEach(b => {
    if (b === fullscreenBtn || b === windowedBtn || b === normalBtn) return;
    bindTap(b, e => handleScreenControl(b, e));
  });
  updateScreenButtons();
}
// ---- Play : 1 clic = lancer. Déclaré + câblé AVANT tout `await`. ----
function start(ev) {
  ev?.preventDefault?.();
  try {
    setPlaying();
    started = true;
    // Play démarre écran normal. Fullscreen natif UNIQUEMENT via le bouton Fullscreen ; jamais bloquant.
    setScreenMode(document.body.dataset.screenMode === 'windowed-fullscreen' ? 'windowed-fullscreen' : document.body.dataset.screenMode === 'fullscreen' && isFullscreen() ? 'fullscreen' : 'normal');
    syncScreen();
  } catch (e) { console.warn('start', e); }
  try { if (!raf) frame(performance.now()); } catch {}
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
setupScreenControls();
if (!play) start(); // pas de home : auto-start

function resize() {
  if (!engine) return;
  engine.resize();
  engine.camera.aspect = (innerWidth || 1) / (innerHeight || 1);
  engine.camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
addEventListener('orientationchange', resize);
addEventListener('fullscreenchange', syncScreen);
addEventListener('webkitfullscreenchange', syncScreen);
addEventListener('mozfullscreenchange', syncScreen);
addEventListener('MSFullscreenChange', syncScreen);
addEventListener('fullscreenerror', () => syncScreen()); // pas bloquant
addEventListener('webkitfullscreenerror', () => syncScreen());
addEventListener('mozfullscreenerror', () => syncScreen());
addEventListener('MSFullscreenError', () => syncScreen());
window.visualViewport?.addEventListener?.('resize', resize);
window.visualViewport?.addEventListener?.('scroll', resize);
document.addEventListener('fullscreenchange', syncScreen);
document.addEventListener('webkitfullscreenchange', syncScreen);

let sceneRefs = null;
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
  try { if (engine) engine.render(); } catch (e) { /* never stop rAF on fullscreen/render hiccup */ }
  raf = requestAnimationFrame(frame);
}

// ---- init async, ne bloque PAS le câblage du bouton Play ----
async function init() {
  try {
    const engineMod = await import('../game/engine.js');
    RollsCrashEngine = engineMod.RollsCrashEngine || engineMod.default;
    if (!RollsCrashEngine) throw new Error('RollsCrashEngine indisponible');
    engine = new RollsCrashEngine(canvas);
    resize();

    const THREE = await import('https://unpkg.com/three@0.170.0/build/three.module.js');

    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, .2, 30), new THREE.MeshStandardMaterial({ color: 0x0b1230, roughness: .55, metalness: .1 }));
    floor.position.y = -.1; floor.receiveShadow = true; engine.scene.add(floor);

    const stickMat = new THREE.MeshPhysicalMaterial({ color: 0xe8ecff, roughness: .35, metalness: .05, clearcoat: .2 });
    const stick = new THREE.Group(); stick.name = 'stick-emoji-test';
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

    try { const g = await engine.loadGLB('./assets/glb/stick-emoji-sample.glb'); g.position.set(2, 0, 0); g.scale.setScalar(.8); } catch {}

    engine.scene.add(new THREE.AmbientLight(0xffffff, .55));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); engine.scene.add(sun);
    engine.scene.add(new THREE.HemisphereLight(0x9fdcff, 0x10142e, .7));
    const rim = new THREE.PointLight(0x39ffd6, 1.2, 12); rim.position.set(-3, 3, -2); engine.scene.add(rim);

    engine.camera.position.set(0, 2.4, 5); engine.camera.lookAt(0, 1, 0); engine.resize();
    if (!raf) raf = requestAnimationFrame(frame);
  } catch (e) {
    console.error('init', e);
    // même si l'init 3D échoue, le bouton Play reste câblé et le home peut être masqué.
  }
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
await init();
