/* =====================================================================
   core.js — shared behaviour for every page
   theme · cursor · magnetic buttons · header · mobile menu ·
   scroll progress · reveal / split text · modal helper
   ===================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const lerp = (a, b, t) => a + (b - a) * t;
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Shared pointer state, smoothed in one rAF loop */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, sx: innerWidth / 2, sy: innerHeight / 2, active: false };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });

  /* ---------- Theme (circle reveal via View Transitions) ---------- */
  function setTheme(light) {
    root.classList.toggle('light', light);
    localStorage.setItem('theme', light ? 'light' : 'dark');
    document.dispatchEvent(new CustomEvent('themechange', { detail: { light } }));
  }
  function toggleTheme(origin) {
    const next = !root.classList.contains('light');
    if (!document.startViewTransition || reduceMotion) return setTheme(next);
    const x = origin ? origin.x : innerWidth / 2;
    const y = origin ? origin.y : innerHeight / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  }
  $$('.theme-toggle').forEach((btn) => btn.addEventListener('click', () => {
    const r = btn.getBoundingClientRect();
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }));

  /* ---------- Custom cursor + ambient glow ---------- */
  const cursor = $('.cursor');
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  const label = $('.cursor-label');
  const ambient = $('.ambient');
  if (cursor && finePointer && !reduceMotion) {
    root.classList.add('has-cursor');
    document.addEventListener('pointerover', (e) => {
      const labelled = e.target.closest('[data-cursor]');
      const interactive = e.target.closest('a, button, [role="button"], input, label, .chip');
      cursor.classList.toggle('is-label', !!labelled);
      cursor.classList.toggle('is-hover', !!interactive && !labelled);
      if (labelled) label.textContent = labelled.getAttribute('data-cursor');
    });
    document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('pointerenter', () => { cursor.style.opacity = '1'; });
  }

  let ringX = pointer.x, ringY = pointer.y;
  function frame() {
    pointer.sx = lerp(pointer.sx, pointer.x, 0.08);
    pointer.sy = lerp(pointer.sy, pointer.y, 0.08);
    if (root.classList.contains('has-cursor')) {
      ringX = lerp(ringX, pointer.x, 0.2);
      ringY = lerp(ringY, pointer.y, 0.2);
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    }
    if (ambient && pointer.active) ambient.style.transform = `translate3d(${pointer.sx}px, ${pointer.sy}px, 0)`;
    requestAnimationFrame(frame);
  }
  if (!reduceMotion) requestAnimationFrame(frame);

  /* ---------- Magnetic elements ---------- */
  function magnetize(el) {
    if (!finePointer || reduceMotion || el.dataset.magnetized) return;
    el.dataset.magnetized = '1';
    const strength = parseFloat(el.dataset.magnetic) || 0.3;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  $$('[data-magnetic]').forEach(magnetize);

  /* ---------- Spotlight: cards track the mouse via CSS vars ---------- */
  function spotlight(el) {
    if (!finePointer) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  /* ---------- 3D tilt ---------- */
  function tilt(el, max = 8) {
    if (!finePointer || reduceMotion) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  /* ---------- Header: scrolled state, hide on scroll down, progress ---------- */
  const header = $('#siteHeader');
  const progress = $('.scroll-progress span');
  let lastY = scrollY;
  function onScroll() {
    const y = scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
      const menuOpen = document.body.classList.contains('menu-open');
      header.classList.toggle('is-hidden', !menuOpen && y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('is-hidden');
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $('#navBurger');
  const menu = $('#mobileMenu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    $$('.mobile-menu-links a', menu).forEach((a, i) => { a.style.transitionDelay = open ? `${120 + i * 50}ms` : '0ms'; });
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', () => { if (innerWidth > 980) setMenu(false); });
  }

  /* ---------- Split headings into words ---------- */
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.innerHTML = `<span style="--i:${i++}">${escapeHTML(part)}</span>`;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
  }

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = 'IntersectionObserver' in window && !reduceMotion
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    : null;

  function observeReveal(scope = document) {
    $$('.split', scope).forEach(splitWords);
    $$('.reveal, .split', scope).forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      if (revealObserver) revealObserver.observe(el); else el.classList.add('is-visible');
    });
  }
  observeReveal();

  /* ---------- Modal helper (focus return, Esc, backdrop) ---------- */
  function createModal(el, { onClose } = {}) {
    let lastFocus = null;
    function close() {
      if (el.hidden || el.classList.contains('is-closing')) return;
      el.classList.add('is-closing');
      setTimeout(() => {
        el.hidden = true;
        el.classList.remove('is-closing');
        document.body.style.overflow = '';
        if (onClose) onClose();
        if (lastFocus) lastFocus.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 280);
    }
    function open() {
      lastFocus = document.activeElement;
      el.hidden = false;
      document.body.style.overflow = 'hidden';
      const focusTarget = el.querySelector('[autofocus], input, .modal-close');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }
    $$('[data-close]', el).forEach((b) => b.addEventListener('click', close));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) close(); });
    return { open, close, get isOpen() { return !el.hidden; } };
  }

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  root.classList.remove('no-js');

  window.Core = { $, $$, lerp, escapeHTML, pointer, reduceMotion, finePointer, magnetize, spotlight, tilt, observeReveal, splitWords, createModal, toggleTheme };
})();
