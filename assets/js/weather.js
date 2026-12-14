/* =========================================================
   Weather effects: rain, sunny, winter (snow), autumn (leaves).
   Drawn on one full-screen canvas that ignores the pointer, so the
   page underneath stays fully usable. The choice is saved.
   ========================================================= */
(() => {
  "use strict";

  const canvas = document.getElementById("weatherFx");
  const btn = document.getElementById("weatherBtn");
  const menu = document.getElementById("weatherMenu");
  const soundBtn = document.getElementById("soundBtn");
  if (!canvas || !btn || !menu || !soundBtn) return;

  // Animated effects are skipped entirely for people who ask for less motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.getElementById("weatherWrap").hidden = true;
    if (soundBtn) soundBtn.hidden = true;
    return;
  }

  const ctx = canvas.getContext("2d");
  const KEY = "ma_weather";
  const MODES = ["off", "rain", "sun", "snow", "leaves"];

  const svg = (body) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const ICONS = {
    off: svg('<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 10.5 3.75 3.75 0 0 0 7 18z"/><path d="M4 4l16 16"/>'),
    rain: svg('<path d="M7 14h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 6.5 3.75 3.75 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
    snow: svg('<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>'),
    leaves: svg('<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l8-8"/>'),
  };

  // Fill the icons into the button and the menu items.
  menu.querySelectorAll("button[data-weather]").forEach((b) => {
    b.insertAdjacentHTML("afterbegin", `<span class="wx-ico">${ICONS[b.dataset.weather]}</span>`);
  });

  let mode = "off", W = 0, H = 0, dpr = 1, raf = 0, last = 0, time = 0;
  let parts = [], splashes = [], glass = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const scale = () => Math.min(1.6, Math.max(0.35, (W * H) / (1440 * 900)));

  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  /* ---------- sound ----------
     All sounds are generated here with the Web Audio API, so there are
     no audio files to download or license. Browsers only allow sound
     after the visitor interacts with the page, so it starts on the
     first click, tap or key press. */
  const audio = (() => {
    const SOUND_KEY = "ma_sound";
    let on = true, unlocked = false, ac = null, master = null, rainBus = null, dropBuf = null;
    try { const v = JSON.parse(localStorage.getItem(SOUND_KEY)); if (v === false) on = false; } catch {}

    const noiseBuffer = (seconds, brown) => {
      const len = Math.floor(ac.sampleRate * seconds), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
      }
      return buf;
    };

    const init = () => {
      if (ac) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      // Steady rain: looped noise, shaped into a soft hiss with a low "roar" underneath.
      rainBus = ac.createGain(); rainBus.gain.value = 0; rainBus.connect(master);
      const loop = ac.createBufferSource(); loop.buffer = noiseBuffer(3, false); loop.loop = true;
      const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
      const hiss = ac.createGain(); hiss.gain.value = 0.22;
      loop.connect(hp).connect(lp).connect(hiss).connect(rainBus);
      const roarSrc = ac.createBufferSource(); roarSrc.buffer = noiseBuffer(4, true); roarSrc.loop = true;
      const roarLp = ac.createBiquadFilter(); roarLp.type = "lowpass"; roarLp.frequency.value = 450;
      const roar = ac.createGain(); roar.gain.value = 0.5;
      roarSrc.connect(roarLp).connect(roar).connect(rainBus);
      loop.start(); roarSrc.start();
      // A tiny decaying click, reused for individual drops.
      const n = Math.floor(ac.sampleRate * 0.04);
      dropBuf = ac.createBuffer(1, n, ac.sampleRate);
      const d = dropBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
      return true;
    };

    const active = () => ac && unlocked && on && mode === "rain" && !document.hidden;

    const update = () => {
      const want = on && unlocked && mode === "rain" && !document.hidden;
      if (!ac && !(want && init())) return;
      const t = ac.currentTime;
      if (want) ac.resume();
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(want ? 0.9 : 0, t, want ? 0.6 : 0.25);
      rainBus.gain.setTargetAtTime(mode === "rain" ? 1 : 0, t, 0.4);
      if (!want) setTimeout(() => { if (ac && !active()) ac.suspend(); }, 1500);
    };

    // Individual drops hitting nearby surfaces, a few dozen a second.
    const drops = (dt) => {
      if (!active()) return;
      let n = 34 * dt;
      while (n > 0) {
        if (Math.random() < n) {
          const src = ac.createBufferSource(); src.buffer = dropBuf;
          src.playbackRate.value = rand(0.6, 1.6);
          const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = rand(1400, 5200); bp.Q.value = rand(2, 7);
          const g = ac.createGain(); g.gain.value = rand(0.05, 0.22);
          src.connect(bp).connect(g).connect(rainBus);
          src.start(ac.currentTime + rand(0, dt));
        }
        n -= 1;
      }
    };

    // Thunder: an optional sharp crack, then a long, uneven low rumble.
    const thunder = (delay, power) => {
      if (!active()) return;
      power = Math.max(0.35, Math.min(1.2, power));
      const t0 = ac.currentTime + delay, dur = rand(4.5, 7);
      const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      const f1 = rand(0.8, 2.2), f2 = rand(2.5, 5), p1 = rand(0, 6), p2 = rand(0, 6);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const tt = i / ac.sampleRate;
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        const swell = 0.55 + 0.3 * Math.sin(tt * f1 * 6.28 + p1) + 0.15 * Math.sin(tt * f2 * 6.28 + p2);
        d[i] = last * 3.5 * (1 - Math.exp(-tt / 0.12)) * Math.exp(-tt / (dur * 0.3)) * swell;
      }
      const rumble = ac.createBufferSource(); rumble.buffer = buf;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(380, t0); lp.frequency.exponentialRampToValueAtTime(110, t0 + dur);
      const g = ac.createGain(); g.gain.value = 1.6 * power;
      rumble.connect(lp).connect(g).connect(master);
      rumble.start(t0);
      if (power > 0.75) {
        const crack = ac.createBufferSource(); crack.buffer = noiseBuffer(0.6, false);
        const cl = ac.createBiquadFilter(); cl.type = "lowpass"; cl.frequency.value = 2400;
        const cg = ac.createGain();
        cg.gain.setValueAtTime(0.0001, t0); cg.gain.exponentialRampToValueAtTime(0.5 * power, t0 + 0.015);
        cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.55);
        crack.connect(cl).connect(cg).connect(master);
        crack.start(t0);
      }
    };

    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      ["pointerdown", "keydown", "touchstart"].forEach((e) => window.removeEventListener(e, unlock, true));
      update();
    };
    ["pointerdown", "keydown", "touchstart"].forEach((e) => window.addEventListener(e, unlock, true));

    // A soft two-note chime when the visitor gives her the umbrella.
    const chime = () => {
      if (!active()) return;
      const t = ac.currentTime;
      [[1318.5, 0], [1760, 0.13], [2093, 0.26]].forEach(([f, d]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9);
        o.connect(g).connect(master); o.start(t + d); o.stop(t + d + 1);
      });
    };
    document.addEventListener("buddy:thanks", chime);

    return {
      update, drops, thunder,
      get on() { return on; },
      set on(v) { on = v; try { localStorage.setItem(SOUND_KEY, JSON.stringify(v)); } catch {} update(); },
    };
  })();

  /* ---------- particle factories ---------- */
  const LEAF_COLORS = ["#d9622b", "#e8902f", "#c2410c", "#f2b33d", "#a8432a", "#c98a1a"];
  const make = {
    rain: (init) => {
      const near = Math.random() < 0.35; // near drops are longer, faster and thicker
      return { x: rand(-W * 0.3, W), y: init ? rand(-H, H) : rand(-120, -20), near, len: near ? rand(26, 40) : rand(12, 22), v: near ? rand(1500, 1900) : rand(1000, 1300) };
    },
    snow: (init) => ({ x: rand(0, W), y: init ? rand(-H, H) : rand(-30, -5), r: rand(1.3, 4.2), v: rand(28, 75), ph: rand(0, 6.28), amp: rand(12, 40), sp: rand(0.6, 1.5) }),
    leaves: (init) => ({ x: rand(-40, W), y: init ? rand(-H, H) : rand(-60, -20), s: rand(8, 15), v: rand(45, 95), ph: rand(0, 6.28), amp: rand(30, 70), sp: rand(0.5, 1.2), rot: rand(0, 6.28), vr: rand(-2.2, 2.2), flip: rand(0, 6.28), c: LEAF_COLORS[(Math.random() * LEAF_COLORS.length) | 0] }),
    sun: () => ({ x: rand(0, W), y: rand(0, H), r: rand(1, 2.6), v: rand(6, 18), ph: rand(0, 6.28), sp: rand(0.4, 1.1) }),
  };
  const COUNT = { rain: 430, snow: 140, leaves: 34, sun: 45 };
  const makeGlassDrop = () => ({ x: rand(0, W), y: rand(0, H * 0.9), r: rand(2.5, 7), v: 0, wait: rand(0.5, 6), life: rand(6, 14) });

  const setup = () => {
    parts = []; splashes = []; glass = [];
    if (mode === "off") return;
    const n = Math.round(COUNT[mode] * scale());
    for (let i = 0; i < n; i++) parts.push(make[mode](true));
    if (mode === "rain") for (let i = 0; i < Math.round(42 * scale()); i++) glass.push(makeGlassDrop());
    storm.next = rand(2.5, 5); storm.age = -1; storm.bolt = null;
  };

  /* ---------- thunderstorm ---------- */
  const storm = { next: 4, age: -1, bolt: null };
  // A jagged bolt from the top of the screen, with a few thinner branches.
  const makeBolt = () => {
    const lines = [];
    const walk = (x, y, endY, width, depth) => {
      const pts = [[x, y]];
      while (y < endY) {
        y += rand(14, 34); x += rand(-26, 26);
        pts.push([x, y]);
        if (depth < 2 && Math.random() < 0.13) walk(x, y, y + rand(60, 180), width * 0.5, depth + 1);
      }
      lines.push({ pts, width });
    };
    walk(rand(W * 0.12, W * 0.88), -10, rand(H * 0.45, H * 0.85), 2.6, 0);
    return lines;
  };
  // Brightness over the strike: flash, flicker, flash, then fade (well under 3 flashes a second).
  const flashLevel = (a) => (a < 0.07 ? 1 : a < 0.15 ? 0.15 : a < 0.24 ? 0.75 : Math.max(0, 0.75 * Math.exp(-(a - 0.24) * 5)));
  const drawStorm = (dt, dark) => {
    storm.next -= dt;
    if (storm.next <= 0 && storm.age < 0) {
      storm.age = 0; storm.bolt = makeBolt();
      const delay = rand(0.15, 1.6); // shorter gap = closer strike = louder crack
      audio.thunder(delay, 1.25 - delay * 0.45);
      storm.next = rand(7, 16);
    }
    if (storm.age < 0) return;
    storm.age += dt;
    const f = flashLevel(storm.age);
    if (storm.age > 1.2) { storm.age = -1; storm.bolt = null; return; }
    ctx.fillStyle = `rgba(232, 238, 255, ${(dark ? 0.2 : 0.32) * f})`;
    ctx.fillRect(0, 0, W, H);
    if (storm.bolt && storm.age < 0.5) {
      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(170, 195, 255, 0.95)"; ctx.shadowBlur = 22;
      storm.bolt.forEach(({ pts, width }) => {
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, f * 1.3)})`;
        ctx.lineWidth = width;
        ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      });
      ctx.restore();
    }
  };

  /* ---------- drawing ---------- */
  const drawRain = (dt) => {
    const dark = isDark();
    const wind = 0.2;
    // Stormy dimming, so the lightning has something to light up.
    ctx.fillStyle = dark ? "rgba(6, 8, 20, 0.28)" : "rgba(40, 52, 85, 0.13)";
    ctx.fillRect(0, 0, W, H);
    drawStorm(dt, dark);
    ctx.lineCap = "round";
    // Two passes (far, then near) so each layer is one stroke call.
    const far = new Path2D(), near = new Path2D();
    parts.forEach((p, i) => {
      p.y += p.v * dt; p.x += p.v * wind * dt;
      const path = p.near ? near : far;
      path.moveTo(p.x, p.y); path.lineTo(p.x - p.len * wind, p.y - p.len);
      if (p.y > H) {
        if (Math.random() < 0.3) splashes.push({ x: p.x, y: H - rand(2, 12), age: 0 });
        parts[i] = make.rain(false);
      }
    });
    ctx.lineWidth = 1;
    ctx.strokeStyle = dark ? "rgba(175, 195, 245, 0.3)" : "rgba(80, 100, 145, 0.26)";
    ctx.stroke(far);
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = dark ? "rgba(200, 215, 255, 0.5)" : "rgba(70, 92, 140, 0.42)";
    ctx.stroke(near);
    // Splashes where drops hit the bottom of the screen.
    ctx.lineWidth = 1;
    splashes = splashes.filter((s) => (s.age += dt) < 0.35);
    splashes.forEach((s) => {
      const k = s.age / 0.35;
      ctx.strokeStyle = dark ? `rgba(185, 205, 255, ${0.5 * (1 - k)})` : `rgba(90, 115, 160, ${0.45 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, 2 + k * 9, 1 + k * 2.5, 0, Math.PI, 0); ctx.stroke();
    });
    // Water drops sitting on the "glass", now and then sliding down.
    glass.forEach((g, i) => {
      g.life -= dt;
      if (g.wait > 0) g.wait -= dt; else { g.v = Math.min(g.v + 260 * dt, 160); g.y += g.v * dt; }
      if (g.life <= 0 || g.y > H + 10) { glass[i] = makeGlassDrop(); return; }
      const a = Math.min(1, g.life);
      const grad = ctx.createRadialGradient(g.x - g.r * 0.35, g.y - g.r * 0.35, g.r * 0.1, g.x, g.y, g.r);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.75 * a})`);
      grad.addColorStop(0.55, dark ? `rgba(160, 185, 230, ${0.22 * a})` : `rgba(140, 170, 210, ${0.25 * a})`);
      grad.addColorStop(1, dark ? `rgba(120, 150, 210, ${0.45 * a})` : `rgba(90, 120, 170, ${0.4 * a})`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * 0.9, g.r, 0, 0, Math.PI * 2); ctx.fill();
    });
  };

  const drawSnow = (dt) => {
    const dark = isDark();
    parts.forEach((p, i) => {
      p.y += p.v * dt;
      const x = p.x + Math.sin(time * p.sp + p.ph) * p.amp;
      ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
      // On the light page, white flakes would vanish, so they get a soft blue-grey tint.
      ctx.fillStyle = dark ? "rgba(255, 255, 255, 0.85)" : "rgba(178, 198, 228, 0.85)";
      ctx.fill();
      if (p.y > H + 10) parts[i] = make.snow(false);
    });
  };

  const drawLeaves = (dt) => {
    parts.forEach((p, i) => {
      p.y += p.v * dt; p.rot += p.vr * dt; p.flip += dt * 2.4;
      const x = p.x + Math.sin(time * p.sp + p.ph) * p.amp;
      const s = p.s;
      ctx.save();
      ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(p.flip)));
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.95, -s * 0.15, 0, s);
      ctx.quadraticCurveTo(-s * 0.95, -s * 0.15, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgba(90, 40, 10, 0.45)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, s * 1.25); ctx.stroke();
      ctx.restore();
      if (p.y > H + 30) parts[i] = make.leaves(false);
    });
  };

  const drawSun = (dt) => {
    const k = isDark() ? 0.55 : 1;
    const cx = W * 0.9, cy = -H * 0.04, R = Math.max(W, H) * 0.75;
    // Warm glow from the top-right corner.
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    glow.addColorStop(0, `rgba(255, 224, 140, ${0.55 * k})`);
    glow.addColorStop(0.25, `rgba(255, 200, 120, ${0.22 * k})`);
    glow.addColorStop(1, "rgba(255, 200, 120, 0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // Slowly turning rays.
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.04);
    for (let i = 0; i < 14; i++) {
      ctx.rotate((Math.PI * 2) / 14);
      const g = ctx.createLinearGradient(0, 0, R, 0);
      g.addColorStop(0, `rgba(255, 230, 160, ${0.16 * k})`); g.addColorStop(1, "rgba(255, 230, 160, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, -R * 0.045); ctx.lineTo(R, R * 0.045); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // Floating specks of light.
    parts.forEach((p, i) => {
      p.y -= p.v * dt; p.x += Math.sin(time * p.sp + p.ph) * 6 * dt;
      const a = (0.35 + 0.35 * Math.sin(time * p.sp * 2 + p.ph)) * k;
      ctx.fillStyle = `rgba(255, 200, 90, ${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (p.y < -10) { parts[i] = make.sun(); parts[i].y = H + 5; }
    });
  };

  const DRAW = { rain: drawRain, snow: drawSnow, leaves: drawLeaves, sun: drawSun };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; time += dt;
    ctx.clearRect(0, 0, W, H);
    DRAW[mode](dt);
    if (mode === "rain") audio.drops(dt);
    raf = requestAnimationFrame(frame);
  };

  const start = () => { if (!raf && mode !== "off" && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const setMode = (m, save) => {
    if (!MODES.includes(m)) m = "off";
    mode = m;
    stop();
    ctx.clearRect(0, 0, W, H);
    canvas.hidden = m === "off";
    setup();
    start();
    btn.innerHTML = ICONS[m];
    btn.classList.toggle("on", m !== "off");
    soundBtn.hidden = m !== "rain";
    document.documentElement.dataset.weather = m;
    if (pluvio) pluvio.hidden = m !== "rain";
    audio.update();
    menu.querySelectorAll("button[data-weather]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.weather === m)));
    if (save) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch {} }
  };

  /* ---------- "pluviophile" label (shown while it rains) ---------- */
  const pluvio = document.getElementById("pluvio");

  /* ---------- sound button ---------- */
  const SPEAKER = svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>');
  const MUTED = svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>');
  const paintSound = () => {
    soundBtn.innerHTML = audio.on ? SPEAKER : MUTED;
    soundBtn.setAttribute("aria-pressed", String(audio.on));
    soundBtn.setAttribute("aria-label", audio.on ? "Mute rain and thunder sounds" : "Play rain and thunder sounds");
    soundBtn.title = audio.on ? "Sound on (click to mute)" : "Sound off (click to play)";
  };
  soundBtn.addEventListener("click", () => { audio.on = !audio.on; paintSound(); });
  paintSound();

  /* ---------- menu ---------- */
  const setOpen = (open) => { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-weather]");
    if (!b) return;
    setMode(b.dataset.weather, true);
    setOpen(false);
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#weatherBtn, #weatherMenu")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); setup(); }, 150);
  });
  document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); audio.update(); });

  resize();
  // First-time visitors get a plain page; weather is opt-in from the menu.
  let saved = "off";
  try { saved = JSON.parse(localStorage.getItem(KEY)) || "off"; } catch {}
  setMode(saved, false);
})();
