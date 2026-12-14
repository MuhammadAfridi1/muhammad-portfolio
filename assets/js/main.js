/* =========================================================
   Muhammad Saad Afridi: portfolio interactions
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem("ma_" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("ma_" + k, JSON.stringify(v)); } catch {} },
  };
  const el = (tag, props = {}, children = []) => {
    const n = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    });
    [].concat(children).forEach((c) => c && n.append(c));
    return n;
  };
  const mark = (item) => item.logo
    ? el("img", { src: item.logo, alt: "", loading: "lazy" })
    : el("span", { class: "mono-mark", "aria-hidden": "true", text: item.mono || "" });

  /* ---------- Toast ---------- */
  let toastTimer;
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  };

  /* ---------- Theme (light by default) ---------- */
  const SUN = '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const applyTheme = (t) => {
    root.dataset.theme = t;
    $("#themeToggle").innerHTML = t === "dark" ? SUN : MOON;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim() || (t === "dark" ? "#0b1214" : "#f8fbfb");
  };
  applyTheme(store.get("theme", "light"));
  $("#themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    store.set("theme", next);
  });

  /* ---------- Colour palette (Teal, Ocean, Violet, Amber) ---------- */
  const paletteBtn = $("#paletteBtn"), paletteMenu = $("#paletteMenu");
  const PALETTES = ["teal", "ocean", "violet", "amber"];
  const applyPalette = (p) => {
    if (!PALETTES.includes(p)) p = "teal";
    root.dataset.palette = p;
    $$("button", paletteMenu).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.pick === p)));
    applyTheme(root.dataset.theme);
  };
  const setPaletteMenu = (open) => {
    paletteMenu.classList.toggle("open", open);
    paletteBtn.setAttribute("aria-expanded", String(open));
  };
  applyPalette(store.get("palette", "teal"));
  paletteBtn.addEventListener("click", () => { setPaletteMenu(!paletteMenu.classList.contains("open")); });
  paletteMenu.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-pick]");
    if (!b) return;
    applyPalette(b.dataset.pick);
    store.set("palette", b.dataset.pick);
    setPaletteMenu(false);
    toast(b.textContent.trim() + " theme");
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#paletteBtn, #paletteMenu")) setPaletteMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setPaletteMenu(false); });

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Typing effect ---------- */
  (function typer() {
    const target = $("#typed");
    const roles = PROFILE.roles;
    if (reduceMotion) { target.textContent = roles[0]; return; }
    let r = 0, i = roles[0].length, deleting = false;
    const tick = () => {
      const word = roles[r];
      target.textContent = word.slice(0, i);
      if (!deleting && i < word.length) i++;
      else if (deleting && i > 0) i--;
      else if (!deleting) { deleting = true; return setTimeout(tick, 2200); }
      else { deleting = false; r = (r + 1) % roles.length; }
      setTimeout(tick, deleting ? 35 : 70);
    };
    setTimeout(tick, 2200);
  })();

  /* ---------- Local time in Peshawar ---------- */
  const updateTime = () => {
    $("#localTime").textContent =
      new Date().toLocaleTimeString("en-US", { timeZone: PROFILE.timezone, hour: "2-digit", minute: "2-digit" }) + " PKT";
  };
  updateTime();
  setInterval(updateTime, 30000);

  /* ---------- About ---------- */
  PROFILE.about.forEach((p) => $("#aboutText").append(el("p", { text: p })));

  /* ---------- Stats with counters ---------- */
  STATS.forEach((s) =>
    $("#stats").append(
      el("div", { class: "stat reveal" }, [
        el("div", { class: "num", "data-count": s.value, "data-suffix": s.suffix, text: s.value + s.suffix }),
        el("div", { class: "label", text: s.label }),
      ])
    )
  );
  const countUp = (n) => {
    const end = +n.dataset.count, suffix = n.dataset.suffix || "";
    if (reduceMotion || end <= 1) { n.textContent = end + suffix; return; }
    const start = performance.now(), dur = 900;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      n.textContent = Math.max(1, Math.round(p * end)) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Tabs helper ---------- */
  const makeTabs = (container, items, onSelect) => {
    items.forEach((item, idx) => {
      const b = el("button", { class: "tab" + (idx === 0 ? " active" : ""), role: "tab", "aria-selected": String(idx === 0), text: item.label });
      b.addEventListener("click", () => {
        $$(".tab", container).forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
        b.classList.add("active");
        b.setAttribute("aria-selected", "true");
        onSelect(item);
      });
      container.append(b);
    });
    onSelect(items[0]);
  };

  /* ---------- Skills: physics playground ----------
     Each skill is a block that falls into the box. Blocks can be
     picked up, thrown and stacked. Without Matter.js, or with reduced
     motion, the same blocks are shown as a plain grid. */
  const skillGrid = $("#skillGrid");
  const canPlay = typeof Matter !== "undefined" && !reduceMotion;
  if (!canPlay) skillGrid.classList.add("static");

  const play = { engine: null, items: [], raf: 0, visible: false, timers: [], width: 0 };

  const stopWorld = () => {
    cancelAnimationFrame(play.raf);
    play.raf = 0;
    play.timers.forEach(clearTimeout);
    play.timers = [];
    if (play.engine) Matter.Engine.clear(play.engine);
    play.engine = null;
    play.items = [];
  };

  const loop = () => {
    Matter.Engine.update(play.engine, 1000 / 60);
    play.items.forEach(({ body, node, w, h, live }) => {
      if (!live) return;
      const { x, y } = body.position;
      node.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${body.angle}rad)`;
    });
    play.raf = play.visible ? requestAnimationFrame(loop) : 0;
  };

  const startLoop = () => { if (play.engine && !play.raf && play.visible) play.raf = requestAnimationFrame(loop); };

  const buildWorld = (cards) => {
    stopWorld();
    const { Engine, Bodies, Composite, Body } = Matter;
    const W = skillGrid.clientWidth, H = skillGrid.clientHeight, T = 200;
    play.width = W;
    const engine = Engine.create();
    engine.gravity.y = 1;
    play.engine = engine;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, { isStatic: true, friction: 0.9 }),
      Bodies.rectangle(-T / 2, H / 2, T, H * 3, { isStatic: true }),
      Bodies.rectangle(W + T / 2, H / 2, T, H * 3, { isStatic: true }),
      Bodies.rectangle(W / 2, -T / 2, W + T * 2, T, { isStatic: true }),
    ]);
    cards.forEach((node, i) => {
      const w = node.offsetWidth, h = node.offsetHeight;
      const x = w / 2 + 8 + Math.random() * Math.max(1, W - w - 16);
      const body = Bodies.rectangle(x, h / 2 + 4, w, h, {
        chamfer: { radius: 12 }, friction: 0.6, frictionAir: 0.012, restitution: 0.15, density: 0.002,
      });
      Body.setAngle(body, (Math.random() - 0.5) * 0.5);
      body.node = node;
      const item = { body, node, w, h };
      play.items.push(item);
      node.style.transform = `translate(${x - w / 2}px, ${-h - 20}px)`;
      // Drop the blocks one after another so they rain into the box.
      play.timers.push(setTimeout(() => {
        Composite.add(engine.world, body);
        item.live = true;
        node.classList.add("in");
      }, 120 + i * 90));
    });
    startLoop();
  };

  // Pick up / throw: a spring from the pointer to the grabbed point of the block.
  let grab = null;
  const localPoint = (e) => {
    const r = skillGrid.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  skillGrid.addEventListener("pointerdown", (e) => {
    if (!play.engine) return;
    const node = e.target.closest(".skill");
    const item = node && play.items.find((it) => it.node === node);
    if (!item || !item.live) return;
    e.preventDefault();
    const p = localPoint(e), b = item.body;
    const c = Matter.Constraint.create({
      pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y },
      angleB: b.angle, stiffness: 0.12, damping: 0.08, length: 0,
    });
    Matter.Composite.add(play.engine.world, c);
    grab = { c, node, id: e.pointerId };
    node.setPointerCapture(e.pointerId);
    node.classList.add("held");
    skillGrid.classList.add("grabbing");
  });
  const release = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    if (play.engine) Matter.Composite.remove(play.engine.world, grab.c);
    grab.node.classList.remove("held");
    skillGrid.classList.remove("grabbing");
    grab = null;
  };
  skillGrid.addEventListener("pointermove", (e) => {
    if (grab && e.pointerId === grab.id) grab.c.pointA = localPoint(e);
  });
  skillGrid.addEventListener("pointerup", release);
  skillGrid.addEventListener("pointercancel", release);

  let currentSkills = [];
  const renderSkills = (items) => {
    currentSkills = items;
    if (grab) release({ pointerId: grab.id });
    stopWorld();
    skillGrid.innerHTML = "";
    const cards = items.map((s, i) => {
      const icon = s.logo ? el("img", { src: s.logo, alt: "", draggable: "false" }) : el("span", { class: "dot" });
      const card = el("div", { class: "skill", role: "listitem" }, [icon, el("span", { text: s.name })]);
      if (!canPlay) card.style.animationDelay = i * 25 + "ms";
      skillGrid.append(card);
      return card;
    });
    if (!canPlay) return;
    // Wait for icons so every block is measured at its final size.
    Promise.all($$("img", skillGrid).map((img) => img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; })))
      .then(() => { if (currentSkills === items) buildWorld(cards); });
  };

  const allSkills = [...new Map(SKILLS.flatMap((c) => c.items).map((s) => [s.name.replace(/^MS /, ""), s])).values()];
  makeTabs(
    $("#skillTabs"),
    [{ label: "All", items: allSkills }, ...SKILLS.map((c) => ({ label: c.category, items: c.items }))],
    (cat) => renderSkills(cat.items)
  );

  if (canPlay) {
    $("#skillsReset").addEventListener("click", () => renderSkills(currentSkills));
    new IntersectionObserver(([entry]) => {
      play.visible = entry.isIntersecting;
      startLoop();
    }).observe(skillGrid);
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (skillGrid.clientWidth !== play.width) renderSkills(currentSkills); }, 250);
    });
  } else {
    $("#skillsReset").hidden = true;
    $("#skillsHint").hidden = true;
  }

  /* ---------- Timeline ---------- */
  TIMELINE.forEach((t) => {
    $("#timeline").append(
      el("div", { class: "tl-item reveal" }, [
        el("div", { class: "tl-logo" }, mark(t)),
        el("div", { class: "tl-card" }, [
          el("div", { class: "tl-head" }, [
            el("div", {}, [
              el("h3", { text: t.title }),
              el("p", { class: "tl-org", text: t.org }),
              el("p", { class: "tl-place", text: t.place }),
            ]),
            el("div", { class: "tl-meta" }, [el("span", { class: "tl-date", text: t.date }), el("span", { class: "tl-type", text: t.type })]),
          ]),
          t.summary ? el("p", { class: "tl-summary", text: t.summary }) : null,
          t.points.length ? el("ul", {}, t.points.map((p) => el("li", { text: p }))) : null,
          t.link ? el("a", { class: "tl-link", href: t.link, target: "_blank", rel: "noopener", text: "Visit " + t.link.replace(/^https?:\/\//, "") + " ↗" }) : null,
        ]),
      ])
    );
  });

  /* ---------- Projects ---------- */
  const projectGrid = $("#projectGrid");
  const projectIcon = (p) => el("span", { class: "project-icon" }, el("img", { src: p.icon, alt: "" }));
  makeTabs($("#projectFilters"), PROJECT_FILTERS, (f) => {
    projectGrid.innerHTML = "";
    PROJECTS.filter((p) => f.key === "all" || p.category === f.key).forEach((p, i) => {
      const card = el("button", { class: "project", type: "button", "aria-label": `Details: ${p.title}` }, [
        el("div", { class: "project-top" }, [projectIcon(p), el("span", { class: "badge year", text: p.year })]),
        el("h3", { text: p.title }),
        el("p", { class: "sub", text: p.subtitle }),
        el("p", { class: "sum", text: p.summary }),
        el("div", { class: "tags" }, p.tags.map((t) => el("span", { class: "tag", text: t }))),
        el("span", { class: "more", text: "View details →" }),
      ]);
      card.style.animationDelay = i * 60 + "ms";
      card.addEventListener("click", () => openProject(p));
      projectGrid.append(card);
    });
  });

  /* ---------- Modals ---------- */
  let lastFocus = null;
  const openModal = (m) => {
    lastFocus = document.activeElement;
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".modal-close", m).focus();
  };
  const closeModal = (m) => {
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) closeModal(m); }));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".modal.open").forEach(closeModal);
    if ($("#chat").classList.contains("open")) toggleChat(false);
  });

  const openProject = (p) => {
    const body = $("#modalBody");
    body.innerHTML = "";
    body.append(
      projectIcon(p),
      el("span", { class: "kicker", text: p.year }),
      el("h3", { id: "modalTitle", text: p.title }),
      el("p", { class: "sub", text: p.subtitle }),
      el("p", { class: "sum", text: p.summary }),
      el("ul", {}, p.details.map((d) => el("li", { text: d }))),
      el("div", { class: "tags" }, p.tags.map((t) => el("span", { class: "tag", text: t }))),
      el("div", { class: "modal-links" }, (p.links || []).map((l, i) =>
        el("a", { class: "btn btn-small " + (i === 0 ? "btn-primary" : "btn-ghost"), href: l.url, target: "_blank", rel: "noopener", text: l.label + " ↗" })))
    );
    openModal($("#projectModal"));
  };

  /* ---------- Services (each opens an email with the subject filled in) ---------- */
  SERVICES.forEach((s, i) => {
    const subject = encodeURIComponent(`Enquiry: ${s.title}`);
    $("#serviceGrid").append(
      el("a", { class: "service reveal", href: `mailto:${PROFILE.email}?subject=${subject}` }, [
        el("span", { class: "num", text: String(i + 1).padStart(2, "0") }),
        el("h3", { text: s.title }),
        el("p", { text: s.text }),
        el("span", { text: "Discuss this →" }),
      ])
    );
  });

  /* ---------- Certifications ---------- */
  const openLightbox = (c) => {
    $("#lightboxImg").src = c.img;
    $("#lightboxImg").alt = c.title;
    $("#lightboxTitle").textContent = c.title;
    const L = $("#lightboxLinks");
    L.innerHTML = "";
    if (c.pdf) L.append(el("a", { class: "btn btn-small btn-ghost", href: c.pdf, target: "_blank", rel: "noopener", text: "Open PDF" }));
    if (c.verify) L.append(el("a", { class: "btn btn-small btn-primary", href: c.verify, target: "_blank", rel: "noopener", text: "Verify ↗" }));
    openModal($("#lightbox"));
  };
  CERTIFICATES.forEach((c) => {
    const thumb = el("div", { class: "cert-thumb", role: "button", tabindex: "0", "aria-label": `View ${c.title}` }, [
      el("img", { src: c.img, alt: c.title, loading: "lazy" }),
    ]);
    thumb.addEventListener("click", () => openLightbox(c));
    thumb.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(c); } });
    const view = c.pdf
      ? el("a", { href: c.pdf, target: "_blank", rel: "noopener", text: "View PDF" })
      : el("button", { type: "button", text: "View" });
    if (!c.pdf) view.addEventListener("click", () => openLightbox(c));
    $("#certGrid").append(
      el("article", { class: "cert reveal" }, [
        thumb,
        el("div", { class: "cert-body" }, [
          mark(c),
          el("div", {}, [
            el("h4", { text: c.title }),
            el("p", { text: c.issuer }),
            el("div", { class: "cert-links" }, [
              view,
              c.verify ? el("a", { href: c.verify, target: "_blank", rel: "noopener", text: "Verify" }) : null,
            ]),
          ]),
        ]),
      ])
    );
  });
  PLATFORMS.forEach((p) =>
    $("#platforms").append(el("div", { class: "info-card reveal" }, [el("img", { src: p.logo, alt: "" }), el("div", {}, [el("h4", { text: "Learning on " + p.name }), el("p", { text: p.text })])]))
  );
  ORGS.forEach((o) => $("#partnerStrip").append(el("img", { src: o.logo, alt: o.name, title: o.name, loading: "lazy" })));

  /* ---------- Contact ---------- */
  $("#copyEmail").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(PROFILE.email); toast("Email address copied"); }
    catch { location.href = "mailto:" + PROFILE.email; }
  });
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName").value.trim(), from = $("#cEmail").value.trim(), topic = $("#cTopic").value, msg = $("#cMsg").value.trim();
    const subject = encodeURIComponent(`${topic}: ${name}`);
    const body = encodeURIComponent(`${msg}\n\n${name}\n${from}`);
    location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    toast("Opening your email application");
  });

  /* ---------- Portfolio assistant ---------- */
  const chat = $("#chat"), chatBody = $("#chatBody");
  let chatStarted = false;
  const addMsg = (text, who) => {
    const m = el("div", { class: `msg ${who}`, text });
    chatBody.append(m);
    chatBody.scrollTop = chatBody.scrollHeight;
    return m;
  };
  const matches = (q, key) => (key.length <= 3 ? new RegExp(`\\b${key}\\b`).test(q) : q.includes(key));
  const reply = (q) => {
    const lower = q.toLowerCase();
    const hit = BOT_REPLIES.find((r) => r.keys.some((k) => matches(lower, k)));
    const typing = addMsg("• • •", "bot typing");
    setTimeout(() => {
      typing.remove();
      addMsg(hit ? hit.answer : "I don’t have an answer for that. Try asking about SAMUFORGE, experience, projects, skills, education or certifications, or contact Muhammad directly.", "bot");
    }, 500);
  };
  const toggleChat = (force) => {
    const open = force ?? !chat.classList.contains("open");
    chat.classList.toggle("open", open);
    chat.setAttribute("aria-hidden", String(!open));
    if (open && !chatStarted) { chatStarted = true; reply("hello"); }
    if (open) setTimeout(() => $("#chatText").focus(), 250);
  };
  $("#chatFab").addEventListener("click", () => toggleChat());
  $("#chatClose").addEventListener("click", () => toggleChat(false));
  $("#chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#chatText").value.trim();
    if (!q) return;
    addMsg(q, "user");
    $("#chatText").value = "";
    reply(q);
  });
  $$("#chatQuick button").forEach((b) => b.addEventListener("click", () => { addMsg(b.textContent, "user"); reply(b.textContent); }));

  /* ---------- Nav & scroll ---------- */
  const navLinks = $("#navLinks"), burger = $("#burger");
  const setMenu = (open) => { navLinks.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); };
  burger.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  const sections = $$("main section[id]");
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    $("#scrollProgress").style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    $("#nav").classList.toggle("scrolled", y > 10);
    $("#toTop").classList.toggle("show", y > 700);
    let current = "";
    sections.forEach((s) => { if (y >= s.offsetTop - 120) current = s.id; });
    $$("a", navLinks).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  $("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("visible");
        const num = $(".num", en.target);
        if (num && num.dataset.count) countUp(num);
        io.unobserve(en.target);
      }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((r) => io.observe(r));
})();
