// game/world.js — petit monde ouvert NFS Underground + zones + PNJ + quêtes + portails.
export const ZONES=['Buildings','Château','Parc','Mangofil Park','Aquapark','Lavapark'];
export const MANGOFIL=['parcours aérien','câbles','filets','tyroliennes'];
export const COURSE_TYPES=['Conquête de base','Score de figures','Score de vitesse','Bataille de drapeaux','Capture de drapeaux','Labyrinthe','Mine labyrinthe','Labyrinthe Coupe de Feu'];
export const LOOT={run:['boosts','raccourcis temporaires'],special:['progression générale']};
export const world={name:'petit monde ouvert',type:'NFS Underground',hub:'central',zones:ZONES,mangofilPark:MANGOFIL,narrowPassages:true,holes:true,vehicleShortcuts:true,exclusiveShortcuts:true};
export const npcs=[{id:'guide',name:'Guide',zone:'Buildings',dialogue:'Bienvenue',quests:['conquete-base']},{id:'chateau',name:'Gardien Château',zone:'Château',dialogue:'Course au château',quests:['score-figures']}];
export const quests=[{id:'conquete-base',name:'Conquête de base',course:'conquete-base'},{id:'score-figures',name:'Score de figures',course:'score-figures'},{id:'score-vitesse',name:'Score de vitesse',course:'score-vitesse'},{id:'mangofil',name:'Mangofil Park',zone:'Mangofil Park'}];
export const portals=[{id:'portal-buildings',zone:'Buildings',courses:COURSE_TYPES},{id:'portal-chateau',zone:'Château',courses:['Conquête de base','Capture de drapeaux']},{id:'portal-parc',zone:'Parc',courses:['Score de figures','Labyrinthe']},{id:'portal-mangofil',zone:'Mangofil Park',courses:['Score de vitesse','Labyrinthe Coupe de Feu']},{id:'portal-aquapark',zone:'Aquapark',courses:['Score de vitesse']},{id:'portal-lavapark',zone:'Lavapark',courses:['Labyrinthe Coupe de Feu']}];
export const captureFlagRule={adverseFlagCanReturnOnlyIfOwnFlagNotCaptured:true};
