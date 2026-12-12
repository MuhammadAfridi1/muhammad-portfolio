/* =====================================================================
   music.js — opt-in soundtrack player (header)
   • Nothing loads or plays until a visitor presses play.
   • Audio is self-hosted in /audio (see data/music.js).
   • The waveform reacts to the music (Web Audio analyser) and only
     animates while music is playing and the panel is open.
   ===================================================================== */
(function () {
  'use strict';

  const M = window.MUSIC;
  const actions = document.querySelector('.nav-actions');
  if (!M || !M.tracks || !M.tracks.length || !actions) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (t) => (!isFinite(t) || t < 0) ? '0:00' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const BARS = 28;

  const ICON = {
    headphones: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4.5" height="7" rx="1.6"/><rect x="16.5" y="13.5" width="4.5" height="7" rx="1.6"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 6.5v11a.8.8 0 0 1-1.25.66L8.5 13.1a1.3 1.3 0 0 1 0-2.2l7.25-5.06A.8.8 0 0 1 17 6.5z" fill="currentColor" stroke="none"/><rect x="6" y="6" width="2" height="12" rx="1" fill="currentColor" stroke="none"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6.5v11a.8.8 0 0 0 1.25.66l7.25-5.06a1.3 1.3 0 0 0 0-2.2L8.25 5.84A.8.8 0 0 0 7 6.5z" fill="currentColor" stroke="none"/><rect x="16" y="6" width="2" height="12" rx="1" fill="currentColor" stroke="none"/></svg>',
    volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------- Header button ---------- */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-toggle';
  btn.setAttribute('aria-label', 'Soundtrack: open music player');
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `<span class="music-toggle-icon">${ICON.headphones}</span><span class="music-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  actions.insertBefore(btn, actions.querySelector('.appearance-toggle') || actions.firstChild);

  /* ---------- Panel ---------- */
  const panel = document.createElement('section');
  panel.className = 'music-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Soundtrack player');
  panel.hidden = true;
  panel.innerHTML = `
    <header class="mp-head">
      <div><strong>Soundtrack</strong><span>Optional background music. Nothing plays until you choose.</span></div>
      <button type="button" class="mp-icon-btn mp-close" aria-label="Close player">${ICON.close}</button>
    </header>
    <div class="mp-now">
      <div class="mp-art">${ICON.headphones}</div>
      <div class="mp-meta">
        <strong class="mp-title"></strong>
        <span class="mp-sub"></span>
      </div>
      <div class="mp-wave" aria-hidden="true">${'<i></i>'.repeat(BARS)}</div>
      <button type="button" class="mp-play" aria-label="Play">${ICON.play}</button>
      <p class="mp-note"></p>
      <div class="mp-progress">
        <span class="mp-time mp-cur">0:00</span>
        <input type="range" class="mp-seek" min="0" max="1000" value="0" step="1" aria-label="Seek">
        <span class="mp-time mp-dur">0:00</span>
      </div>
      <div class="mp-controls">
        <button type="button" class="mp-icon-btn mp-prev" aria-label="Previous track">${ICON.prev}</button>
        <button type="button" class="mp-icon-btn mp-next" aria-label="Next track">${ICON.next}</button>
        <span class="mp-spacer"></span>
        <button type="button" class="mp-icon-btn mp-mute" aria-label="Mute">${ICON.volume}</button>
        <input type="range" class="mp-volume" min="0" max="100" step="1" aria-label="Volume">
      </div>
      <p class="mp-status" role="status" aria-live="polite"></p>
    </div>
    <ol class="mp-list">
      ${M.tracks.map((t, i) => `
        <li>
          <button type="button" class="mp-track" data-i="${i}">
            <span class="mp-track-num" aria-hidden="true"><span class="mp-n">${String(i + 1).padStart(2, '0')}</span><span class="mp-mini-eq"><i></i><i></i><i></i></span></span>
            <span class="mp-track-text"><strong>${esc(t.title)} <span class="mp-dash">|</span> ${esc(t.artist)}</strong><span>${esc(t.mood)}</span></span>
            <span class="mp-track-play" aria-hidden="true">${ICON.play}</span>
          </button>
        </li>`).join('')}
    </ol>
    <p class="mp-credit"><a href="${esc(M.credit.url)}" target="_blank" rel="noopener">${esc(M.credit.text)}</a></p>`;
  document.body.appendChild(panel);

  const $ = (s) => panel.querySelector(s);
  const ui = {
    title: $('.mp-title'), sub: $('.mp-sub'), note: $('.mp-note'), play: $('.mp-play'),
    wave: [...panel.querySelectorAll('.mp-wave i')], seek: $('.mp-seek'), cur: $('.mp-cur'), dur: $('.mp-dur'),
    vol: $('.mp-volume'), mute: $('.mp-mute'), status: $('.mp-status'), tracks: [...panel.querySelectorAll('.mp-track')]
  };

  /* ---------- State ---------- */
  let audio = null;          // created on first play
  let ctx = null, analyser = null, freq = null;
  let index = 0;
  let raf = 0;
  let seeking = false;
  let volume = Math.min(1, Math.max(0, Number(store.get('music-volume') ?? 0.7)));
  if (!isFinite(volume)) volume = 0.7;
  let muted = false;

  function showTrack(i) {
    const t = M.tracks[i];
    ui.title.textContent = t.title;
    ui.sub.textContent = `${t.artist} · Ambient`;
    ui.note.textContent = t.note || t.mood;
    ui.tracks.forEach((b, j) => {
      b.classList.toggle('is-current', j === i);
      b.setAttribute('aria-current', j === i ? 'true' : 'false');
    });
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.volume = volume;
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    audio.addEventListener('ended', () => go(1, true));
    audio.addEventListener('loadedmetadata', () => { ui.dur.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', progress);
    audio.addEventListener('waiting', () => setStatus('Loading…'));
    audio.addEventListener('playing', () => setStatus(''));
    audio.addEventListener('error', () => {
      setStatus('This track could not be loaded.');
      audio.pause(); // a failed source can leave `paused` false
      sync();
    });
    return audio;
  }

  // Web Audio analyser for a waveform that follows the music
  function ensureAnalyser() {
    if (ctx || reduceMotion) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      const src = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      freq = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) { ctx = null; analyser = null; }
  }

  function setStatus(msg) { ui.status.textContent = msg; }

  function load(i) {
    index = (i + M.tracks.length) % M.tracks.length;
    ensureAudio();
    audio.src = M.tracks[index].src;
    ui.seek.value = 0; ui.cur.textContent = '0:00'; ui.dur.textContent = '0:00';
    showTrack(index);
    mediaSession();
  }

  async function play(i) {
    if (typeof i === 'number' && (i !== index || !audio || !audio.src)) load(i);
    else if (!audio || !audio.src) load(index);
    ensureAnalyser();
    if (ctx && ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { /* ignore */ } }
    try {
      await audio.play();
    } catch (e) {
      if (e.name === 'AbortError') return;  // a newer play/pause replaced this one
      if (e.name === 'NotAllowedError') setStatus('Your browser blocked playback. Press play again.');
      else setStatus('This track could not be loaded.');
      audio.pause();
      sync();
    }
  }
  function pause() { if (audio) audio.pause(); }
  function toggle() { (audio && !audio.paused) ? pause() : play(); }
  function go(step, autoplay) {
    const wasPlaying = autoplay || (audio && !audio.paused);
    load(index + step);
    if (wasPlaying) play();
  }

  /* ---------- UI sync ---------- */
  const playing = () => !!audio && !audio.paused && !audio.ended && !audio.error;
  function sync() {
    const on = playing();
    ui.play.innerHTML = on ? ICON.pause : ICON.play;
    ui.play.setAttribute('aria-label', on ? 'Pause' : 'Play');
    panel.classList.toggle('is-playing', on);
    btn.classList.toggle('is-playing', on);
    btn.setAttribute('aria-label', on ? `Soundtrack: playing ${M.tracks[index].title}` : 'Soundtrack: open music player');
    ui.tracks.forEach((b, j) => {
      const here = j === index && on;
      b.classList.toggle('is-playing', here);
      b.querySelector('.mp-track-play').innerHTML = here ? ICON.pause : ICON.play;
      b.setAttribute('aria-label', `${here ? 'Pause' : 'Play'} ${M.tracks[j].title} by ${M.tracks[j].artist}`);
    });
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
    loop();
  }

  function progress() {
    if (!audio || seeking) return;
    const d = audio.duration;
    ui.cur.textContent = fmt(audio.currentTime);
    if (isFinite(d) && d > 0) ui.seek.value = Math.round((audio.currentTime / d) * 1000);
    ui.seek.style.setProperty('--p', `${(ui.seek.value / 10).toFixed(1)}%`);
  }

  // Waveform: real frequency data when available, gentle idle motion otherwise
  function loop() {
    cancelAnimationFrame(raf);
    const active = playing() && !panel.hidden;
    if (!active) { ui.wave.forEach((b) => { b.style.transform = ''; }); return; }
    if (reduceMotion) return;
    let t0 = performance.now();
    const frame = (now) => {
      if (analyser) {
        analyser.getByteFrequencyData(freq);
        const usable = Math.floor(freq.length * 0.7);
        for (let k = 0; k < BARS; k++) {
          // mirror around the centre for a symmetric waveform
          const mid = (BARS - 1) / 2;
          const dist = Math.abs(k - mid) / mid;
          const v = freq[Math.min(usable - 1, Math.floor(dist * usable))] / 255;
          ui.wave[k].style.transform = `scaleY(${(0.14 + v * 0.86).toFixed(3)})`;
        }
      } else {
        const t = (now - t0) / 1000;
        for (let k = 0; k < BARS; k++) {
          const v = 0.35 + 0.3 * Math.sin(t * 3 + k * 0.6) * Math.sin(t * 1.3 + k * 0.25);
          ui.wave[k].style.transform = `scaleY(${Math.max(0.12, v).toFixed(3)})`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else loop(); });

  /* ---------- Volume ---------- */
  function setVolume(v) {
    volume = Math.min(1, Math.max(0, v));
    if (audio) { audio.volume = volume; audio.muted = muted; }
    ui.vol.value = Math.round(volume * 100);
    ui.vol.style.setProperty('--p', `${Math.round((muted ? 0 : volume) * 100)}%`);
    ui.mute.innerHTML = (muted || volume === 0) ? ICON.mute : ICON.volume;
    ui.mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    store.set('music-volume', String(volume));
  }
  setVolume(volume);

  /* ---------- Media Session (lock screen / headset controls) ---------- */
  function mediaSession() {
    if (!('mediaSession' in navigator)) return;
    const t = M.tracks[index];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: 'Portfolio soundtrack', artwork: [{ src: 'images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }] });
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', pause);
      navigator.mediaSession.setActionHandler('previoustrack', () => go(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => go(1));
    } catch (e) { /* unsupported action */ }
  }

  /* ---------- Open / close ---------- */
  function open() {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    loop();
  }
  function close(focusBack) {
    if (panel.hidden) return;
    panel.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!panel.classList.contains('is-open')) { panel.hidden = true; loop(); } }, 220);
    if (focusBack) btn.focus();
  }

  btn.addEventListener('click', () => (panel.hidden ? open() : close(false)));
  $('.mp-close').addEventListener('click', () => close(true));
  ui.play.addEventListener('click', toggle);
  $('.mp-prev').addEventListener('click', () => go(-1));
  $('.mp-next').addEventListener('click', () => go(1));
  ui.tracks.forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    if (i === index && playing()) pause(); else play(i);
  }));
  ui.seek.addEventListener('input', () => {
    seeking = true;
    ui.seek.style.setProperty('--p', `${(ui.seek.value / 10).toFixed(1)}%`);
    if (audio && isFinite(audio.duration)) ui.cur.textContent = fmt((ui.seek.value / 1000) * audio.duration);
  });
  ui.seek.addEventListener('change', () => {
    if (audio && isFinite(audio.duration)) audio.currentTime = (ui.seek.value / 1000) * audio.duration;
    seeking = false;
  });
  ui.vol.addEventListener('input', () => { muted = false; setVolume(ui.vol.value / 100); });
  ui.mute.addEventListener('click', () => { muted = !muted; setVolume(volume); });

  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) close(true);
  });

  showTrack(0);
})();
