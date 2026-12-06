// game/hud.js — HUD Three.js-friendly, NO Canvas2D. Superstar (CSS diamond) + radar (HTML) + objectif + identité + mobile.
export class HUD {
  constructor(root) { this.root = root; this.el = null; this.mount(); }
  mount() {
    this.el = document.createElement('div'); this.el.className = 'rp-hud';
    this.el.innerHTML = `<div class="superstar"><div class="star"></div><span id="superstarPct">50%</span><span id="combo">Paragon 0</span></div><div id="vitals">PV 100 · Énergie 100</div><div id="objective">Objectif actif</div><div id="identity"></div><div id="radar"><span class="radar-self"></span></div>`;
    this.root.appendChild(this.el); this.style(); this.addTouch(); return this.el;
  }
  style() {
    const s = document.createElement('style');
    s.textContent = `.rp-hud{position:fixed;inset:0;pointer-events:none;z-index:20;font-size:12px;color:#e8ecff}.superstar{position:fixed;right:12px;bottom:92px;pointer-events:none;text-align:center;width:72px}.superstar .star{width:40px;height:68px;margin:auto;background:rgba(255,215,106,.18);border:2px solid #ffd76a;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);filter:drop-shadow(0 0 8px #39ffd6);transform-origin:center;transition:transform .06s linear}#superstarPct{display:block;color:#39ffd6;font-size:10px;margin-top:2px}#vitals,#objective,#identity{position:fixed;left:10px;background:rgba(5,6,15,.55);border:1px solid #39ffd644;border-radius:10px;padding:5px 8px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);margin:3px}#vitals{top:10px}#objective{top:38px}#identity{top:66px}#radar{position:fixed;right:10px;top:10px;width:110px;height:110px;border:1px solid #39ffd644;border-radius:12px;background:rgba(5,6,15,.55);overflow:hidden}#radar .radar-self{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;background:#ffd76a}#radar .dot{position:absolute;width:4px;height:4px;background:#e8ecff}#radar .dot-q{position:absolute;width:4px;height:4px;background:#39ffd6}#radar .dot-p{position:absolute;width:6px;height:6px;border:1px solid #1e6bff}.touch{position:fixed;bottom:10px;left:0;right:0;display:flex;justify-content:space-between;padding:0 10px;pointer-events:none}.touch button{pointer-events:auto;min-width:48px;min-height:48px;border-radius:12px;border:1px solid #39ffd644;background:rgba(5,6,15,.55);color:#e8ecff;margin:2px;touch-action:none}.touch button.active{border-color:#ffd76a}.touch .right{display:flex;gap:4px}`;
    document.head.appendChild(s);
  }
  addTouch() {
    const t = document.createElement('div'); t.className = 'touch';
    t.innerHTML = '<div class="left"><button data-touch="left">←</button><button data-touch="right">→</button><button data-touch="jump">A</button></div><div class="right"><button data-touch="figure">Fig</button><button data-touch="attack">Atq</button><button data-touch="parryDodge">Par</button><button data-touch="power">Pow</button><button data-touch="interact">Int</button></div>';
    document.body.appendChild(t); return t;
  }
  update(state = {}) {
    const q = this.el.querySelector.bind(this.el);
    q('#combo').textContent = 'Paragon ' + (state.paragon || 0) + ' · combo ' + (state.combo || 0);
    q('#vitals').textContent = `PV ${state.hp ?? 100} · Énergie ${state.energy ?? 100}`;
    q('#objective').textContent = (state.quest || state.objective || 'Objectif actif') + ' · Paragon ' + (state.paragon || 0) + (state.flags ? ' · Drapeaux' : '') + (state.labyrinth ? ' · Labyrinthe' : '');
    q('#identity').textContent = `${state.cls || 'Classe'} · ${state.vehicle || 'Véhicule'} · ${state.stickColor || 'Stick'}`;
    this.drawSuperstar(state.balance ?? .5, state.rotation || 0); this.drawRadar(state);
  }
  // Superstar d'équilibre : losange/diamant plus long que large qui pivote et fait la balance (HTML/CSS, pas Canvas2D).
  drawSuperstar(balance = .5, rotation = 0) {
    const star = this.el.querySelector('.superstar .star'); const pct = this.el.querySelector('#superstarPct');
    const b = Math.max(0, Math.min(1, balance)); const ty = Math.sin(rotation) * 6;
    if (star) star.style.transform = `translateY(${ty}px) rotate(${rotation}rad) scale(${1 + (b - .5) * .2},${1 - (b - .5) * .2})`;
    if (pct) pct.textContent = Math.round(b * 100) + '%';
  }
  drawRadar(state = {}) {
    const c = this.el.querySelector('#radar'); if (!c) return;
    c.querySelectorAll('.dot,.dot-q,.dot-p').forEach(d => d.remove());
    const put = (p, cls, def) => { const d = document.createElement('span'); d.className = cls; d.style.left = Math.max(0, Math.min(110, p.x ?? def)) + 'px'; d.style.top = Math.max(0, Math.min(110, p.y ?? def)) + 'px'; c.appendChild(d); };
    (state.npcs || []).forEach(p => put(p, 'dot', 10)); (state.quests || []).forEach(p => put(p, 'dot-q', 20)); (state.portals || []).forEach(p => put(p, 'dot-p', 30));
  }
}
