// tools/generate-glb.mjs — Node/JS, Three.js + GLTFExporter, Termux/Ubuntu/OpenCode.
// Génère un vrai fichier binaire .glb : stick-emoji articulé + ancres + Superstar + véhicule/parcours.
// Run: cd videogames/rolls-crash-punch && npm install three && node tools/generate-glb.mjs
// (ou : node tools/generate-glb.mjs si three est déjà installé / vendoré)
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'assets', 'glb', 'stick-emoji-sample.glb');

const PBR = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .08, ...opts });
const PALETTES = { classicVivid: 0xe8ecff, retro: 0xffd76a, postModern: 0x39ffd6 };
const STICK = PALETTES.classicVivid;

function capsule(r, h, mat, name) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, h, 8, 16), mat); m.castShadow = true; m.receiveShadow = true; m.name = name; return m; }
function anchor(name, parent, pos) { const g = new THREE.Group(); g.name = name; if (pos) g.position.set(...pos); parent.add(g); return g; }

// ---- personnage stick-emoji articulé ----
const root = new THREE.Group(); root.name = 'root';
const hips = anchor('hips', root, [0, .55, 0]);
const spine = anchor('spine', hips, [0, .45, 0]);

const stickMat = PBR(STICK, { roughness: .35, metalness: .05, emissive: 0x222233, emissiveIntensity: .1 });
// torse + hanches volumétriques (tirets 3D)
const torso = capsule(.16, .5, stickMat, 'torso'); torso.position.y = .28; spine.add(torso);
const pelvis = capsule(.13, .18, stickMat, 'pelvis'); pelvis.position.y = -.05; hips.add(pelvis);

// tête emoji
const headEmoji = anchor('head_emoji', spine, [0, .55, 0]);
const headRing = new THREE.Mesh(new THREE.TorusGeometry(.18, .025, 12, 24), stickMat); headRing.name = 'head_ring'; headEmoji.add(headRing);
const face = new THREE.Mesh(new THREE.CircleGeometry(.15, 24), PBR(0x05060f, { roughness: .6 })); face.name = 'emoji_face'; face.position.z = .001; headEmoji.add(face);

// bras (hand_L / hand_R)
const handL = anchor('hand_L', spine, [-.34, .18, 0]);
const armL = capsule(.045, .5, stickMat, 'arm_L'); armL.position.set(-.0, -.25, 0); armL.rotation.z = .35; handL.add(armL);
const handR = anchor('hand_R', spine, [.34, .18, 0]);
const armR = capsule(.045, .5, stickMat, 'arm_R'); armR.position.set(0, -.25, 0); armR.rotation.z = -.35; handR.add(armR);

// jambes (foot_L / foot_R)
const footL = anchor('foot_L', hips, [-.13, -.5, 0]);
const legL = capsule(.055, .55, stickMat, 'leg_L'); legL.position.y = -.28; footL.add(legL);
const footR = anchor('foot_R', hips, [.13, -.5, 0]);
const legR = capsule(.055, .55, stickMat, 'leg_R'); legR.position.y = -.28; footR.add(legR);

// ---- Superstar d'équilibre : losange/diamant plus long que large ----
const superstarAnchor = anchor('superstar_anchor', root, [.5, 1.1, 0]);
const long = .34, wide = .15, shape = new THREE.Shape();
shape.moveTo(0, -long); shape.lineTo(wide, 0); shape.lineTo(0, long); shape.lineTo(-wide, 0); shape.closePath();
const starGeo = new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelSize: .01, bevelThickness: .01 });
const starMat = new THREE.MeshPhysicalMaterial({ color: 0xffd76a, emissive: 0x39ffd6, emissiveIntensity: .25, roughness: .3, metalness: .4, clearcoat: .3 });
const superstar = new THREE.Mesh(starGeo, starMat); superstar.name = 'Superstar'; superstar.castShadow = true; superstarAnchor.add(superstar);

// ---- module véhicule / parcours ----
const vehicle = new THREE.Group(); vehicle.name = 'vehicle_module'; vehicle.position.set(1.8, 0, 0);
const vMat = PBR(0x1e6bff, { roughness: .3, metalness: .2 });
const vBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, .4, .8), vMat); vBody.position.y = .35; vBody.castShadow = true; vehicle.add(vBody);
const wheelGeo = new THREE.TorusGeometry(.25, .05, 8, 20); const wMat = PBR(0x10142e, { roughness: .5 });
for (const [x, z] of [[-.55, .45], [.55, .45], [-.55, -.45], [.55, -.45]]) { const w = new THREE.Mesh(wheelGeo, wMat); w.rotation.y = Math.PI / 2; w.position.set(x, .25, z); w.castShadow = true; vehicle.add(w); }
root.add(vehicle);

const course = new THREE.Group(); course.name = 'course_module'; course.position.set(0, 0, 2.5);
const start = new THREE.Mesh(new THREE.BoxGeometry(2, .1, 2), PBR(0x39ffd6, { emissive: 0x39ffd6, emissiveIntensity: .2 })); start.name = 'course_start'; start.position.y = .05; course.add(start);
const ramp = new THREE.Mesh(new THREE.BoxGeometry(2, .2, 1.5), PBR(0xff9f43)); ramp.name = 'tremplin'; ramp.position.set(0, .2, 2); ramp.rotation.x = -.3; course.add(ramp);
const flag = new THREE.Group(); flag.name = 'CaptureFlag_own'; flag.position.set(1, 0, 0);
const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2), PBR(0xe8ecff)); pole.position.y = .6; flag.add(pole);
const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.4, .25), PBR(0x39ffd6, { side: THREE.DoubleSide })); cloth.position.set(.2, .95, 0); flag.add(cloth);
course.add(flag); root.add(course);

// ---- export GLB binaire ----
// Node n'a pas FileReader : polyfill minimal pour GLTFExporter (Termux/Ubuntu/OpenCode).
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) { Promise.resolve(blob.arrayBuffer()).then(ab => { this.result = ab; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }).catch(e => this.onerror?.(e)); }
    readAsDataURL(blob) { Promise.resolve(blob.arrayBuffer()).then(ab => { this.result = 'data:' + (blob.type || 'application/octet-stream') + ';base64,' + Buffer.from(ab).toString('base64'); this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
    readAsText(blob) { Promise.resolve(blob.text()).then(t => { this.result = t; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
  };
}
const exporter = new GLTFExporter();
const arrayBuffer = await exporter.parseAsync(root, { binary: true, trs: false, onlyVisible: true });
const buf = Buffer.from(arrayBuffer);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, buf);
console.log('GLB écrit :', OUT, '—', buf.length, 'octets');
// sanity glTF 2.0 binary
if (buf.toString('ascii', 0, 4) !== 'glTF') throw new Error('en-tête GLB invalide');
if (buf.readUInt32LE(4) !== 2) throw new Error('version glTF != 2');
console.log('magic glTF version 2 OK ; total length', buf.readUInt32LE(8));
