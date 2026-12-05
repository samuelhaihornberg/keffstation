// game/object-format.js — GLB + JSON standard, PBR, attach points, loader, procedural maps.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import {GLTFLoader} from 'https://unpkg.com/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
export const ATTACH_POINTS=['weapon','handL','handR','footL','footR','wheelFL','wheelFR','wheelRL','wheelRR','support','effect','mangofilCable','net','grindRail'];
export const PBR_DEFAULTS={metalness:0,roughness:.5,envMapIntensity:1,normalMap:null,roughnessMap:null};
export const loader=new GLTFLoader();
export function proceduralNormalMap(size=64){const data=new Uint8Array(size*size*4);for(let i=0;i<size*size;i++){data[i*4]=128+Math.sin(i*.7)*40;data[i*4+1]=128+Math.cos(i*.5)*40;data[i*4+2]=255;data[i*4+3]=255}const t=new THREE.DataTexture(data,size,size);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t}
export function proceduralRoughnessMap(size=64){const data=new Uint8Array(size*size*4);for(let i=0;i<size*size;i++){const v=110+Math.floor(Math.random()*70);data[i*4]=v;data[i*4+1]=v;data[i*4+2]=v;data[i*4+3]=255}const t=new THREE.DataTexture(data,size,size);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t}
export function standardMaterial(o={}){return new THREE.MeshStandardMaterial({metalness:o.metalness??0,roughness:o.roughness??.5,envMapIntensity:o.envMapIntensity??1,normalMap:o.normalMap??proceduralNormalMap(),roughnessMap:o.roughnessMap??proceduralRoughnessMap(),map:o.map??null})}
export function loadGLB(url){return new Promise((res,rej)=>loader.load(url,g=>{normalize(g.scene);res(g)},undefined,rej))}
export function normalize(root){root.scale.setScalar(1);root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(!o.userData.attachPoints)o.userData.attachPoints=[];ATTACH_POINTS.forEach(n=>{if(o.name===n||o.name.includes(n))o.userData.attachPoints.push(n)});if(o.material){const m=o.material;m.envMapIntensity=m.envMapIntensity??1;if(!m.normalMap)m.normalMap=proceduralNormalMap();if(!m.roughnessMap)m.roughnessMap=proceduralRoughnessMap();m.needsUpdate=true}}});return root}
