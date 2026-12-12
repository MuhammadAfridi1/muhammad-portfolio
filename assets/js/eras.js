/* =====================================================================
   eras.js: Nostalgia mode
   Restyles the whole site as Windows 98, a retro arcade, the early
   2000s or the year 2050. Pure CSS (eras.css) switched by
   data-era on <html>; the choice is saved on this device.
   The saved era is applied before first paint by the inline script
   in each page's <head>, so there is no flash of the modern look.
   ===================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const actions = document.querySelector('.nav-actions');
  if (!actions) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  const ERAS = [
    { id: 'modern', name: 'Modern',        year: 'Today', note: 'The everyday look' },
    { id: 'win98',  name: 'Windows 98',    year: '1998',  note: 'Grey windows, bevels and a teal desktop' },
    { id: 'arcade', name: 'Retro Arcade',  year: '1985',  note: 'Pixel type, neon and CRT scanlines' },
    { id: 'y2k',    name: 'Early 2000s',   year: '2004',  note: 'Glossy aqua buttons and Web 2.0 shine' },
    { id: 'future', name: '2050',          year: '2050',  note: 'Holographic glass and a HUD interface' }
  ];
  const IDS = ERAS.map((e) => e.id);

  const ICON = {
    era: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  const current = () => (IDS.includes(root.getAttribute('data-era')) ? root.getAttribute('data-era') : 'modern');

  // Classic brightness for each era; the light / dark button flips it and the choice is kept per era
  const NATURAL_LIGHT = { win98: true, y2k: true, arcade: false, future: false };
  function lightFor(id) {
    if (id === 'modern') return store.get('theme') === 'light';
    const saved = store.get(`era-light-${id}`);
    return saved ? saved === 'light' : NATURAL_LIGHT[id];
  }

  function setEra(id) {
    if (id === 'modern') root.removeAttribute('data-era'); else root.setAttribute('data-era', id);
    root.classList.toggle('light', lightFor(id));
    store.set('era', id === 'modern' ? null : id);
    render();
    // Particles, theme-color meta and anything else that reads tokens listen for this
    document.dispatchEvent(new CustomEvent('themechange', { detail: { light: root.classList.contains('light'), era: id } }));
  }
  // Switch with a CRT "power-on": the new look opens out from a line across the middle
  function applyEra(id) {
    if (id === current()) return;
    if (!document.startViewTransition || reduceMotion) return setEra(id);
    document.startViewTransition(() => setEra(id)).ready.then(() => {
      root.animate(
        { clipPath: ['inset(49.5% 0 49.5% 0)', 'inset(0 0 0 0)'], filter: ['brightness(2.2)', 'brightness(1)'] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  /* ---------- Header button ---------- */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'era-toggle';
  btn.setAttribute('aria-label', 'Nostalgia mode: restyle the site');
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = ICON.era;
  const music = actions.querySelector('.music-toggle');
  actions.insertBefore(btn, music ? music.nextSibling : (actions.querySelector('.appearance-toggle') || actions.firstChild));

  /* ---------- Panel ---------- */
  const panel = document.createElement('section');
  panel.className = 'era-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Nostalgia mode');
  panel.hidden = true;
  panel.innerHTML = `
    <header class="era-head">
      <div><strong>Nostalgia mode</strong><span>Travel through time. Saved on this device.</span></div>
      <button type="button" class="era-close" aria-label="Close">${ICON.close}</button>
    </header>
    <div class="era-list" role="radiogroup" aria-label="Choose a style">
      ${ERAS.map((e) => `
        <button type="button" class="era-opt" role="radio" data-era-opt="${e.id}" aria-checked="false">
          <span class="era-prev era-prev--${e.id}" aria-hidden="true"><i></i><b></b></span>
          <span class="era-text"><strong>${e.name}</strong><small>${e.note}</small></span>
          <span class="era-year">${e.year}</span>
        </button>`).join('')}
    </div>
    <p class="era-foot">Every style has a light and a dark version: use the brightness button. Colour schemes apply in Modern.</p>`;
  document.body.appendChild(panel);

  const opts = Array.from(panel.querySelectorAll('.era-opt'));
  function render() {
    const id = current();
    opts.forEach((o) => {
      const on = o.dataset.eraOpt === id;
      o.setAttribute('aria-checked', String(on));
      o.tabIndex = on ? 0 : -1;
    });
    btn.classList.toggle('is-active', id !== 'modern');
  }

  function open() {
    render();
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    const sel = panel.querySelector('.era-opt[aria-checked="true"]');
    if (sel) sel.focus({ preventScroll: true });
  }
  function close(focusBack) {
    if (panel.hidden) return;
    panel.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 220);
    if (focusBack) btn.focus();
  }

  btn.addEventListener('click', () => (panel.hidden ? open() : close(false)));
  panel.addEventListener('click', (e) => {
    if (e.target.closest('.era-close')) return close(true);
    const o = e.target.closest('.era-opt');
    if (o) { applyEra(o.dataset.eraOpt); render(); }
  });
  // Radio-group arrow keys
  panel.addEventListener('keydown', (e) => {
    const o = e.target.closest('.era-opt');
    if (!o || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const i = opts.indexOf(o) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    const next = opts[(i + opts.length) % opts.length];
    applyEra(next.dataset.eraOpt); render(); next.focus();
  });
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(true); });

  render();
  window.Portfolio = Object.assign(window.Portfolio || {}, { setEra: applyEra });
})();
