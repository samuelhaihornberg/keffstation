// game/game.js — UNIFIED 100% Three.js (WebGL). No Canvas2D. Minimal standalone launcher on game/index.html.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import { RollsCrashEngine } from './engine.js';

const canvas = document.getElementById('c') || document.getElementById('canvas') || document.createElement('canvas');
if (!canvas.isConnected) { canvas.id = 'c'; document.body.appendChild(canvas); }
canvas.style.position = 'fixed'; canvas.style.inset = '0'; canvas.style.width = '100vw'; canvas.style.height = '100dvh'; canvas.style.display = 'block'; canvas.style.touchAction = 'none';

const engine = new RollsCrashEngine(canvas);
const [vehicles, classes] = await Promise.all([
  fetch('../data/vehicles.json').then(r => r.json()).catch(() => []),
  fetch('../data/classes.json').then(r => r.json()).catch(() => [])
]);

// Sol 3D test.
const floor = new THREE.Mesh(new THREE.BoxGeometry(40, .2, 40), new THREE.MeshStandardMaterial({ color: 0x0b1230, roughness: .55, metalness: .1 }));
floor.position.y = -.1; floor.receiveShadow = true; engine.scene.add(floor);

// Charge le vrai .glb exemple en plus de la génération procédurale ; sans 2D fallback.
try { const s = await engine.loadGLB('../assets/glb/stick-emoji-sample.glb'); s.position.set(1.5, 0, 0); } catch {}

const info = document.createElement('div');
info.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:5;color:#e8ecff;font:12px system-ui;background:rgba(5,6,15,.5);padding:6px 8px;border-radius:8px';
info.textContent = 'Rolls-Crash-punch : Stick-Emojis · TPS · Three.js WebGL · ' + vehicles.length + ' véhicules · ' + classes.length + ' classes';
document.body.appendChild(info);

engine.camera.position.set(0, 2.4, 5); engine.camera.lookAt(0, 1, 0);
let raf = 0;
function frame(t) { const time = (t || 0) / 1000; engine.updateCamera(new THREE.Vector3(0, 1, 0), 0); engine.render(); raf = requestAnimationFrame(frame); }
raf = requestAnimationFrame(frame);
addEventListener('resize', () => engine.resize());
