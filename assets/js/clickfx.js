/* =====================================================================
   clickfx.js: what happens when you click anywhere on the page
   1. a ring bursts out from the click point
   2. a handful of confetti bits fly up and fall with gravity
   3. a wide shockwave ring rolls outward on a full-screen canvas and
      pushes the hero particles out of its way (home.js listens to fx:shock)
   Colours come from the active theme, so every scheme and era matches.
   Mouse and pen fire on press; touch fires on a tap, never while scrolling.
   ===================================================================== */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const SKIP = 'input, textarea, select, [contenteditable], .no-clickfx';
  const MAX_R = 380;

  /* ---------- theme colours ---------- */
  let colors = [];
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  function readColors() {
    document.body.appendChild(probe);
    const get = (v) => { probe.style.color = v; return getComputedStyle(probe).color; };
    colors = [
      get('var(--accent)'),
      get('color-mix(in oklab, var(--accent) 20%, #8b6dff)'),
      get('var(--fg)')
    ];
    probe.remove();
  }

  /* ---------- shockwave canvas ---------- */
  const cv = document.createElement('canvas');
  cv.className = 'clickfx-canvas';
  cv.setAttribute('aria-hidden', 'true');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, waves = [], running = false;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const w of waves) {
      w.r += 9;
      const k = 1 - w.r / MAX_R;
      ctx.strokeStyle = colors[0];
      ctx.globalAlpha = Math.max(0, k * 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    waves = waves.filter((w) => w.r < MAX_R);
    if (waves.length) requestAnimationFrame(frame);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  /* ---------- confetti ---------- */
  function confetti(x, y, n) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'clickfx-bit' + (i % 3 === 0 ? ' is-round' : '');
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.background = colors[i % colors.length];
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2;
      const v = 28 + Math.random() * 72;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 38;
      const spin = Math.random() * 540;
      s.animate([
        { transform: 'translate(-50%,-50%) translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${spin}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(-50%,-50%) translate(${dx * 1.2}px,${dy + 150}px) rotate(${spin * 1.6}deg) scale(.4)`, opacity: 0 }
      ], { duration: 1000 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  function fire(x, y) {
    const ring = document.createElement('i');
    ring.className = 'clickfx-ring';
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    ring.style.borderColor = colors[0];
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 650);

    confetti(x, y, 8);

    waves.push({ x, y, r: 0 });
    if (waves.length > 6) waves.shift();
    if (!running) { running = true; requestAnimationFrame(frame); }
    document.dispatchEvent(new CustomEvent('fx:shock', { detail: { x, y } }));
  }

  /* ---------- input ---------- */
  let touch = null;
  addEventListener('pointerdown', (e) => {
    if (!(e.target instanceof Element) || e.target.closest(SKIP) || e.button > 0) return;
    if (e.pointerType === 'touch') { touch = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; return; }
    fire(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener('pointerup', (e) => {
    if (!touch || e.pointerId !== touch.id) return;
    const tap = Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 10 && performance.now() - touch.t < 500;
    touch = null;
    if (tap) fire(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener('pointercancel', () => { touch = null; }, { passive: true });

  function init() {
    document.body.appendChild(cv);
    size(); readColors();
  }
  addEventListener('resize', size);
  document.addEventListener('themechange', () => requestAnimationFrame(readColors));
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
