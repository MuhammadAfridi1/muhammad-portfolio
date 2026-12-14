# muhammadsaadafridi.me

Personal portfolio of **Muhammad Saad Afridi**: developer, Computer Science student and founder of [SAMUFORGE](https://samuforge.com).

Static site (HTML, CSS and vanilla JS) with no build step and no database. Hosted on GitHub Pages with the custom domain in `CNAME`.

## Structure

```
index.html            Home page (sections are rendered from data/portfolio.js)
research.html         Workspace: document library
data/
  portfolio.js        ← edit content here: profile, projects, experience, skills, certificates…
  documents.js        Workspace settings + optional titles/categories for documents
assets/
  css/style.css       All styles, colour palettes and light/dark themes
  js/main.js          Home page: theme, palettes, sections, physics skills, modals, assistant
  js/weather.js       Weather effects (rain, sun, snow, leaves)
  js/buddy.js         The rain buddy who needs an umbrella
  js/library.js       Lists /pdfs from GitHub (no database)
  js/workspace.js     Workspace page: search, categories, viewer
  js/vendor/          Matter.js (physics)
images/               Photos, logos, certificates
certificates/         Certificate PDFs
pdfs/                 Workspace documents (drop PDFs here)
CNAME                 Custom domain for GitHub Pages
```

## Common updates

| I want to…              | Do this |
|-------------------------|---------|
| Add a PDF to Workspace  | Upload it to `pdfs/` (sub-folder = category). Done. |
| Rename a PDF's title    | Add `{ file: 'pdfs/x.pdf', title: '…' }` in `data/documents.js` |
| Add a project           | Copy a block in `PROJECTS` in `data/portfolio.js` |
| Add a certificate       | Put the image in `images/`, add a line to `CERTIFICATES` |
| Add a job / role        | Add an entry to `TIMELINE` |
| Change the photo        | Replace `images/profile.webp` |

Keyboard: <kbd>/</kbd> focuses search on the Workspace page.
