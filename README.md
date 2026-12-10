# muhammadsaadafridi.me

Personal portfolio of **Muhammad Saad Afridi**: developer, Computer Science student and founder of [SAMUFORGE](https://samuforge.com).

Static site (HTML, CSS and vanilla JS) with no build step and no database. Hosted on GitHub Pages with the custom domain in `CNAME`.

## Structure

```
index.html            Home page (sections are rendered from data/site-data.js)
research.html         Workspace: document library
data/
  site-data.js        ← edit content here: projects, experience, skills, certificates…
  documents.js        Workspace settings + optional titles/categories for documents
assets/
  css/main.css        Design system + home page
  css/workspace.css   Workspace page
  js/core.js          Shared: theme, cursor, magnetic buttons, nav, reveal, modals
  js/home.js          Home page: particles, projects, certificates, command menu
  js/library.js       Lists /pdfs from GitHub (no database)
  js/workspace.js     Workspace page: search, filters, PDF previews, viewer
images/               Photos, logos, certificates
pdfs/                 Workspace documents (drop PDFs here)
CNAME                 Custom domain for GitHub Pages
```

## Common updates

| I want to…              | Do this |
|-------------------------|---------|
| Add a PDF to Workspace  | Upload it to `pdfs/` (sub-folder = category). Done. |
| Rename a PDF's title    | Add `{ file: 'pdfs/x.pdf', title: '…' }` in `data/documents.js` |
| Add a project           | Copy a block in `projects` in `data/site-data.js` |
| Add a certificate       | Put the image in `images/`, add a line to `certifications` |
| Add a job / role        | Add an entry to `experience` |
| Change the photo        | Replace `images/profile.webp` |

Keyboard: <kbd>Ctrl</kbd>+<kbd>K</kbd> opens the command menu, and <kbd>/</kbd> focuses search on the Workspace page.
