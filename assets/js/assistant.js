/* =====================================================================
   assistant.js — Portfolio assistant
   A small chat widget that answers questions about Saad from
   data/site-data.js. Runs entirely in the browser: no server, no API key.
   To change what it says, edit site-data.js (or the INTENTS below).
   ===================================================================== */
(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const P = DATA.profile;
  const first = 'Saad';
  const STORE = 'assistant-chat-v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tiny helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s.+#]/g, ' ').replace(/\s+/g, ' ').trim();
  const list = (arr) => arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`;
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const mail = `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`;
  const projectBtn = (p) => `<button type="button" class="asst-link" data-project="${esc(p.id)}">${esc(p.title)}</button>`;
  const allSkills = [...new Set(DATA.skills.flatMap((g) => g.items))];

  /* ---------- answers ---------- */
  const INTENTS = [
    {
      id: 'greet', chip: null,
      words: ['hi', 'hello', 'hey', 'salam', 'assalam', 'aoa', 'good morning', 'good evening'],
      answer: () => `Hi! I can tell you about ${first}'s projects, experience, skills, education, certifications, services or how to get in touch. What would you like to know?`
    },
    {
      id: 'about', chip: 'About',
      words: ['about', 'who', 'yourself', 'introduce', 'background', 'bio', 'saad', 'afridi', 'tell me', 'summary'],
      answer: () => `${esc(P.name)} is a software developer and Computer Science student at University of the People, based in ${esc(P.location)}. He founded ${link('https://samuforge.com', 'SAMUFORGE')}, a small software studio, and works across ${list(['full-stack web (MERN)', 'Java and Android', 'Python and data analysis'])}. He speaks English, Urdu, Pashto and German.`
    },
    {
      id: 'projects', chip: 'Projects',
      words: ['project', 'projects', 'work', 'portfolio', 'built', 'build', 'made', 'apps', 'app'],
      answer: () => `${first} has ${DATA.projects.length} featured projects. Tap one to open its details:<div class="asst-pills">${DATA.projects.map(projectBtn).join('')}</div>`
    },
    {
      id: 'samuforge', chip: 'SAMUFORGE',
      words: ['samuforge', 'startup', 'company', 'studio', 'founder', 'business', 'ceo'],
      answer: () => {
        const x = DATA.experience.find((e) => /samuforge/i.test(e.org)) || {};
        return `${first} is the founder and CEO of ${link('https://samuforge.com', 'SAMUFORGE')} (${esc(x.period || '2026 — Present')}). ${esc(x.summary || '')}${x.points && x.points.length ? `<ul>${x.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`;
      }
    },
    {
      id: 'experience', chip: 'Experience',
      words: ['experience', 'job', 'jobs', 'worked', 'career', 'teacher', 'teaching', 'role', 'roles', 'employment', 'barki', 'tutor'],
      answer: () => `Here is ${first}'s experience:<ul>${DATA.experience.map((e) => `<li><strong>${esc(e.role)}</strong>, ${esc(e.org)}${e.period ? ` <span class="asst-muted">(${esc(e.period)})</span>` : ''}</li>`).join('')}</ul>`
    },
    {
      id: 'skills', chip: 'Skills',
      words: ['skill', 'skills', 'stack', 'tech', 'technologies', 'tools', 'languages', 'language', 'know', 'expertise'],
      answer: () => `${DATA.skills.map((g) => `<strong>${esc(g.group)}:</strong> ${esc(list(g.items))}.`).join(' ')}`
    },
    {
      id: 'education', chip: 'Education',
      words: ['education', 'study', 'studies', 'university', 'degree', 'college', 'school', 'student', 'uopeople', 'bachelor'],
      answer: () => `<ul>${DATA.education.map((e) => `<li><strong>${esc(e.title)}</strong>, ${esc(e.place)} <span class="asst-muted">(${esc(e.period)})</span></li>`).join('')}</ul>`
    },
    {
      id: 'certs', chip: 'Certifications',
      words: ['certificate', 'certificates', 'certification', 'certifications', 'course', 'courses', 'coursera', 'edx', 'certified'],
      answer: () => {
        const c = DATA.certifications;
        return `${first} holds ${c.length} certifications, including ${esc(list(c.slice(0, 4).map((x) => x.title)))}. ${anchor('#certifications', 'See them all')}.`;
      }
    },
    {
      id: 'services', chip: 'Services',
      words: ['service', 'services', 'hire', 'hiring', 'freelance', 'offer', 'help me', 'price', 'pricing', 'cost', 'quote'],
      answer: () => `${first} can help with ${esc(list(DATA.services.map((s) => s.title.toLowerCase())))}. For studio projects, email <a href="mailto:contact@samuforge.com">contact@samuforge.com</a> or visit ${link('https://samuforge.com', 'samuforge.com')}.`
    },
    {
      id: 'contact', chip: 'Contact',
      words: ['contact', 'email', 'mail', 'reach', 'touch', 'message', 'connect', 'social', 'instagram', 'github', 'phone', 'whatsapp'],
      answer: () => `You can email ${first} at ${mail}, or use the ${anchor('#contact', 'contact section')} at the end of the page. For studio projects, reach SAMUFORGE at <a href="mailto:contact@samuforge.com">contact@samuforge.com</a>. He is also on ${list(P.socials.map((s) => link(s.url, s.label)))}.`
    },
    {
      id: 'location', chip: null,
      words: ['where', 'location', 'based', 'live', 'city', 'country', 'from', 'pakistan', 'peshawar', 'remote', 'timezone', 'time zone'],
      answer: () => `${first} is based in ${esc(P.location)} (Pakistan Standard Time, UTC+5).`
    },
    {
      id: 'available', chip: null,
      words: ['available', 'availability', 'open to', 'internship', 'opportunity', 'opportunities', 'collaborate', 'collaboration'],
      answer: () => `${first} is open to opportunities, collaborations and conversations about technology. The quickest way to reach him is ${mail}.`
    },
    {
      id: 'workspace', chip: 'Workspace',
      words: ['workspace', 'research', 'paper', 'papers', 'pdf', 'pdfs', 'documents', 'notes', 'library'],
      answer: () => `${first} keeps his documents and research notes in the ${anchor('research.html', 'Workspace')}, where you can search, preview and download them.`
    },
    {
      id: 'thanks', chip: null,
      words: ['thanks', 'thank you', 'thx', 'great', 'awesome', 'nice', 'cool', 'ok', 'okay', 'bye'],
      answer: () => `You're welcome! Anything else you'd like to know?`
    }
  ];

  function anchor(href, label) {
    return `<a href="${esc(href)}" data-close>${esc(label)}</a>`;
  }

  /* A question that names a specific project, skill or certificate gets a specific answer. */
  function specific(q) {
    const words = q.split(' ');

    // project by name or keyword
    for (const p of DATA.projects) {
      const keys = [p.id.replace(/-/g, ' '), p.title.toLowerCase(), ...p.title.toLowerCase().split(' ').filter((w) => w.length > 4)];
      if (keys.some((k) => q.includes(k))) {
        return `<strong>${esc(p.title)}</strong> <span class="asst-muted">(${esc(p.category)} · ${esc(p.year)})</span><br>${esc(p.summary)}<br><span class="asst-muted">Built with ${esc(list(p.stack))}.</span><div class="asst-pills">${projectBtn(p)}${(p.links || []).slice(0, 1).map((l) => link(l.url, l.label)).join('')}</div>`;
      }
    }

    // "do you know react?" / "python"
    const skill = allSkills.find((s) => {
      const k = norm(s);
      return k.length > 1 ? (` ${q} `).includes(` ${k} `) : words.includes(k) && /\b(know|use|skill|language|code)\b/.test(q);
    });
    if (skill) {
      const used = DATA.projects.filter((p) => p.stack.some((t) => norm(t) === norm(skill)));
      return `Yes, ${first} works with <strong>${esc(skill)}</strong>.${used.length ? ` He used it in ${list(used.map(projectBtn))}.` : ''}`;
    }

    // certificate by keyword
    const cert = DATA.certifications.find((c) => norm(c.title).split(' ').filter((w) => w.length > 4).some((w) => words.includes(w)));
    if (cert && /cert|course|ielts|google|duke|korean|python|android|ai|github/.test(q)) {
      return `Yes: <strong>${esc(cert.title)}</strong>, from ${esc(cert.issuer)}. ${anchor('#certifications', 'View certificates')}.`;
    }
    return null;
  }

  function reply(text) {
    const q = norm(text);
    if (!q) return null;
    const exact = INTENTS.find((i) => i.chip && norm(i.chip) === q);
    if (exact) return exact.answer();

    const hit = specific(q);
    if (hit) return hit;

    let best = null; let score = 0;
    for (const intent of INTENTS) {
      let s = 0;
      for (const w of intent.words) {
        if (w.includes(' ') ? q.includes(w) : (` ${q} `).includes(` ${w} `) || (w.length > 5 && q.includes(w))) s += w.length > 3 ? 2 : 1;
      }
      if (s > score) { score = s; best = intent; }
    }
    if (best) return best.answer();
    return `I'm not sure about that one. I can answer questions about ${first}'s <strong>projects, experience, skills, education, certifications, services</strong> or <strong>contact</strong>. For anything else, email ${mail}.`;
  }

  /* ---------- UI ---------- */
  const avatar = 'images/profile.webp';
  const root = document.createElement('div');
  root.className = 'asst';
  root.innerHTML = `
    <section class="asst-panel" id="asstPanel" role="dialog" aria-modal="false" aria-labelledby="asstTitle" hidden>
      <header class="asst-head">
        <img class="asst-avatar" src="${avatar}" alt="" width="40" height="40">
        <div class="asst-head-text">
          <strong id="asstTitle">Portfolio assistant</strong>
          <span>Ask about ${first}'s work</span>
        </div>
        <button type="button" class="asst-icon-btn asst-close" aria-label="Close assistant">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </header>
      <div class="asst-log" id="asstLog" role="log" aria-live="polite"></div>
      <div class="asst-chips" id="asstChips" role="group" aria-label="Suggested questions">
        ${INTENTS.filter((i) => i.chip).map((i) => `<button type="button" class="asst-chip">${esc(i.chip)}</button>`).join('')}
      </div>
      <form class="asst-form" id="asstForm" autocomplete="off">
        <input id="asstInput" type="text" placeholder="Type a question..." aria-label="Ask a question" maxlength="200" enterkeyhint="send">
        <button type="submit" class="asst-send" aria-label="Send">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.99.99 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" fill="currentColor"/></svg>
        </button>
      </form>
    </section>
    <button type="button" class="asst-fab" id="asstFab" aria-label="Open portfolio assistant" aria-expanded="false" aria-controls="asstPanel" data-cursor="Ask">
      <svg class="asst-fab-chat" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v8a2.5 2.5 0 01-2.5 2.5H9l-4.2 3.6A.5.5 0 014 19.2V5.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 8.5h8M8 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <svg class="asst-fab-close" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
      <span class="asst-fab-ping" aria-hidden="true"></span>
    </button>`;
  document.body.appendChild(root);

  const panel = root.querySelector('#asstPanel');
  const fab = root.querySelector('#asstFab');
  const log = root.querySelector('#asstLog');
  const form = root.querySelector('#asstForm');
  const input = root.querySelector('#asstInput');
  const chips = root.querySelector('#asstChips');

  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE)) || []; } catch (e) { history = []; }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-40))); } catch (e) { /* storage full or blocked */ } };

  function bubble(who, html, animate) {
    const el = document.createElement('div');
    el.className = `asst-msg asst-${who}${animate && !reduceMotion ? ' is-new' : ''}`;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function ask(text) {
    const clean = String(text).trim().slice(0, 200);
    if (!clean) return;
    bubble('user', esc(clean), true);
    history.push({ who: 'user', html: esc(clean) });
    const answer = reply(clean);
    const typing = bubble('bot', '<span class="asst-dots"><i></i><i></i><i></i></span>', true);
    typing.classList.add('is-typing');
    setTimeout(() => {
      typing.classList.remove('is-typing');
      typing.innerHTML = answer;
      log.scrollTop = log.scrollHeight;
      history.push({ who: 'bot', html: answer });
      save();
    }, reduceMotion ? 0 : 380 + Math.min(500, answer.length));
  }

  function greet() {
    if (history.length) { history.forEach((m) => bubble(m.who, m.html, false)); return; }
    const hello = `Hi, I'm ${first}'s portfolio assistant. Ask me about his projects, experience, skills or how to contact him, or tap a topic below.`;
    bubble('bot', hello, true);
    history.push({ who: 'bot', html: hello });
    save();
  }

  let greeted = false;
  function open() {
    panel.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-open'));
    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', 'Close portfolio assistant');
    if (!greeted) { greeted = true; greet(); }
    try { localStorage.setItem('assistant-seen', '1'); } catch (e) { /* ignore */ }
    root.classList.add('is-seen');
    // Do not pop the keyboard open on phones
    if (window.matchMedia('(pointer: fine)').matches) setTimeout(() => input.focus(), 150);
  }
  function close() {
    root.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', 'Open portfolio assistant');
    setTimeout(() => { if (!root.classList.contains('is-open')) panel.hidden = true; }, reduceMotion ? 0 : 260);
  }
  const isOpen = () => root.classList.contains('is-open');

  try { if (localStorage.getItem('assistant-seen')) root.classList.add('is-seen'); } catch (e) { /* ignore */ }

  fab.addEventListener('click', () => (isOpen() ? close() : open()));
  root.querySelector('.asst-close').addEventListener('click', () => { close(); fab.focus(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  chips.addEventListener('click', (e) => { const c = e.target.closest('.asst-chip'); if (c) ask(c.textContent); });

  // Horizontal wheel scrolling for the chip row on desktop
  chips.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { chips.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });

  log.addEventListener('click', (e) => {
    const pb = e.target.closest('[data-project]');
    if (pb) {
      const p = DATA.projects.find((x) => x.id === pb.dataset.project);
      if (p && window.Portfolio && window.Portfolio.openProject) {
        if (window.matchMedia('(max-width: 680px)').matches) close();
        window.Portfolio.openProject(p);
      }
      return;
    }
    if (e.target.closest('a[data-close]') && window.matchMedia('(max-width: 680px)').matches) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen() && !document.querySelector('.modal:not([hidden]), .palette:not([hidden])')) { close(); fab.focus(); }
  });
})();
