// src/core/engine.js — UNIFIED 3D ENGINE : Three.js (WebGL) only. No Canvas2D rendering.
// The previous fixed-timestep Canvas2D `Engine` is replaced by the unified `RollsCrashEngine`.
// Input/timing helpers are preserved; rendering is 100% Three.js.
import { RollsCrashEngine } from '../../game/engine.js';

export { RollsCrashEngine };
export const Engine = RollsCrashEngine; // backwards-compatible alias, now WebGL/Three.js

// Fixed timestep 60 FPS + keyboard + Gamepad API + tactile (non-rendering input loop).
export class InputLoop {
  constructor({ canvas, onTick } = {}) {
    this.canvas = canvas; this.onTick = onTick || (() => {}); this.dt = 1 / 60;
    this.acc = 0; this.last = 0; this.raf = 0; this.running = false;
    this.keys = new Set(); this.touch = new Map(); this.listeners = [];
    this.resize = this.resize.bind(this); this.frame = this.frame.bind(this); this.bind();
  }
  bind() {
    addEventListener('resize', this.resize); addEventListener('orientationchange', this.resize);
    addEventListener('keydown', e => this.keys.add(e.key)); addEventListener('keyup', e => this.keys.delete(e.key));
    this.canvas?.addEventListener('pointerdown', e => { this.canvas.setPointerCapture?.(e.pointerId); this.touch.set(e.pointerId, e); this.keys.add('Touch'); });
    this.canvas?.addEventListener('pointerup', e => { this.touch.delete(e.pointerId); this.keys.delete('Touch'); });
    this.canvas?.addEventListener('pointercancel', e => { this.touch.delete(e.pointerId); this.keys.delete('Touch'); });
    this.resize();
  }
  on(name, fn) { this.listeners.push([name, fn]); return () => this.listeners = this.listeners.filter(x => x[1] !== fn); }
  emit(name, data) { this.listeners.filter(x => x[0] === name).forEach(x => x[1](data)); }
  resize() { const r = this.canvas?.getBoundingClientRect?.() || { width: innerWidth, height: innerHeight }; this.width = Math.max(1, r.width); this.height = Math.max(1, r.height); this.emit('resize', { width: this.width, height: this.height, landscape: this.width > this.height, portrait: this.height >= this.width }); }
  gamepad() { try { return navigator.getGamepads?.()[0] || null; } catch { return null; } }
  input() {
    const pad = this.gamepad();
    return {
      left: this.keys.has('ArrowLeft') || this.keys.has('a') || this.keys.has('A') || !!pad?.buttons[14]?.pressed,
      right: this.keys.has('ArrowRight') || this.keys.has('d') || this.keys.has('D') || !!pad?.buttons[15]?.pressed,
      axis: pad?.axes?.[0] || 0,
      jump: this.keys.has(' ') || this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('w') || this.keys.has('W') || !!pad?.buttons[0]?.pressed,
      slide: this.keys.has('ArrowDown') || this.keys.has('s') || this.keys.has('S') || this.keys.has('Shift') || !!pad?.buttons[1]?.pressed,
      attack: this.keys.has('j') || this.keys.has('J') || !!pad?.buttons[2]?.pressed,
      block: this.keys.has('k') || this.keys.has('K') || !!pad?.buttons[3]?.pressed,
      touch: this.touch.size > 0
    };
  }
  start() { this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  frame(now) { if (!this.running) return; const delta = Math.min(.25, (now - this.last) / 1000); this.last = now; this.acc += delta; while (this.acc >= this.dt) { this.onTick(this.dt, this.input()); this.acc -= this.dt; } this.raf = requestAnimationFrame(this.frame); }
}
