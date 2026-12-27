# Islam — Your Complete Islamic Companion

- **Live site:** https://drsahmad.github.io/islam/
- **Stack:** static HTML/CSS/JS PWA on GitHub Pages — no backend, no build step at deploy time. Generated files are committed.

## Architecture

```mermaid
flowchart TD
  I[index.html app shell] --> CSS[assets/app.css]
  I --> JS[js/app.js main logic]
  I --> DATA[articles.js duas.js fiqh.js hadith.js history.js names.js]
  I --> A[archive.html archive index]
  A --> D[daily-YYYY-MM-DD.html pages]
  T[templates/daily.html] --> GEN[tools/maintain.py daily]
  J[data/daily.json] --> GEN
  GEN --> D & A
  SW[sw.js versioned cache] -.precaches.-> I & CSS & JS & A
```

`index.html` used to inline all CSS and JS; they now live in
`assets/app.css` and `js/app.js` (plus `js/module-*.js` if present),
loaded at the same position and in the same order as before.

## Daily reminders

One template + one data file generate every daily page:

1. Add `daily-YYYY-MM-DD.jpg` and an entry in `data/daily.json`
   (`date`, `theme`, `image`, `status: "published"`), or simply add the
   image and a hand-written page — the builder reads existing pages too.
2. Run Actions → **Maintain site** → `daily` (or
   `python3 tools/maintain.py daily`).
3. It regenerates all `daily-*.html` from `templates/daily.html`, rebuilds
   `archive.html`, and runs the reference checks before committing.

**Missing dates are explained, not hidden.** 16 December 2026 has no
published image, so `data/daily.json` records it as `"status": "missing"`
and its page says so, instead of showing a substitute image or a 404.
Edit the template or data, never a generated daily page.

## Maintenance

Actions → **Maintain site** → `daily`, `split-index` or `check`. Checks
(local references, daily data, versioned cache) run before any commit, so
a broken change is never pushed. Bump `CACHE_VERSION` in
`tools/maintain.py` and `sw.js` together on each release; old caches are
deleted on activation.
Rollback: revert the maintenance commit (`git revert <sha>`) and push —
GitHub Pages redeploys the previous version.
