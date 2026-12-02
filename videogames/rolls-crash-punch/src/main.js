// Rolls-Crash-punch : Stick-Emojis — PWA Canvas 2D, fixed-step + smoke test.
import { Engine } from './core/engine.js';
import { Stickman } from './entities/stickman.js';
import { EMOJI_PROFILES } from './data/emojis.js';
import { VEHICLES } from './data/vehicles.js';
import { CLASSES } from './data/classes.js';
import { drawArena, mountEmojiPicker } from './ui/hud.js';

const canvas = document.getElementById('canvas');
const home = document.getElementById('home');
const play = document.getElementById('play');
const hud = document.getElementById('hud');
let profile = EMOJI_PROFILES['😎'];
const player = new Stickman('😎', profile);
let width = innerWidth, height = innerHeight, floor = height * .72 + 42;

const engine = new Engine({
  canvas,
  onTick: (dt, input) => {
    player.update(dt, input, width, height, floor);
  },
  onDraw: (ctx, w, h) => {
    width = w; height = h; floor = drawArena(ctx, w, h);
    player.x ||= w / 2; player.y ||= floor; player.draw(ctx);
  }
});

engine.on('resize', ({ width: w, height: h }) => { width = w; height = h; floor = h * .72 + 42; });

function start() {
  home.hidden = true; canvas.hidden = false; hud.hidden = false;
  engine.resize(); player.x = width / 2; player.y = floor; engine.start();
  document.documentElement.requestFullscreen?.().catch(() => {});
}

mountEmojiPicker(hud, EMOJI_PROFILES, '😎', (emoji, p) => { profile = p; player.setEmoji(emoji, p); });
play?.addEventListener('click', start);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
console.info('Rolls-Crash-punch', { vehicles: VEHICLES.length, classes: CLASSES.length });
