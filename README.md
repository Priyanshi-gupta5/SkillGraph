# SkillGraph

Find the missing skills between you and your dream job. Paste your resume, choose a target tech role, and view your matched skills, interactive SVG skill dependency graph, and ordered learning roadmap with estimated hours and proof-of-work projects.

## Files

- `index.html` — Semantic HTML, SEO/Open Graph meta tags, and theme bootstrap
- `styles.css` — Light/dark color system, responsive layout, SVG & roadmap styling
- `app.js` — Resume keyword-alias matching, dependency graph layout, roadmap ordering, and `localStorage` persistence
- `favicon.svg` & `site.webmanifest` — App icon and web manifest
- `.github/workflows/deploy-pages.yml` — Automatic GitHub Pages deployment on push to `main`

## Local Preview

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.
