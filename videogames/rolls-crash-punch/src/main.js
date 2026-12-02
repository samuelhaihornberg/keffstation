// src/main.js — smoke test + parkour + momentum + camera + tactile.
import { Engine } from './core/engine.js';
import { Stickman } from './entities/stickman.js';
import { EMOJI_PROFILES } from './data/emojis.js';
import { VEHICLES } from './data/vehicles.js';
import { CLASSES } from './data/classes.js';
import { drawArena, mountEmojiPicker } from './ui/hud.js';
import { Arena } from './world/arena.js';
import { Camera } from './world/camera.js';
import { Parkour } from './entities/parkour.js';

const canvas = document.getElementById('canvas'), home = document.getElementById('home'), play = document.getElementById('play'), hud = document.getElementById('hud');
let profile = EMOJI_PROFILES['😎'], width = innerWidth, height = innerHeight, floor = height * .72 + 42;
const player = new Stickman('😎', profile), arena = new Arena(), camera = new Camera(), parkour = new Parkour(player, arena);
let hit = { ground: false, wall: 0 };

const engine = new Engine({
  canvas,
  onTick: (dt, input) => {
    const prev = { x: player.x, y: player.y };
    const touchInput = { ...input };
    document.querySelectorAll('[data-touch]').forEach(b => { if (b.classList.contains('active')) touchInput[b.dataset.touch] = true; });
    player.update(dt, touchInput, width, height, 1e9);
    hit = arena.resolve(player, prev);
    if (hit.ground) player.grounded = true;
    parkour.update(dt, touchInput, hit);
    camera.update(player, dt, width, height);
  },
  onDraw: (ctx, w, h) => {
    width = w; height = h; floor = h * .72 + 42;
    ctx.clearRect(0, 0, w, h); drawArena(ctx, w, h);
    ctx.save(); camera.apply(ctx, w, h); arena.draw(ctx); parkour.drawTrail(ctx); player.x ||= w / 2; player.y ||= arena.blocks[0].y; player.draw(ctx); ctx.restore();
    renderMomentum();
  }
});
engine.on('resize', ({ width: w, height: h }) => { width = w; height = h; floor = h * .72 + 42; });

function renderMomentum(){const bar=document.getElementById('momentum');if(bar){bar.style.width=parkour.momentum+'%';}const label=document.getElementById('figure');if(label)label.textContent=parkour.lastFigure;}
function start(){home.hidden=true;canvas.hidden=false;hud.hidden=false;mountTouch();engine.resize();player.x=width/2;player.y=arena.blocks[0].y;engine.start();document.documentElement.requestFullscreen?.().catch(()=>{});}
function mountTouch(){if(document.getElementById('touch'))return;const t=document.createElement('div');t.id='touch';t.innerHTML='<button data-touch="left">←</button><button data-touch="slide">S</button><button data-touch="right">→</button><button data-touch="jump">A</button><button data-touch="slide">B</button>';t.querySelectorAll('button').forEach(b=>{const on=e=>{e.preventDefault();b.classList.add('active')},off=e=>{e.preventDefault();b.classList.remove('active')};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});document.body.appendChild(t);}

mountEmojiPicker(hud, EMOJI_PROFILES, '😎', (emoji,p)=>{profile=p;player.setEmoji(emoji,p);});
const hudBar=document.createElement('div');hudBar.className='momentum-wrap';hudBar.innerHTML='<div id="momentum"></div><span id="figure">READY</span>';hud.appendChild(hudBar);
play?.addEventListener('click',start);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
console.info('Rolls-Crash-punch',{vehicles:VEHICLES.length,classes:CLASSES.length});
