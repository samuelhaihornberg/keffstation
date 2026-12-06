// Unified Three.js (WebGL) launcher — no Canvas2D game rendering.
import { RollsCrashEngine } from '../game/engine.js';
const canvas=document.getElementById('canvas')||document.getElementById('c')||document.createElement('canvas');
canvas.hidden=false;canvas.style.position='fixed';canvas.style.inset='0';canvas.style.width='100vw';canvas.style.height='100dvh';
const home=document.getElementById('home'),play=document.getElementById('play'),hud=document.getElementById('hud');
if(!canvas.isConnected)document.body.appendChild(canvas);
const engine=new RollsCrashEngine(canvas);let raf=0;let w=innerWidth,h=innerHeight;
function resize(){w=innerWidth;h=innerHeight;engine.resize();engine.camera.aspect=w/h;engine.camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
// Sol test + stick-emoji articulé via Three.js (aucun rendu 2D plat).
const THREE=await import('https://unpkg.com/three@0.170.0/build/three.module.js');
const floor=new THREE.Mesh(new THREE.BoxGeometry(30,.2,30),new THREE.MeshStandardMaterial({color:0x0b1230,roughness:.55,metalness:.1}));floor.position.y=-.1;floor.receiveShadow=true;engine.scene.add(floor);
const stickMat=new THREE.MeshPhysicalMaterial({color:0xe8ecff,roughness:.35,metalness:.05,clearcoat:.2});const stick=new THREE.Group();stick.name='stick-emoji-test';
function capsule(r,hh){const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,hh,8,16),stickMat);m.castShadow=true;return m}
const torso=capsule(.16,.55);torso.position.y=1;stick.add(torso);const hips=capsule(.13,.25);hips.position.y=.55;stick.add(hips);
const head=new THREE.Group();head.name='head_emoji';head.position.y=1.55;const ring=new THREE.Mesh(new THREE.TorusGeometry(.18,.025,12,24),stickMat);ring.rotation.x=Math.PI/2;head.add(ring);stick.add(head);
const armL=capsule(.045,.5);armL.position.set(-.35,1.05,0);armL.rotation.z=.5;const armR=capsule(.045,.5);armR.position.set(.35,1.05,0);armR.rotation.z=-.5;stick.add(armL,armR);
const legL=capsule(.055,.6);legL.position.set(-.13,.25,0);const legR=capsule(.055,.6);legR.position.set(.13,.25,0);stick.add(legL,legR);engine.scene.add(stick);
try{await engine.loadGLB('./assets/glb/stick-emoji-sample.glb',g=>{g.position.set(2,0,0);g.scale.setScalar(.8);});}catch{}
engine.scene.add(new THREE.AmbientLight(0xffffff,.55));const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);engine.scene.add(sun);engine.scene.add(new THREE.HemisphereLight(0x9fdcff,0x10142e,.7));
const rim=new THREE.PointLight(0x39ffd6,1.2,12);rim.position.set(-3,3,-2);engine.scene.add(rim);
engine.camera.position.set(0,2.4,5);engine.camera.lookAt(0,1,0);
function frame(t){const time=(t||0)/1000;stick.rotation.y=Math.sin(time*.6)*.08;head.position.y=1.55+Math.sin(time*2.2)*.015;armL.rotation.z=.5+Math.sin(time*8)*.08;armR.rotation.z=-.5-Math.sin(time*8)*.08;legL.rotation.z=Math.sin(time*8)*.06;legR.rotation.z=-Math.sin(time*8)*.06;engine.render();raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
function start(){if(home)home.hidden=true;if(hud)hud.hidden=false;document.documentElement.requestFullscreen?.().catch(()=>{});}
play?.addEventListener('click',start);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
if(!play){start();}
