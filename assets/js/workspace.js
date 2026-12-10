/* =====================================================================
   workspace.js — document library
   Documents come from library.js (GitHub folder listing + optional
   data/documents.js). Search · categories · sort · grid/list ·
   lazy PDF.js thumbnails · full-screen viewer · ?doc= deep links
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, escapeHTML: esc, spotlight, observeReveal } = window.Core;
  const { load, formatSize } = window.Library;

  const grid = $('#pdfGrid');
  const search = $('#searchInput');
  const sortSelect = $('#sortSelect');
  const chips = $('#categoryChips');
  const viewer = $('#pdfViewer');
  const frame = $('#pdfFrame');

  let docs = [];
  let category = 'All';
  let previousFocus = null;
  const VIEW_KEY = 'workspace-view';

  /* ---------- PDF.js thumbnails ---------- */
  function pdfReady() {
    return new Promise((resolve) => {
      if (window.pdfjsLib) return resolve(window.pdfjsLib);
      addEventListener('load', () => resolve(window.pdfjsLib || null), { once: true });
    });
  }

  async function renderPreview(doc, preview, details) {
    const skeleton = document.createElement('div');
    skeleton.className = 'skeleton';
    preview.appendChild(skeleton);
    let pdf;
    try {
      const lib = await pdfReady();
      if (!lib) throw new Error('PDF.js could not be loaded.');
      lib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      pdf = await lib.getDocument(doc.url).promise;
      const page = await pdf.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(600 / base.width, 760 / base.height);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      skeleton.remove();
      preview.appendChild(canvas);
      doc.pages = pdf.numPages;
      details.textContent = detailText(doc);
    } catch (err) {
      skeleton.remove();
      preview.insertAdjacentHTML('beforeend', `<span class="preview-error"><svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>Preview unavailable</span>`);
      console.error(doc.title, err);
    } finally {
      if (pdf) pdf.destroy();
    }
  }

  function detailText(doc) {
    const parts = [];
    if (doc.pages) parts.push(`${doc.pages} page${doc.pages === 1 ? '' : 's'}`);
    if (doc.size != null) parts.push(formatSize(doc.size));
    parts.push(doc.ext ? doc.ext.toUpperCase() : 'File');
    return parts.join(' · ');
  }

  function iconMarkup() {
    return '<span class="preview-error"><svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg></span>';
  }

  /* ---------- Cards ---------- */
  function createCard(doc, index) {
    const isPdf = doc.ext === 'pdf';
    const card = document.createElement('article');
    card.className = 'pdf-card';
    card.style.setProperty('--delay', `${Math.min(index, 12) * 50}ms`);
    card.innerHTML = `
      <button class="preview" type="button" aria-label="Open ${esc(doc.title)}" data-cursor="${isPdf ? 'Read' : 'Open'}">
        <span class="file-badge${isPdf ? '' : ' is-other'}">${esc((doc.ext || 'file').toUpperCase())}</span>
        <span class="preview-overlay"><span>${isPdf ? 'Open document' : 'Open file'}</span></span>
      </button>
      <div class="pdf-info">
        <div>
          <span class="pdf-cat">${esc(doc.category)}</span>
          <h3 class="pdf-title"></h3>
          ${doc.description ? `<p class="pdf-desc">${esc(doc.description)}</p>` : ''}
          <p class="pdf-details">${isPdf ? 'Loading document…' : esc(detailText(doc))}</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary btn-sm view-btn" type="button">${isPdf ? 'View' : 'Open'}</button>
          <a class="btn btn-ghost btn-sm" href="${esc(doc.url)}" download="${esc(doc.name)}">Download</a>
        </div>
      </div>`;
    const preview = $('.preview', card);
    const details = $('.pdf-details', card);
    const open = () => (isPdf ? openViewer(doc) : window.open(doc.url, '_blank', 'noopener'));
    preview.addEventListener('click', open);
    $('.view-btn', card).addEventListener('click', open);
    spotlight(card);

    if (isPdf) {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) { io.disconnect(); renderPreview(doc, preview, details); }
        }, { rootMargin: '200px' });
        io.observe(card);
      } else {
        renderPreview(doc, preview, details);
      }
    } else {
      preview.insertAdjacentHTML('beforeend', iconMarkup());
    }
    doc.card = card;
    doc.titleEl = $('.pdf-title', card);
    doc.titleEl.textContent = doc.title;
    return card;
  }

  /* ---------- Filtering / sorting ---------- */
  function highlight(text, q) {
    if (!q) return esc(text);
    const i = text.toLowerCase().indexOf(q);
    if (i < 0) return esc(text);
    return `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
  }

  function apply() {
    const q = search.value.trim().toLowerCase();
    const sort = sortSelect.value;
    const ordered = [...docs].sort((a, b) => {
      if (sort === 'za') return b.title.localeCompare(a.title, undefined, { numeric: true });
      if (sort === 'size') return (b.size || 0) - (a.size || 0);
      return a.title.localeCompare(b.title, undefined, { numeric: true });
    });
    let count = 0;
    ordered.forEach((doc) => {
      const hay = `${doc.title} ${doc.category} ${doc.description} ${doc.name}`.toLowerCase();
      const match = (category === 'All' || doc.category === category) && (!q || hay.includes(q));
      doc.card.style.display = match ? '' : 'none';
      doc.titleEl.innerHTML = highlight(doc.title, q);
      grid.appendChild(doc.card);
      if (match) count++;
    });
    $('#documentCount').textContent = `Showing ${count} of ${docs.length} document${docs.length === 1 ? '' : 's'}`;
    const empty = $('#emptyMessage');
    empty.hidden = count !== 0;
    if (count === 0 && docs.length) {
      $('#emptyTitle').textContent = 'No documents found';
      $('#emptyText').textContent = 'Try searching with a different keyword or category.';
    }
  }

  function renderChips() {
    const counts = docs.reduce((m, d) => m.set(d.category, (m.get(d.category) || 0) + 1), new Map());
    const cats = ['All', ...[...counts.keys()].sort()];
    chips.hidden = cats.length <= 2;
    chips.innerHTML = cats.map((c) => `<button type="button" class="chip${c === category ? ' is-active' : ''}" data-cat="${esc(c)}" role="tab" aria-selected="${c === category}">${esc(c)}<sup>${c === 'All' ? docs.length : counts.get(c)}</sup></button>`).join('');
  }
  chips.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    category = chip.dataset.cat;
    $$('.chip', chips).forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', String(c === chip)); });
    apply();
  });

  /* ---------- Layout toggle ---------- */
  function setView(v) {
    grid.classList.toggle('is-list', v === 'list');
    $$('.ws-view button').forEach((b) => { const on = b.dataset.view === v; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    localStorage.setItem(VIEW_KEY, v);
  }
  $$('.ws-view button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  setView(localStorage.getItem(VIEW_KEY) || 'grid');

  /* ---------- Viewer ---------- */
  function openViewer(doc) {
    previousFocus = document.activeElement;
    $('#viewerTitle').textContent = doc.title;
    $('#externalLink').href = doc.url;
    const dl = $('#viewerDownload');
    dl.href = doc.url; dl.download = doc.name;
    frame.src = doc.url;
    viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#closeViewer').focus();
    const url = new URL(location.href); url.searchParams.set('doc', doc.file); history.replaceState(null, '', url);
  }
  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    frame.src = 'about:blank';
    document.body.style.overflow = '';
    const url = new URL(location.href); url.searchParams.delete('doc'); history.replaceState(null, '', url);
    if (previousFocus) previousFocus.focus();
  }
  $('#closeViewer').addEventListener('click', closeViewer);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeViewer();
    if (e.key === '/' && document.activeElement !== search && viewer.hidden) { e.preventDefault(); search.focus(); }
  });

  /* ---------- Stats (animated) ---------- */
  function animateNumber(el, value, format = (n) => n) {
    const start = performance.now(), dur = 1200;
    (function step(now) {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = format(value * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  /* ---------- Boot ---------- */
  search.addEventListener('input', apply);
  sortSelect.addEventListener('change', apply);

  load().then(({ docs: list, source }) => {
    docs = list;
    docs.forEach((d, i) => createCard(d, i));
    renderChips();
    apply();

    const totalSize = docs.reduce((s, d) => s + (d.size || 0), 0);
    animateNumber($('#statDocs'), docs.length, (n) => Math.round(n));
    animateNumber($('#statCats'), new Set(docs.map((d) => d.category)).size, (n) => Math.round(n));
    $('#statSize').textContent = totalSize ? formatSize(totalSize) : '–';

    if (!docs.length) {
      $('#emptyMessage').hidden = false;
      $('#emptyTitle').textContent = 'The library is being stocked';
      $('#emptyText').innerHTML = source === 'github'
        ? 'New documents will appear here soon. (Owner: upload PDFs into the <code>pdfs/</code> folder and they show up automatically.)'
        : 'Documents could not be listed right now. Please try again in a moment.';
    }

    const wanted = new URLSearchParams(location.search).get('doc');
    if (wanted) { const d = docs.find((x) => x.file === wanted); if (d) openViewer(d); }
  });

  observeReveal();
})();
