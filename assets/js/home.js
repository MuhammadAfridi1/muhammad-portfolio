/* =====================================================================
   home.js — the living home page
   Renders every section from data/site-data.js and wires up:
   intro · particle field · interactive name · role scramble · stats ·
   portrait tilt · marquee · experience line · projects · certificates ·
   workspace count · contact · command palette
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, escapeHTML: esc, pointer, reduceMotion, finePointer, magnetize, spotlight, tilt, observeReveal, createModal, toggleTheme } = window.Core;
  const DATA = window.SITE_DATA;
  const mailto = (subject) => `mailto:${DATA.profile.email}?subject=${encodeURIComponent(subject)}`;
  const pad = (n) => String(n).padStart(2, '0');

  /* Official technology logos (images/tech, from Devicon and Simple Icons) */
  const TECH = {
    'c': 'c', 'c++': 'cplusplus', 'java': 'java', 'python': 'python', 'javascript': 'javascript',
    'html': 'html', 'css': 'css', 'react': 'react', 'node.js': 'nodejs', 'express': 'express',
    'mongodb': 'mongodb', 'android': 'android', 'flutter': 'flutter', 'pandas': 'pandas', 'numpy': 'numpy',
    'matplotlib': 'matplotlib', 'git': 'git', 'github': 'github', 'power bi': 'powerbi',
    'excel': 'excel', 'ms excel': 'excel', 'ms word': 'word', 'powerpoint': 'powerpoint'
  };
  const MONO = new Set(['express', 'github']);
  const DARK = new Set(['pandas']);
  const techTag = (name) => {
    const key = TECH[String(name).toLowerCase()];
    const icon = key ? `<img class="tech-ico${MONO.has(key) ? ' tech-mono' : ''}${DARK.has(key) ? ' tech-dark' : ''}" src="images/tech/${key}.svg" alt="" width="16" height="16" loading="lazy" decoding="async">` : '';
    return `<li${key ? ' class="has-ico"' : ''}>${icon}${esc(name)}</li>`;
  };

  /* ================= Intro ================= */
  (function intro() {
    const el = $('#intro');
    if (!el) return;
    const word = $('#introWord');
    const bar = $('#introBar');
    const count = $('#introCount');
    if (reduceMotion || sessionStorage.getItem('intro-seen')) { el.remove(); return; }
    document.body.classList.add('is-loading');
    word.innerHTML = word.textContent.split('').map((c, i) =>
      c === ' ' ? ' ' : `<span class="ch" style="animation-delay:${(0.1 + i * 0.03).toFixed(2)}s">${esc(c)}</span>`).join('');
    const duration = 1500;
    const start = performance.now();
    (function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      bar.style.width = `${eased * 100}%`;
      count.textContent = Math.round(eased * 100);
      if (t < 1) return requestAnimationFrame(tick);
      el.classList.add('is-done');
      document.body.classList.remove('is-loading');
      sessionStorage.setItem('intro-seen', '1');
      setTimeout(() => el.remove(), 1100);
    })(start);
  })();

  /* ================= Hero: particle field ================= */
  (function particles() {
    const canvas = $('#heroCanvas');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    const hero = $('#home');
    let w, h, dpr, nodes = [], color = '34, 214, 216', running = true;
    let shocks = [];

    function readColor() { color = getComputedStyle(document.documentElement).getPropertyValue('--particle').trim() || '34, 214, 216'; }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = hero.offsetWidth; h = hero.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 18000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6
      }));
    }
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      const rect = canvas.getBoundingClientRect();
      const mx = pointer.x - rect.left, my = pointer.y - rect.top;
      const mouseIn = pointer.active && my > 0 && my < h;
      for (const n of nodes) {
        if (mouseIn) {
          const dx = mx - n.x, dy = my - n.y, d = Math.hypot(dx, dy);
          if (d < 200 && d > 1) { n.vx += (dx / d) * 0.012; n.vy += (dy / d) * 0.012; }
        }
        for (const s of shocks) {
          const sx = n.x - s.x, sy = n.y - s.y, sd = Math.hypot(sx, sy) || 1;
          if (Math.abs(sd - s.r) < 30) { const f = (1 - s.r / 380) * 2.4; n.vx += (sx / sd) * f; n.vy += (sy / sd) * f; }
        }
        const fast = Math.hypot(n.vx, n.vy) > 1;
        n.vx *= fast ? 0.94 : 0.985; n.vy *= fast ? 0.94 : 0.985;
        n.vx += (Math.random() - 0.5) * 0.02; n.vy += (Math.random() - 0.5) * 0.02;
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); } else if (n.x > w) { n.x = w; n.vx = -Math.abs(n.vx); }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); } else if (n.y > h) { n.y = h; n.vy = -Math.abs(n.vy); }
      }
      for (const s of shocks) s.r += 9;
      shocks = shocks.filter((s) => s.r < 380);
      // Lines are grouped into 4 opacity buckets so each frame needs only a few stroke() calls
      const B = 4, paths = [], mpaths = [];
      for (let k = 0; k < B; k++) { paths.push(new Path2D()); mpaths.push(new Path2D()); }
      const dots = new Path2D();
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 14400) {
            const k = Math.min(B - 1, Math.floor((Math.sqrt(d2) / 120) * B));
            paths[k].moveTo(a.x, a.y); paths[k].lineTo(b.x, b.y);
          }
        }
        if (mouseIn) {
          const dx = a.x - mx, dy = a.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 32400) {
            const k = Math.min(B - 1, Math.floor((Math.sqrt(d2) / 180) * B));
            mpaths[k].moveTo(a.x, a.y); mpaths[k].lineTo(mx, my);
          }
        }
        dots.moveTo(a.x + a.r, a.y); dots.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      }
      ctx.lineWidth = 1;
      for (let k = 0; k < B; k++) {
        const t = (k + 0.5) / B;
        ctx.strokeStyle = `rgba(${color}, ${((1 - t) * 0.22).toFixed(3)})`; ctx.stroke(paths[k]);
        if (mouseIn) { ctx.strokeStyle = `rgba(${color}, ${((1 - t) * 0.55).toFixed(3)})`; ctx.stroke(mpaths[k]); }
      }
      ctx.fillStyle = `rgba(${color}, 0.7)`; ctx.fill(dots);
      requestAnimationFrame(draw);
    }
    readColor(); resize(); draw();
    addEventListener('resize', resize);
    document.addEventListener('themechange', readColor);
    document.addEventListener('fx:shock', (e) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      shocks.push({ x: e.detail.x - rect.left, y: e.detail.y - rect.top, r: 0 });
    });
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(draw);
    }).observe(hero);
  })();

  /* ================= Hero: name letters react to the cursor ================= */
  (function interactiveName() {
    const name = $('#heroName');
    if (!name) return;
    $$('.hero-name-line', name).forEach((line) => {
      const wrap = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            child.textContent.split('').forEach((c) => {
              if (c === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
              const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; frag.appendChild(s);
            });
            child.replaceWith(frag);
          } else wrap(child);
        });
      };
      wrap(line);
    });
    if (!finePointer || reduceMotion) return;
    const chars = $$('.ch', name);
    let raf = null, visible = true, centers = null, box = null, active = false;
    const measure = () => {
      // page coordinates, taken with the letters at rest
      centers = chars.map((ch) => { const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2 + scrollX - (ch._tx || 0), y: r.top + r.height / 2 + scrollY - (ch._ty || 0) }; });
      const r = name.getBoundingClientRect();
      box = { l: r.left + scrollX - 170, r: r.right + scrollX + 170, t: r.top + scrollY - 170, b: r.bottom + scrollY + 170 };
    };
    addEventListener('resize', () => { centers = null; }, { passive: true });
    if (document.fonts) document.fonts.ready.then(() => { centers = null; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(name);
    const reset = () => { if (!active) return; active = false; chars.forEach((ch) => { ch.style.transform = ''; ch._tx = ch._ty = 0; }); };
    addEventListener('pointermove', () => {
      if (raf || !visible) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        if (!centers) measure();
        const px = pointer.x + scrollX, py = pointer.y + scrollY;
        if (px < box.l || px > box.r || py < box.t || py > box.b) return reset();
        active = true;
        chars.forEach((ch, i) => {
          const dx = px - centers[i].x, dy = py - centers[i].y;
          const d = Math.hypot(dx, dy) || 1;
          const f = Math.max(0, 1 - d / 160);
          ch._tx = f ? (-dx / d) * f * 8 : 0; ch._ty = f ? -f * 14 : 0;
          ch.style.transform = f ? `translate(${ch._tx}px, ${ch._ty}px) rotate(${(-dx / 160) * f * 10}deg)` : '';
        });
      });
    }, { passive: true });
  })();

  /* ================= Status + live clock ================= */
  $$('[data-bind="status"]').forEach((el) => { el.textContent = DATA.profile.status; });
  (function clock() {
    const el = $('#liveClock');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: DATA.profile.timezone });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  })();

  /* ================= Role text scramble ================= */
  (function roles() {
    const el = $('#roleText');
    if (!el) return;
    const list = DATA.profile.roles;
    const glyphs = '!<>-_\\/[]{}=+*^?#01';
    let index = 0;
    function scrambleTo(text) {
      if (reduceMotion) { el.textContent = text; return Promise.resolve(); }
      const from = el.textContent;
      const len = Math.max(from.length, text.length);
      const queue = Array.from({ length: len }, (_, i) => ({ from: from[i] || '', to: text[i] || '', start: Math.floor(Math.random() * 20), end: Math.floor(Math.random() * 20) + 20 }));
      let frame = 0;
      return new Promise((resolve) => {
        (function update() {
          let out = '', done = 0;
          queue.forEach((q) => {
            if (frame >= q.end) { done++; out += esc(q.to); }
            else if (frame >= q.start) out += `<span style="color:var(--accent)">${esc(glyphs[Math.floor(Math.random() * glyphs.length)])}</span>`;
            else out += esc(q.from);
          });
          el.innerHTML = out;
          if (done === queue.length) return resolve();
          frame++; requestAnimationFrame(update);
        })();
      });
    }
    el.textContent = list[0];
    setInterval(() => { index = (index + 1) % list.length; scrambleTo(list[index]); }, 3200);
  })();

  /* ================= Stats counters ================= */
  (function stats() {
    const dl = $('#heroStats');
    if (!dl) return;
    dl.innerHTML = DATA.stats.map((s) => `<div><dt data-count="${s.value}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</dt><dd>${esc(s.label)}</dd></div>`).join('');
    const run = () => $$('[data-count]', dl).forEach((dt) => {
      const target = +dt.dataset.count, suffix = dt.dataset.suffix;
      if (reduceMotion) { dt.textContent = target + suffix; return; }
      const start = performance.now(), dur = 1600;
      (function step(now) {
        const t = Math.min(1, (now - start) / dur);
        dt.textContent = Math.round(target * (1 - Math.pow(1 - t, 4))) + suffix;
        if (t < 1) requestAnimationFrame(step);
      })(start);
    });
    new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { setTimeout(run, 400); obs.disconnect(); } }).observe(dl);
  })();

  /* ================= Portrait: 3D tilt, glare, parallax chips ================= */
  (function portrait() {
    const p = $('#portrait');
    if (!p || !finePointer || reduceMotion) return;
    const hero = $('#home');
    let raf = null, ex = 0, ey = 0;
    hero.addEventListener('pointermove', (e) => {
      ex = e.clientX; ey = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const r = p.getBoundingClientRect();
        const px = (ex - (r.left + r.width / 2)) / innerWidth;
        const py = (ey - (r.top + r.height / 2)) / innerHeight;
        p.style.transform = `rotateY(${px * 18}deg) rotateX(${-py * 18}deg)`;
        p.style.setProperty('--px', `${px * 40}px`);
        p.style.setProperty('--py', `${py * 40}px`);
        p.style.setProperty('--gx', `${((ex - r.left) / r.width) * 100}%`);
        p.style.setProperty('--gy', `${((ey - r.top) / r.height) * 100}%`);
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { p.style.transform = ''; p.style.setProperty('--px', '0px'); p.style.setProperty('--py', '0px'); });
  })();

  /* ================= Pause animations in sections that are off screen ================= */
  (function pauseOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)), { rootMargin: '200px 0px' });
    $$('main > section, .org-ribbon').forEach((s) => io.observe(s));
  })();

  /* ================= Marquee: speeds up with scroll velocity ================= */
  (function marquee() {
    const track = $('#marqueeTrack');
    if (!track) return;
    track.innerHTML = track.innerHTML.repeat(4);
    if (reduceMotion) return;
    let x = 0, last = scrollY, boost = 0, dir = 1, half = 0, on = false, raf = null;
    const measure = () => { half = track.scrollWidth / 2; };
    measure();
    addEventListener('resize', measure, { passive: true });
    if (document.fonts) document.fonts.ready.then(measure);
    function loop() {
      if (!on) { raf = null; return; }
      const dy = scrollY - last; last = scrollY;
      if (dy) dir = dy > 0 ? 1 : -1;
      boost = boost * 0.92 + Math.min(Math.abs(dy), 60) * 0.08;
      x -= (0.6 + boost * 0.6) * dir;
      if (half) { if (x <= -half) x += half; if (x > 0) x -= half; }
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) { last = scrollY; raf = requestAnimationFrame(loop); }
    }).observe(track);
  })();

  /* ================= Experience ================= */
  (function experience() {
    const list = $('#experienceList');
    if (!list) return;
    list.innerHTML = DATA.experience.map((x) => `
      <li class="xp-item reveal">
        <span class="xp-node" aria-hidden="true"></span>
        <article class="xp-card">
          <div>
            ${x.logo ? `<img class="xp-logo${x.logoTile ? ' xp-logo--tile' : ''}" src="${esc(x.logo)}" alt="${esc(x.org)} logo" loading="lazy">` : ''}
            <p class="xp-period">${esc(x.period)}</p>
            <span class="xp-type">${esc(x.type)}</span>
          </div>
          <div>
            <h3 class="xp-role">${esc(x.role)}</h3>
            <p class="xp-org">${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener" class="link-underline">${esc(x.org)} ↗</a>` : esc(x.org)}</p>
            <p class="xp-summary">${esc(x.summary)}</p>
            ${x.points.length ? `<ul class="xp-points">${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
            <ul class="tag-list">${x.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          </div>
        </article>
      </li>`).join('');
    const update = () => {
      const r = list.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
      list.style.setProperty('--xp-progress', p.toFixed(3));
    };
    addEventListener('scroll', update, { passive: true }); update();
    $$('.xp-card', list).forEach(spotlight);
  })();

  /* ================= Project art (shared by cards + modal) ================= */
  function artMarkup(type, p = {}) {
    switch (type) {
      case 'player':
        return `<div class="art art-player"><div class="vinyl"></div><div class="eq">${Array.from({ length: 14 }, (_, i) => `<i style="animation-delay:${(-i * 0.13).toFixed(2)}s;animation-duration:${(0.5 + (i % 4) * 0.15).toFixed(2)}s"></i>`).join('')}</div></div>`;
      case 'map':
        return `<div class="art art-map"><div class="radar"></div><span class="you"></span>${[[28, 30], [70, 26], [62, 70], [24, 68], [82, 52]].map(([l, t], i) => `<span class="pin" style="left:${l}%;top:${t}%;animation-delay:${i * 0.45}s"></span>`).join('')}</div>`;
      case 'pulse':
        return `<div class="art art-pulse"><span class="heart">♥</span><svg viewBox="0 0 300 100" preserveAspectRatio="none"><path d="M0 60 H70 L82 60 L92 30 L104 88 L116 12 L128 74 L136 60 H190 L200 60 L208 44 L218 72 L226 60 H300"/></svg></div>`;
      case 'library':
        return `<div class="art art-library">${'<div class="doc"><i></i><i></i><i></i><i></i></div>'.repeat(3)}</div>`;
      case 'forge':
        return `<div class="art art-forge"><div class="ring"></div><div class="ring r2"></div>${p.logo ? `<img class="core-logo" src="${esc(p.logo)}" alt="">` : '<div class="core">SF</div>'}${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<span class="spark" style="--sx:${Math.round(Math.cos(a) * 140)}px;--sy:${Math.round(Math.sin(a) * 110 - 40)}px;animation-delay:${(i * 0.15).toFixed(2)}s"></span>`; }).join('')}<p class="forge-words">Engineering ideas into reality</p></div>`;
      default:
        return '<div class="art"></div>';
    }
  }

  /* ================= Projects ================= */
  const projectModal = $('#projectModal') ? createModal($('#projectModal')) : null;
  function openProject(p) {
    if (!projectModal) return;
    const modal = $('#projectModal');
    modal.querySelector('.project-detail').style.setProperty('--c', p.accent);
    $('#projectModalArt').innerHTML = artMarkup(p.art, p);
    $('#projectModalArt').style.setProperty('--c', p.accent);
    $('#projectModalMeta').textContent = `${p.category} · ${p.year}`;
    $('#projectModalTitle').textContent = p.title;
    $('#projectModalSummary').textContent = p.summary;
    $('#projectModalHighlights').innerHTML = p.highlights.map((h) => `<li>${esc(h)}</li>`).join('');
    $('#projectModalStack').innerHTML = p.stack.map(techTag).join('');
    $('#projectModalLinks').innerHTML = (p.links || []).map((l, i) =>
      `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join('');
    projectModal.open();
    history.replaceState(null, '', `#project-${p.id}`);
  }
  window.Portfolio = Object.assign(window.Portfolio || {}, { openProject });
  if ($('#projectModal')) $$('[data-close]', $('#projectModal')).forEach((b) => b.addEventListener('click', () => history.replaceState(null, '', '#projects')));

  (function projects() {
    const grid = $('#projectGrid');
    const filters = $('#projectFilters');
    if (!grid) return;
    grid.innerHTML = DATA.projects.map((p, i) => `
      <button type="button" class="project-card reveal${p.featured ? ' is-featured' : ''}" data-id="${esc(p.id)}" data-cat="${esc(p.category)}" style="--c:${esc(p.accent)};--delay:${i * 80}ms" data-cursor="View" aria-label="Open project: ${esc(p.title)}">
        <div class="project-art">${artMarkup(p.art, p)}</div>
        <div class="project-body">
          <div class="project-meta"><span class="project-cat">${esc(p.category)}</span>${p.featured ? '<span class="live-badge">Live</span>' : `<span>${esc(p.year)}</span>`}</div>
          <h3 class="project-title">${esc(p.title)}</h3>
          <p class="project-tagline">${esc(p.tagline)}</p>
          <div class="project-foot">
            <ul class="tag-list">${p.stack.slice(0, 4).map(techTag).join('')}</ul>
            <span class="project-open" aria-hidden="true">↗</span>
          </div>
        </div>
      </button>`).join('');

    $$('.project-card', grid).forEach((card) => {
      const project = DATA.projects.find((p) => p.id === card.dataset.id);
      card.addEventListener('click', () => openProject(project));
      spotlight(card);
      tilt(card, 6);
    });

    const cats = ['All', ...new Set(DATA.projects.map((p) => p.category))];
    filters.innerHTML = cats.map((c, i) => {
      const n = c === 'All' ? DATA.projects.length : DATA.projects.filter((p) => p.category === c).length;
      return `<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-filter="${esc(c)}" role="tab" aria-selected="${i === 0}">${esc(c)}<sup>${n}</sup></button>`;
    }).join('');
    filters.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', filters).forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', String(c === chip)); });
      const f = chip.dataset.filter;
      flip(grid, '.project-card', () => {
        $$('.project-card', grid).forEach((card) => card.classList.toggle('is-hidden', f !== 'All' && card.dataset.cat !== f));
      });
    });

    const deep = /^#project-(.+)$/.exec(location.hash);
    if (deep) { const p = DATA.projects.find((x) => x.id === deep[1]); if (p) setTimeout(() => openProject(p), 600); }
  })();

  /* FLIP animation for filtering grids */
  function flip(container, selector, mutate) {
    const items = $$(selector, container);
    const before = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    const wasHidden = new Map(items.map((el) => [el, el.classList.contains('is-hidden')]));
    mutate();
    if (reduceMotion) return;
    items.forEach((el) => {
      if (el.classList.contains('is-hidden')) return;
      if (wasHidden.get(el)) {
        el.classList.add('is-entering');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('is-entering')));
        return;
      }
      const a = before.get(el), b = el.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }

  /* ================= Skills ================= */
  (function skills() {
    const grid = $('#skillGrid');
    if (!grid) return;
    grid.innerHTML = DATA.skills.map((s, i) => `
      <article class="skill-card reveal" style="--delay:${i * 70}ms">
        <h3>${esc(s.group)} <span>${pad(s.items.length)}</span></h3>
        <ul class="tag-list">${s.items.map(techTag).join('')}</ul>
      </article>`).join('');
    $$('.skill-card', grid).forEach(spotlight);
  })();

  /* ================= Services ================= */
  (function services() {
    const grid = $('#serviceGrid');
    if (!grid) return;
    grid.innerHTML = DATA.services.map((s, i) => `
      <a class="service reveal" style="--delay:${(i % 4) * 70}ms" href="${mailto(`Inquiry about ${s.title}`)}">
        <span class="service-index">${pad(i + 1)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        <span class="service-arrow" aria-hidden="true">→</span>
      </a>`).join('');
  })();

  /* ================= Education ================= */
  (function education() {
    const list = $('#educationList');
    const platforms = $('#platformList');
    if (list) list.innerHTML = DATA.education.map((e) => `
      <li class="edu-item reveal">
        <img class="logo-tile" src="${esc(e.logo)}" alt="" loading="lazy">
        <div>
          <p class="edu-period">${esc(e.period)}</p>
          <h3>${esc(e.title)}</h3>
          <p class="edu-place">${esc(e.place)}</p>
          <p class="edu-text">${esc(e.text)}</p>
        </div>
      </li>`).join('');
    if (platforms) platforms.innerHTML = DATA.learningPlatforms.map((p) => `
      <div class="platform reveal">
        <img class="logo-tile" src="${esc(p.logo)}" alt="${esc(p.name)} logo" loading="lazy">
        <div><h4>${esc(p.name)}</h4><p>${esc(p.text)}</p></div>
      </div>`).join('');
  })();

  /* ================= Certifications ================= */
  (function certifications() {
    const grid = $('#certGrid');
    const filters = $('#certFilters');
    const more = $('#certMore');
    if (!grid) return;
    const certs = DATA.certifications;
    $('#certCount').textContent = certs.length;
    let filter = 'All', expanded = false;
    const limit = () => (innerWidth <= 680 ? 4 : innerWidth <= 1100 ? 6 : 8);

    const initials = (s) => s.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const mark = (c) => c.logo
      ? `<span class="cert-logo${c.logoFill ? ' is-fill' : ''}"><img src="${esc(c.logo)}" alt="" loading="lazy"></span>`
      : `<span class="cert-logo is-mono${(c.mono || '').length > 2 ? ' is-long' : ''}" aria-hidden="true">${esc(c.mono || initials(c.issuer))}</span>`;
    const ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const links = (c, i) => [
      c.pdf
        ? `<a class="cert-link" href="${esc(c.pdf)}" target="_blank" rel="noopener">View PDF</a>`
        : `<button type="button" class="cert-link" data-view="${i}">View</button>`,
      c.verify ? `<a class="cert-link" href="${esc(c.verify)}" target="_blank" rel="noopener">Verify ${ARROW}</a>` : ''
    ].join('');

    grid.innerHTML = certs.map((c, i) => `
      <article class="cert-card" data-index="${i}" data-cat="${esc(c.category)}">
        <button type="button" class="cert-open" data-view="${i}" data-cursor="Zoom" aria-label="View certificate: ${esc(c.title)}">
          <span class="cert-thumb"><img src="${esc(c.img)}" alt="" loading="lazy"></span>
          <span class="cert-info">
            <span class="cert-badge">${esc(c.category)}</span>
            <span class="cert-head">${mark(c)}<span><strong>${esc(c.title)}</strong><span class="cert-issuer">${esc(c.issuer)}</span></span></span>
          </span>
        </button>
        <div class="cert-links">${links(c, i)}</div>
      </article>`).join('');
    const cards = $$('.cert-card', grid);

    function apply(animate) {
      const matching = cards.filter((c) => filter === 'All' || c.dataset.cat === filter);
      const visible = new Set(expanded ? matching : matching.slice(0, limit()));
      const mutate = () => cards.forEach((c) => c.classList.toggle('is-hidden', !visible.has(c)));
      if (animate) flip(grid, '.cert-card', mutate); else mutate();
      more.hidden = matching.length <= limit();
      more.textContent = expanded ? 'Show fewer' : `Show all ${matching.length} certificates`;
    }

    const cats = ['All', ...new Set(certs.map((c) => c.category))];
    filters.innerHTML = cats.map((c, i) => `<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-filter="${esc(c)}" role="tab" aria-selected="${i === 0}">${esc(c)}</button>`).join('');
    filters.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', filters).forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', String(c === chip)); });
      filter = chip.dataset.filter; expanded = false; apply(true);
    });
    more.addEventListener('click', () => {
      expanded = !expanded; apply(true);
      if (!expanded) grid.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
    addEventListener('resize', () => apply(false));
    apply(false);

    /* Reveal each card once when it scrolls in */
    if ('IntersectionObserver' in window && !reduceMotion) {
      cards.forEach((c) => c.classList.add('is-entering'));
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const delay = (+en.target.dataset.index % 4) * 70;
        setTimeout(() => en.target.classList.remove('is-entering'), delay);
        io.unobserve(en.target);
      }), { threshold: 0.1 });
      cards.forEach((c) => io.observe(c));
    }

    /* Lightbox with prev / next / arrow keys */
    const modalEl = $('#certModal');
    const modal = createModal(modalEl);
    let current = 0;
    const visibleIdx = () => cards.filter((c) => !c.classList.contains('is-hidden')).map((c) => +c.dataset.index);
    function show(i) {
      current = i;
      const c = certs[i];
      $('#certModalImg').src = c.img;
      $('#certModalImg').alt = `${c.title} certificate`;
      $('#certModalTitle').textContent = c.title;
      $('#certModalIssuer').textContent = c.issuer;
      const L = $('#certModalLinks');
      L.innerHTML = [
        c.pdf ? `<a class="cert-link" href="${esc(c.pdf)}" target="_blank" rel="noopener">View PDF</a>` : '',
        c.verify ? `<a class="cert-link" href="${esc(c.verify)}" target="_blank" rel="noopener">Verify ${ARROW}</a>` : ''
      ].join('');
      L.hidden = !L.innerHTML;
    }
    function step(dir) {
      const idx = visibleIdx();
      const pos = idx.indexOf(current);
      show(idx[(pos + dir + idx.length) % idx.length]);
    }
    grid.addEventListener('click', (e) => {
      const v = e.target.closest('[data-view]');
      if (v) { show(+v.dataset.view); modal.open(); }
    });
    $$('.lightbox-nav', modalEl).forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));
    addEventListener('keydown', (e) => {
      if (!modal.isOpen) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  })();

  /* ================= Workspace document count ================= */
  (function workspaceCount() {
    const el = $('#docCount');
    if (!el || !window.Library) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      window.Library.load().then(({ docs }) => {
        if (docs.length) el.textContent = `${docs.length} document${docs.length === 1 ? '' : 's'} available →`;
      });
    }, { rootMargin: '300px' });
    io.observe(el);
  })();

  /* ================= Contact ================= */
  (function contact() {
    const btn = $('#copyEmail');
    const fb = $('#copyFeedback');
    if (btn) btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(DATA.profile.email); fb.textContent = 'Email copied to clipboard ✓'; }
      catch (_) { fb.textContent = DATA.profile.email; }
      setTimeout(() => { fb.textContent = ''; }, 3500);
    });
    const socials = $('#socialList');
    if (socials) {
      socials.innerHTML = DATA.profile.socials.map((s) => `<li><a class="link-underline" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></li>`).join('');
    }
  })();

  /* ================= Logo ribbon (worked / studied / learned) ================= */
  (function orgRibbon() {
    const track = $('#orgTrack');
    if (!track || !DATA.orgs || !DATA.orgs.length) { const s = track && track.closest('.org-ribbon'); if (s) s.remove(); return; }
    const item = (o, hidden) => `
      <li class="org-item"${hidden ? ' aria-hidden="true"' : ''} title="${esc(o.name)} · ${esc(o.role)}">
        <img class="org-logo is-${o.tone === 'color' ? 'color' : 'mono'}" src="${esc(o.logo)}" alt="${hidden ? '' : esc(`${o.name} (${o.role})`)}"
             style="--s:${Number(o.size) || 1}" fetchpriority="low" decoding="async">
      </li>`;
    // Two copies make the loop seamless; the copy is hidden from assistive tech
    track.innerHTML = DATA.orgs.map((o) => item(o, false)).join('') + DATA.orgs.map((o) => item(o, true)).join('');
    if (reduceMotion) track.classList.add('is-static');
  })();

  /* ================= Command palette (Ctrl / Cmd + K) ================= */
  (function palette() {
    const el = $('#palette');
    if (!el) return;
    const input = $('#paletteInput');
    const list = $('#paletteList');
    const modal = createModal(el);
    const go = (hash) => () => { const t = $(hash); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
    const commands = [
      ...['home', 'about', 'experience', 'projects', 'skills', 'services', 'education', 'certifications', 'contact']
        .map((id) => ({ label: id.charAt(0).toUpperCase() + id.slice(1), hint: 'Section', run: go(`#${id}`) })),
      ...DATA.projects.map((p) => ({ label: p.title, hint: 'Project', run: () => openProject(p) })),
      { label: 'Open Workspace', hint: 'Page', run: () => { location.href = 'research.html'; } },
      { label: 'Visit SAMUFORGE', hint: 'Link', run: () => window.open('https://samuforge.com', '_blank', 'noopener') },
      { label: 'Toggle light / dark theme', hint: 'Action', run: () => toggleTheme() },
      { label: 'Copy email address', hint: 'Action', run: () => navigator.clipboard && navigator.clipboard.writeText(DATA.profile.email) },
      { label: 'Send an email', hint: 'Action', run: () => { location.href = `mailto:${DATA.profile.email}`; } },
      { label: 'GitHub profile', hint: 'Link', run: () => window.open('https://github.com/MuhammadAfridi1', '_blank', 'noopener') }
    ];
    let results = commands, active = 0;
    function render() {
      const q = input.value.trim().toLowerCase();
      results = commands.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
      active = Math.min(active, Math.max(0, results.length - 1));
      list.innerHTML = results.length
        ? results.map((c, i) => `<li role="option" data-i="${i}" class="${i === active ? 'is-active' : ''}" aria-selected="${i === active}"><span>${esc(c.label)}</span><small>${esc(c.hint)}</small></li>`).join('')
        : '<li class="palette-empty">No matches</li>';
      const a = list.querySelector('.is-active'); if (a) a.scrollIntoView({ block: 'nearest' });
    }
    function run(i) { const c = results[i]; if (!c) return; modal.close(); setTimeout(c.run, 300); }
    function open() { input.value = ''; active = 0; render(); modal.open(); input.focus(); }
    addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.isOpen ? modal.close() : open(); return; }
      if (!modal.isOpen) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(1, results.length); render(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + results.length) % Math.max(1, results.length); render(); }
      if (e.key === 'Enter') { e.preventDefault(); run(active); }
    });
    input.addEventListener('input', () => { active = 0; render(); });
    list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) run(+li.dataset.i); });
    list.addEventListener('pointermove', (e) => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== active) { active = +li.dataset.i; render(); } });
    const btn = $('#paletteOpen'); if (btn) btn.addEventListener('click', open);
  })();

  /* ================= Active nav link ================= */
  (function activeNav() {
    const links = $$('.nav-links a[data-nav]');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => io.observe(s));
  })();

  /* Newly rendered content: reveal + magnetic */
  observeReveal();
  $$('[data-magnetic]').forEach(magnetize);
})();
