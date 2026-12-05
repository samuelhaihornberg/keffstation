// game/vfx-objects.js — VFX modulaire par objet.
export class VfxObjects{constructor(scene){this.scene=scene;this.items=[]}add(kind,position={x:0,y:0,z:0},opts={}){const v={kind,position,t:0,...opts};this.items.push(v);return v}update(dt=1/60){this.items=this.items.filter(v=>(v.t+=dt)<(v.duration||.45));return this.items}byKind(kind){return this.items.filter(v=>v.kind===kind)}}
export const VFX={vehicles:['wheelTrail','slideSparks','brakeSparks','boost','glide'],parkourRailsWalls:['grindSparks','grindTrail','wallRunSparks','wallRunTrail'],weaponsCombat:['impact','shockwave','comboClick','combo','parade','esquive'],portalsCourses:['activationRing','halo','portalActivation'],loot:['runGlow','runLoot','specialAura','specialLoot']};
export function emitVehicle(vfx,kind='wheelTrail',pos){return vfx.add(kind,pos,{category:'vehicles'})}
export function emitParkour(vfx,kind='grindSparks',pos){return vfx.add(kind,pos,{category:'parkour'})}
export function emitCombat(vfx,kind='impact',pos){return vfx.add(kind,pos,{category:'combat'})}
export function emitPortal(vfx,pos){return vfx.add('activationRing',pos,{category:'portals'})}
export function emitLoot(vfx,special=false,pos){return vfx.add(special?'specialAura':'runGlow',pos,{category:'loot'})}
