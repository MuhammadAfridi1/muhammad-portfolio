/* =========================================================
   Workspace: document library
   Documents come from library.js (the /pdfs folder on GitHub plus
   data/documents.js). Search · categories · sort · viewer · ?doc= links
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const root = document.documentElement;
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

  /* Theme: shared with the portfolio page */
  const SUN = '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const applyTheme = (t) => { root.dataset.theme = t; $("#themeToggle").innerHTML = t === "dark" ? SUN : MOON; };
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  $("#themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("ma_theme", JSON.stringify(next)); } catch {}
  });
  $("#year").textContent = new Date().getFullYear();

  const { load, formatSize } = window.Library;
  let docs = [], category = "All";

  const render = () => {
    const q = $("#searchInput").value.trim().toLowerCase();
    const sort = $("#sortSelect").value;
    const list = docs
      .filter((d) => category === "All" || d.category === category)
      .filter((d) => !q || `${d.title} ${d.category} ${d.description}`.toLowerCase().includes(q))
      .sort((a, b) => sort === "za" ? b.title.localeCompare(a.title) : sort === "size" ? (b.size || 0) - (a.size || 0) : a.title.localeCompare(b.title));
    const grid = $("#docGrid");
    grid.innerHTML = "";
    list.forEach((d) => {
      const card = el("button", { class: "ws-doc", type: "button", "aria-label": `Open ${d.title}` }, [
        el("span", { class: "ws-doc-ext", text: (d.ext || "pdf").toUpperCase() }),
        el("h3", { text: d.title }),
        d.description ? el("p", { text: d.description }) : null,
        el("span", { class: "ws-doc-meta", text: [d.category, formatSize(d.size)].filter(Boolean).join(" · ") }),
      ]);
      card.addEventListener("click", () => openDoc(d));
      grid.append(card);
    });
    $("#documentCount").textContent = docs.length ? `${list.length} of ${docs.length} document${docs.length === 1 ? "" : "s"}` : "";
    const empty = $("#emptyMessage");
    empty.hidden = list.length > 0;
  };

  /* Viewer */
  const viewer = $("#viewer");
  let lastFocus = null;
  const openDoc = (d) => {
    lastFocus = document.activeElement;
    $("#viewerFrame").src = d.url;
    $("#viewerTitle").textContent = d.title;
    $("#viewerOpen").href = d.url;
    $("#viewerDownload").href = d.url;
    $("#viewerDownload").setAttribute("download", d.name);
    viewer.classList.add("open");
    viewer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".modal-close", viewer).focus();
    history.replaceState(null, "", `?doc=${encodeURIComponent(d.file)}`);
  };
  const closeDoc = () => {
    viewer.classList.remove("open");
    viewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    $("#viewerFrame").src = "about:blank";
    history.replaceState(null, "", location.pathname);
    if (lastFocus) lastFocus.focus();
  };
  viewer.addEventListener("click", (e) => { if (e.target === viewer || e.target.closest("[data-close]")) closeDoc(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && viewer.classList.contains("open")) closeDoc();
    if (e.key === "/" && document.activeElement !== $("#searchInput")) { e.preventDefault(); $("#searchInput").focus(); }
  });

  $("#searchInput").addEventListener("input", render);
  $("#sortSelect").addEventListener("change", render);

  load().then(({ docs: list, source }) => {
    docs = list;
    const cats = ["All", ...new Set(docs.map((d) => d.category))];
    const tabs = $("#categoryTabs");
    cats.forEach((c, i) => {
      const b = el("button", { class: "tab" + (i === 0 ? " active" : ""), role: "tab", "aria-selected": String(i === 0), text: c });
      b.addEventListener("click", () => {
        tabs.querySelectorAll(".tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
        b.classList.add("active"); b.setAttribute("aria-selected", "true");
        category = c; render();
      });
      tabs.append(b);
    });
    tabs.hidden = cats.length < 3;
    document.querySelector(".ws-toolbar").hidden = !docs.length;
    const total = docs.reduce((s, d) => s + (d.size || 0), 0);
    $("#statDocs").textContent = docs.length;
    $("#statCats").textContent = new Set(docs.map((d) => d.category)).size;
    $("#statSize").textContent = total ? formatSize(total) : "–";

    if (!docs.length) {
      $("#emptyMessage").hidden = false;
      $("#emptyTitle").textContent = "The library is being stocked";
      $("#emptyText").textContent = source === "github"
        ? "New documents will appear here soon."
        : "Documents could not be listed right now. Please try again in a moment.";
    }
    render();
    const wanted = new URLSearchParams(location.search).get("doc");
    const hit = wanted && docs.find((d) => d.file === wanted);
    if (hit) openDoc(hit);
  });
})();
