# Example: Cold Storage Monitor

A complete, working reference app built with this design system: a control panel for temperature
sensors in warehouse freezer rooms. Plain HTML, CSS and JavaScript; no framework, library, build
step or backend. The data is simulated in the browser.

It was built by an agent that read only this skill's `SKILL.md` and `references/`, then checked in
headless Chromium (39 interaction checks, every page in dark and light, desktop and phone, no
console errors or CSP violations).

## Run it

Serve the folder over HTTP (the strict CSP meta tag does not behave reliably on `file://`):

```bash
python3 -m http.server 8000 --directory examples/cold-storage-monitor
# open http://127.0.0.1:8000/#dashboard
```

## What is in it

| File | Contents |
|---|---|
| `index.html` | App shell (sidebar, title strip, drawer, toasts, confirm and edit dialogs) and one `<template>` per page; CSP meta |
| `app.css` | The whole design system, in sections: fonts → tokens (light, dark forced, dark OS) → base → utilities → corner brackets → shell → layout → surfaces → readouts → hero card → items → kv → meter → badges → table → buttons → forms → dialogs → feedback → bare pages → motion → responsive → reduced motion |
| `app.js` | Hash router, simulated live data, and the complete behaviour contract from `references/components.md` |
| `theme.js` | Blocking pre-paint theme script |
| `favicon.svg` | Favicon in the accent and background colors |
| `fonts/` | Bitcount Grid Double, JetBrains Mono, Plus Jakarta Sans (`.woff2`, SIL Open Font License) |
| `screenshots/` | The dashboard in dark and light, the phone layout, and the sign-in page |

## Pages

| Route | Pattern it demonstrates |
|---|---|
| `#dashboard` | Readouts, hero "latest reading" card, live table with new-row flash and pause, side list of rooms with meters |
| `#sensors` | List page: table with status badges, select-all, Add/Edit dialog via `data-fill`, Remove with a danger confirm, empty state |
| `#sensor/fr-01` | One-thing page: page head with badge, `dl.kv` facts, meters, control panels, danger zone with typed-name guard |
| `#settings` | `.form-grid` panels, selects, checkboxes, a write-only secret |
| `#account` | Profile sheet, settings sheet with numbered rows, theme switch |
| `#login`, unknown route | Bare dot-grid pages: sign-in sheet and the 404 sheet |

## Screenshots

| Dashboard, dark | Dashboard, light |
|---|---|
| ![](screenshots/dark-dashboard.jpg) | ![](screenshots/light-dashboard.jpg) |

| Phone, dark | Sign in, light |
|---|---|
| ![](screenshots/dark-phone-dashboard.png) | ![](screenshots/light-login.png) |

## Using it

- For new work, copy the kit in `../../assets/`, not this app's files: `app.js` and `index.html`
  contain this app's router and sample data, and reading them costs ~15k tokens for nothing.
  Look at a screenshot or two instead if you need to see the target.

- Treat it as a reference for how the rules combine on real pages. Its class names match
  `references/components.md`, so markup from either place fits the same stylesheet.
- The domain (rooms, sensors, temperatures) is sample content. Keep the structure and replace the content.
- If this app and the references disagree, the references win.
