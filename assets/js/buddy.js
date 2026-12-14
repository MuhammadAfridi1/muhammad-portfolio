/* =========================================================
   Rain buddy: a chibi Muhammad caught in the rain, shielding his
   laptop. Visitors drag the umbrella to him; he thanks them.
   Shown only while the rain effect is on (html[data-weather="rain"]).
   ========================================================= */
(() => {
  "use strict";

  const KEY = "ma_buddy_dry";
  const root = document.documentElement;
  let dry = false;
  try { dry = JSON.parse(localStorage.getItem(KEY)) === true; } catch {}

  /* ---------- artwork ---------- */
  const SKIN = "#f1c9a5", HAIR = "#241914", HOODIE = "#233249", HOODIE_EDGE = "#34496a", JEANS = "#2e4566";
  const BOY = `
<svg class="buddy-svg" viewBox="-10 -22 140 182" aria-hidden="true">
  <defs>
    <linearGradient id="bdUmb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" class="st1"/><stop offset="1" class="st2"/>
    </linearGradient>
    <linearGradient id="bdLid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e4def0"/><stop offset="1" stop-color="#c3b9d6"/>
    </linearGradient>
  </defs>

  <!-- open umbrella (only when dry) -->
  <g class="bd-umbrella">
    <g transform="rotate(-11 60 -2)">
      <path d="M14 26 Q16 -8 60 -12 Q104 -8 106 26 Q98.5 20 91 26 Q83.5 20 76 26 Q68 20 60 26 Q52 20 44 26 Q36.5 20 29 26 Q21.5 20 14 26 Z" fill="url(#bdUmb)"/>
      <path d="M60 -12 Q48 4 44 26 M60 -12 Q72 4 76 26 M60 -12 Q30 0 29 26 M60 -12 Q90 0 91 26" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>
      <circle cx="60" cy="-13" r="2.2" class="f2"/>
    </g>
    <path d="M58.5 -2 L81 100" stroke="#6b6378" stroke-width="2.2" stroke-linecap="round"/>
  </g>

  <ellipse class="bd-shadow" cx="60" cy="155" rx="30" ry="4"/>
  <!-- legs (jeans) & sneakers -->
  <rect x="50" y="128" width="8.5" height="21" rx="3.5" fill="${JEANS}"/>
  <rect x="61.5" y="128" width="8.5" height="21" rx="3.5" fill="${JEANS}"/>
  <ellipse cx="53" cy="150" rx="7.5" ry="4" class="f1"/>
  <ellipse cx="67" cy="150" rx="7.5" ry="4" class="f1"/>
  <!-- hoodie: hood behind the neck, body, pocket, strings -->
  <path d="M40 100 Q60 90 80 100 Q76 108 60 108 Q44 108 40 100 Z" fill="${HOODIE_EDGE}"/>
  <path d="M35 134 Q33 102 60 98 Q87 102 85 134 Z" fill="${HOODIE}"/>
  <path d="M46 124 Q60 120 74 124 L72 132 Q60 129 48 132 Z" fill="${HOODIE_EDGE}"/>
  <path d="M55 101 L54 113 M65 101 L66 113" stroke="#dfe7f2" stroke-width="1.3" stroke-linecap="round"/>
  <!-- neck, ears, face -->
  <rect x="54" y="84" width="12" height="16" rx="5" fill="#e4b893"/>
  <ellipse cx="37.5" cy="64" rx="4" ry="5.5" fill="${SKIN}"/>
  <ellipse cx="82.5" cy="64" rx="4" ry="5.5" fill="${SKIN}"/>
  <ellipse cx="60" cy="62" rx="22.5" ry="24" fill="${SKIN}"/>
  <!-- short hair with a swept fringe -->
  <path d="M36.5 61 Q33 36 52 31 Q62 26 73 31 Q88 37 83.5 61 Q81 48 74 44 Q69 50 58 47 Q63 44 61 41 Q52 47 43 46 Q38.5 51 36.5 61 Z" fill="${HAIR}"/>
  <path d="M58 31 Q66 24 74 28 Q67 28 63 33 Z" fill="${HAIR}"/>
  <!-- water sheen on wet hair -->
  <g class="bd-wet-only">
    <path d="M42 38 Q46 33 51 31.5" stroke="rgba(190,215,255,.6)" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M80 47 Q79.5 41 76 37" stroke="rgba(190,215,255,.45)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <!-- cheeks -->
  <ellipse class="bd-cheek" cx="46" cy="71" rx="4.2" ry="2.5"/>
  <ellipse class="bd-cheek" cx="74" cy="71" rx="4.2" ry="2.5"/>
  <path d="M59 68.5 Q60 70 61 68.5" stroke="#d6a48e" stroke-width="1.1" fill="none" stroke-linecap="round"/>

  <!-- wet face: worried eyes, chattering mouth -->
  <g class="bd-wet-only">
    <path d="M44.5 55.5 L54.5 53.5" stroke="${HAIR}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M65.5 53.5 L75.5 55.5" stroke="${HAIR}" stroke-width="2.4" stroke-linecap="round"/>
    <g class="bd-blink">
      <ellipse cx="50.5" cy="63" rx="4" ry="5" fill="#2a1f2e"/><ellipse cx="69.5" cy="63" rx="4" ry="5" fill="#2a1f2e"/>
      <circle cx="52" cy="61" r="1.6" fill="#fff"/><circle cx="71" cy="61" r="1.6" fill="#fff"/>
      <circle cx="49.5" cy="65" r=".8" fill="#fff"/><circle cx="68.5" cy="65" r=".8" fill="#fff"/>
    </g>
    <path class="bd-chatter" d="M53 77 q1.75 -1.6 3.5 0 t3.5 0 t3.5 0 t3.5 0" stroke="#7a3f3f" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path class="bd-brr s2" d="M24 64 q-3 4 0 8 M19 61 q-4 7 0 14 M96 64 q3 4 0 8 M101 61 q4 7 0 14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <!-- dry face: happy eyes, smile -->
  <g class="bd-dry-only">
    <path d="M46 63 Q50.5 58 55 63" stroke="#2a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M65 63 Q69.5 58 74 63" stroke="#2a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M52.5 74 Q60 83 67.5 74 Q60 77 52.5 74 Z" fill="#8a3b3b"/>
  </g>

  <!-- wet pose: laptop held over his head like a roof -->
  <g class="bd-wet-only">
    <path d="M41 103 Q25 72 29 25" stroke="${HOODIE}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
    <path d="M79 103 Q95 72 91 25" stroke="${HOODIE}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
    <rect x="18" y="12" width="84" height="10" rx="3" fill="url(#bdLid)" stroke="#9d93b0" stroke-width="1"/>
    <circle cx="60" cy="17" r="3.2" class="f1"/>
    <circle cx="29" cy="24" r="4.2" fill="${SKIN}"/><circle cx="91" cy="24" r="4.2" fill="${SKIN}"/>
    <g class="bd-drips" fill="#9cc3f2">
      <path d="M20 24 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/><path d="M100 24 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/>
      <path d="M33 30 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/><path d="M87 30 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/>
    </g>
  </g>
  <!-- dry pose: laptop safe at his chest, other hand on the umbrella -->
  <g class="bd-dry-only">
    <path d="M41 103 Q33 112 44 117" stroke="${HOODIE}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
    <path d="M79 103 Q84 102 81 99" stroke="${HOODIE}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
    <rect x="40" y="101" width="38" height="24" rx="3" fill="url(#bdLid)" stroke="#9d93b0" stroke-width="1"/>
    <text x="59" y="116.5" text-anchor="middle" font-family="Consolas, monospace" font-size="7.5" font-weight="700" class="f1">&lt;MA/&gt;</text>
    <circle cx="44" cy="117" r="4.2" fill="${SKIN}"/><circle cx="81" cy="99" r="4.2" fill="${SKIN}"/>
  </g>
</svg>`;

  const CLOSED_UMBRELLA = `
<svg viewBox="0 0 40 92" aria-hidden="true">
  <defs><linearGradient id="bdUmb2" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" class="st1"/><stop offset="1" class="st2"/>
  </linearGradient></defs>
  <path d="M20 1 L20 7" stroke="#6b6378" stroke-width="2" stroke-linecap="round"/>
  <path d="M20 5 Q29 30 27.5 54 Q20 59 12.5 54 Q11 30 20 5 Z" fill="url(#bdUmb2)"/>
  <path d="M20 8 Q17 32 16.5 55 M20 8 Q23 32 23.5 55" stroke="rgba(255,255,255,.3)" stroke-width="1"/>
  <rect x="14" y="34" width="12" height="4" rx="2" fill="#fff" opacity=".85"/>
  <path d="M20 57 L20 80 Q20 89 13 89 Q7 89 7 82" stroke="#6b6378" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

  /* ---------- Jawaria's chibi (from jawariajavid.dev), already dry ---------- */
  const J_SKIN = "#f7dcc8", J_HIJAB = "#211d28", J_HIJAB_EDGE = "#4b4359", J_BLAZER = "#2a2533";
  const JAWARIA = `
<svg class="buddy-svg" viewBox="-10 -22 140 182" aria-hidden="true">
  <defs>
    <linearGradient id="jbdUmb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" class="st1"/><stop offset="1" class="st2"/>
    </linearGradient>
    <linearGradient id="jbdLid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e4def0"/><stop offset="1" stop-color="#c3b9d6"/>
    </linearGradient>
  </defs>

  <!-- open umbrella (only when dry) -->
  <g class="bd-umbrella">
    <g transform="rotate(-11 60 -2)">
      <path d="M14 26 Q16 -8 60 -12 Q104 -8 106 26 Q98.5 20 91 26 Q83.5 20 76 26 Q68 20 60 26 Q52 20 44 26 Q36.5 20 29 26 Q21.5 20 14 26 Z" fill="url(#jbdUmb)"/>
      <path d="M60 -12 Q48 4 44 26 M60 -12 Q72 4 76 26 M60 -12 Q30 0 29 26 M60 -12 Q90 0 91 26" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>
      <circle cx="60" cy="-13" r="2.2" class="f2"/>
    </g>
    <path d="M58.5 -2 L81 100" stroke="#6b6378" stroke-width="2.2" stroke-linecap="round"/>
  </g>

  <ellipse class="bd-shadow" cx="60" cy="155" rx="30" ry="4"/>
  <!-- legs & shoes -->
  <rect x="50" y="128" width="8.5" height="21" rx="3.5" fill="#2f2a38"/>
  <rect x="61.5" y="128" width="8.5" height="21" rx="3.5" fill="#2f2a38"/>
  <ellipse cx="53" cy="150" rx="7.5" ry="4" class="f1"/>
  <ellipse cx="67" cy="150" rx="7.5" ry="4" class="f1"/>
  <!-- hijab drape, blazer, shirt -->
  <path d="M29 64 Q26 104 45 113 Q60 119 75 113 Q94 104 91 64 Z" fill="${J_HIJAB}" stroke="${J_HIJAB_EDGE}" stroke-width="1.2"/>
  <path d="M35 134 Q34 100 60 97 Q86 100 85 134 Z" fill="${J_BLAZER}"/>
  <path d="M53.5 98 L60 113 L66.5 98 Z" fill="#fff"/>
  <path d="M53.5 98 L58 118 M66.5 98 L62 118" stroke="#3d3648" stroke-width="1.4"/>
  <!-- head: hijab and face -->
  <circle cx="60" cy="56" r="34" fill="${J_HIJAB}" stroke="${J_HIJAB_EDGE}" stroke-width="1.2"/>
  <path d="M33 46 Q42 26 60 24" fill="none" stroke="${J_HIJAB_EDGE}" stroke-width="1.2" stroke-linecap="round"/>
  <ellipse cx="60" cy="63" rx="21.5" ry="23.5" fill="${J_SKIN}"/>
  <path d="M38.5 58 Q44 40 60 39 Q76 40 81.5 58 Q78 46 60 45 Q42 46 38.5 58 Z" fill="${J_HIJAB}"/>
  <!-- water sheen on the wet hijab -->
  <g class="bd-wet-only">
    <path d="M34 40 Q37 33 42 29" stroke="rgba(190,215,255,.55)" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M86 44 Q85 38 81 33" stroke="rgba(190,215,255,.45)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <!-- cheeks -->
  <ellipse class="bd-cheek" cx="46" cy="71" rx="4.2" ry="2.5"/>
  <ellipse class="bd-cheek" cx="74" cy="71" rx="4.2" ry="2.5"/>
  <path d="M59 68.5 Q60 70 61 68.5" stroke="#d6a48e" stroke-width="1.1" fill="none" stroke-linecap="round"/>

  <!-- wet face: worried eyes, chattering mouth -->
  <g class="bd-wet-only">
    <path d="M45 56.5 L54 54" stroke="#3b2a33" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M66 54 L75 56.5" stroke="#3b2a33" stroke-width="1.6" stroke-linecap="round"/>
    <g class="bd-blink">
      <ellipse cx="50.5" cy="63" rx="4" ry="5" fill="#2a1f2e"/><ellipse cx="69.5" cy="63" rx="4" ry="5" fill="#2a1f2e"/>
      <circle cx="52" cy="61" r="1.6" fill="#fff"/><circle cx="71" cy="61" r="1.6" fill="#fff"/>
      <circle cx="49.5" cy="65" r=".8" fill="#fff"/><circle cx="68.5" cy="65" r=".8" fill="#fff"/>
    </g>
    <path class="bd-chatter" d="M53 77 q1.75 -1.6 3.5 0 t3.5 0 t3.5 0 t3.5 0" stroke="#8a4a5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path class="bd-brr s2" d="M24 64 q-3 4 0 8 M19 61 q-4 7 0 14 M96 64 q3 4 0 8 M101 61 q4 7 0 14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <!-- dry face: happy eyes, smile -->
  <g class="bd-dry-only">
    <path d="M46 63 Q50.5 58 55 63" stroke="#2a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M65 63 Q69.5 58 74 63" stroke="#2a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M53 74 Q60 83 67 74 Q60 77.5 53 74 Z" fill="#c2456e"/>
  </g>

  <!-- wet pose: laptop held over her head like a roof -->
  <g class="bd-wet-only">
    <path d="M41 103 Q25 72 29 25" stroke="${J_BLAZER}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M79 103 Q95 72 91 25" stroke="${J_BLAZER}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="18" y="12" width="84" height="10" rx="3" fill="url(#jbdLid)" stroke="#9d93b0" stroke-width="1"/>
    <circle cx="60" cy="17" r="3.2" class="f1"/>
    <circle cx="29" cy="24" r="4.2" fill="${J_SKIN}"/><circle cx="91" cy="24" r="4.2" fill="${J_SKIN}"/>
    <g class="bd-drips" fill="#9cc3f2">
      <path d="M20 24 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/><path d="M100 24 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/>
      <path d="M33 30 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/><path d="M87 30 q-2 4 0 5.5 q2 -1.5 0 -5.5z"/>
    </g>
  </g>
  <!-- dry pose: laptop safe at her chest, other hand on the umbrella -->
  <g class="bd-dry-only">
    <path d="M41 103 Q33 112 44 117" stroke="${J_BLAZER}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M79 103 Q84 102 81 99" stroke="${J_BLAZER}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="40" y="101" width="38" height="24" rx="3" fill="url(#jbdLid)" stroke="#9d93b0" stroke-width="1"/>
    <text x="59" y="116.5" text-anchor="middle" font-family="Consolas, monospace" font-size="7.5" font-weight="700" class="f1">&lt;JJ/&gt;</text>
    <circle cx="44" cy="117" r="4.2" fill="${J_SKIN}"/><circle cx="81" cy="99" r="4.2" fill="${J_SKIN}"/>
  </g>
</svg>`;

  /* ---------- build ---------- */
  const buddy = document.createElement("div");
  buddy.className = "buddy";
  buddy.innerHTML = `<div class="buddy-bubble" role="status" aria-live="polite"></div>
    <button type="button" class="buddy-body" aria-label="Chibi Muhammad, caught in the rain">${BOY}</button>
    <div class="buddy-sparkles" aria-hidden="true">${"<i></i>".repeat(8)}</div>`;
  const umbrella = document.createElement("button");
  umbrella.type = "button";
  umbrella.className = "buddy-umbrella";
  umbrella.setAttribute("aria-label", "Umbrella: drag it to him, or press Enter to give it to him");
  umbrella.title = "Drag me to him!";
  umbrella.innerHTML = CLOSED_UMBRELLA;
  document.body.append(buddy, umbrella);

  /* His friend Jawaria stands next to him, dry under her own umbrella.
     Clicking her opens her portfolio. */
  const friend = document.createElement("a");
  friend.className = "buddy buddy-friend dry";
  friend.href = "https://jawariajavid.dev";
  friend.target = "_blank";
  friend.rel = "noopener";
  friend.setAttribute("aria-label", "Chibi Jawaria: visit her portfolio at jawariajavid.dev (opens in a new tab)");
  friend.innerHTML = `<span class="buddy-bubble" aria-hidden="true">Hi, I’m Jawaria! Visit my portfolio →</span>
    <span class="buddy-body">${JAWARIA}</span>`;
  document.body.append(friend);

  const bubble = buddy.querySelector(".buddy-bubble");
  const body = buddy.querySelector(".buddy-body");

  /* ---------- speech ---------- */
  let bubbleTimer = 0;
  const say = (text, ms = 3800) => {
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    if (ms) bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms);
  };
  const WET_LINES = ["Brr… it’s freezing!", "My laptop is getting wet!", "Could you pass me that umbrella?"];
  let line = 0;
  // While wet he asks for help now and then (only while the rain is on and the tab is visible).
  setInterval(() => {
    if (dry || dragging || root.dataset.weather !== "rain" || document.hidden) return;
    say(WET_LINES[line++ % WET_LINES.length]);
  }, 9000);
  setTimeout(() => { if (!dry && root.dataset.weather === "rain") say("Brr… can you help me? Pass me that umbrella!", 5000); }, 3500);

  body.addEventListener("click", () => {
    say(dry ? "That’s my friend Jawaria next to me. Click her to visit her site!" : "Please drag the umbrella over to me!");
  });

  /* ---------- states ---------- */
  const paint = () => {
    buddy.classList.toggle("dry", dry);
    umbrella.hidden = dry;
    body.setAttribute("aria-label", dry ? "Chibi Muhammad, dry under his umbrella" : "Chibi Muhammad, caught in the rain");
  };

  const rescue = () => {
    if (dry) return;
    dry = true;
    try { localStorage.setItem(KEY, "true"); } catch {}
    umbrella.classList.remove("dragging");
    paint();
    buddy.classList.add("celebrate");
    setTimeout(() => buddy.classList.remove("celebrate"), 1400);
    say("Thank you so much! You saved me and my laptop.", 6000);
    setTimeout(() => { if (root.dataset.weather === "rain") say("That’s my friend Jawaria next to me. Click her to visit her site!", 5000); }, 6500);
    document.dispatchEvent(new CustomEvent("buddy:thanks"));
  };

  /* ---------- dragging the umbrella ---------- */
  let dragging = false, start = null, moved = false;
  const headCenter = () => {
    const r = body.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.32 };
  };
  const isNear = () => {
    const r = umbrella.getBoundingClientRect(), h = headCenter();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    return Math.hypot(cx - h.x, cy - h.y) < Math.max(70, body.offsetWidth * 0.8);
  };
  const setOffset = (dx, dy) => {
    umbrella.style.setProperty("--dx", dx + "px");
    umbrella.style.setProperty("--dy", dy + "px");
  };

  umbrella.addEventListener("pointerdown", (e) => {
    if (dry) return;
    e.preventDefault();
    umbrella.setPointerCapture(e.pointerId);
    dragging = true; moved = false;
    start = { x: e.clientX, y: e.clientY };
    umbrella.classList.add("dragging");
  });
  umbrella.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 4) moved = true;
    setOffset(dx, dy);
    const near = isNear();
    if (near && !buddy.classList.contains("near")) say("Yes! Over here!", 0);
    if (!near && buddy.classList.contains("near")) bubble.classList.remove("show");
    buddy.classList.toggle("near", near);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    const near = isNear();
    buddy.classList.remove("near");
    if (near) { rescue(); setOffset(0, 0); return; }
    umbrella.classList.remove("dragging");
    setOffset(0, 0); // glides back to where it was lying
    if (moved) say("Almost! Bring it closer to me.");
    else say("Drag the umbrella over to me, please!");
  };
  umbrella.addEventListener("pointerup", endDrag);
  umbrella.addEventListener("pointercancel", endDrag);
  // Keyboard users: Enter/Space on the umbrella hands it over.
  umbrella.addEventListener("click", (e) => { if (e.detail === 0) rescue(); });

  paint();
})();
