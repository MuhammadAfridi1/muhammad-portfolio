/* =====================================================================
   library.js — database-free document discovery
   Lists the /pdfs folder of the GitHub repo through GitHub's public
   contents API (sub-folders become categories), merges it with the
   optional entries in data/documents.js, and caches the result for
   10 minutes so the API rate limit is never a problem.
   ===================================================================== */
(function () {
  'use strict';

  const CACHE_KEY = 'workspace-listing-v1';
  const CACHE_TTL = 10 * 60 * 1000;

  const config = window.WORKSPACE_CONFIG || { documents: [] };
  const gh = config.github || {};
  const ignore = new Set((config.ignore || []).map((s) => s.toLowerCase()));

  function prettyTitle(fileName) {
    const base = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return base.charAt(0).toUpperCase() + base.slice(1);
  }
  function extOf(name) { const m = /\.([^.]+)$/.exec(name); return m ? m[1].toLowerCase() : ''; }
  function encodePath(path) { return path.split('/').map(encodeURIComponent).join('/'); }

  async function listFolder(path) {
    const url = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(gh.branch || 'main')}`;
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    return res.json();
  }

  async function fetchRepoFiles() {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { time, files } = JSON.parse(cached);
        if (Date.now() - time < CACHE_TTL) return files;
      } catch (_) { /* ignore broken cache */ }
    }
    const top = await listFolder(gh.folder);
    const files = [];
    const subfolders = [];
    top.forEach((item) => {
      if (item.type === 'file') files.push({ path: item.path, name: item.name, size: item.size, category: '' });
      else if (item.type === 'dir') subfolders.push(item);
    });
    const nested = await Promise.all(subfolders.map((dir) => listFolder(dir.path).then(
      (items) => items.filter((i) => i.type === 'file').map((i) => ({ path: i.path, name: i.name, size: i.size, category: dir.name })),
      () => []
    )));
    nested.forEach((list) => files.push(...list));
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), files }));
    return files;
  }

  /** Returns { docs, source } where source is 'github' or 'manual' */
  async function load() {
    const overrides = new Map((config.documents || []).map((d) => [d.file, d]));
    let repoFiles = [];
    let source = 'github';
    try {
      if (!gh.owner || !gh.repo) throw new Error('No GitHub config');
      repoFiles = await fetchRepoFiles();
    } catch (err) {
      source = 'manual';
      console.warn('[workspace] Repo listing unavailable, using data/documents.js only.', err);
    }

    const docs = [];
    const seen = new Set();
    repoFiles.forEach((f) => {
      if (ignore.has(f.name.toLowerCase())) return;
      const o = overrides.get(f.path) || {};
      seen.add(f.path);
      docs.push({
        file: f.path,
        url: encodePath(f.path),
        name: f.name,
        ext: extOf(f.name),
        size: f.size,
        title: o.title || prettyTitle(f.name),
        category: o.category || f.category || 'General',
        description: o.description || ''
      });
    });
    (config.documents || []).forEach((o) => {
      if (!o.file || seen.has(o.file)) return;
      const name = o.file.split('/').pop();
      docs.push({
        file: o.file, url: encodePath(o.file), name, ext: extOf(name), size: null,
        title: o.title || prettyTitle(name), category: o.category || 'General', description: o.description || ''
      });
    });
    docs.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
    return { docs, source };
  }

  function formatSize(bytes) {
    if (bytes == null) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  window.Library = { load, formatSize };
})();
