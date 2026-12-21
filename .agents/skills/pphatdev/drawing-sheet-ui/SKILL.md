---
name: drawing-sheet-ui
description: >-
  Load this skill when designing, building, restyling or reviewing a web UI in the "technical
  drawing sheet" style, with square hairline frames, corner brackets, dashed title strips, mono
  uppercase labels, a dot-matrix display face and one teal-green accent, dark-first with a light
  mirror. Fits dashboards, admin and control panels, monitoring tools, settings pages and sign-in
  screens, in any stack (plain HTML/CSS/JS, server templates, React, Vue, Svelte, web components).
  Ships a ready stylesheet, behaviour script, self-hosted fonts and a starter page, so pages are
  composed from existing classes instead of re-deriving the design.
user-invocable: true
---

# Drawing-sheet UI

Square hairline frames, corner brackets, dashed title strips, mono uppercase labels, a dot-matrix
display face, hatched empty areas, one teal-green accent; dark first, light mirrors it. Plain CSS on
semantic HTML plus a small `data-*` behaviour script. No framework, library or build step.

**The design is already implemented.** Copy the kit and write page markup. Do not re-derive or
rewrite the CSS/JS from the references, and do not read the kit files or the example's code:
they are large and you only need their class names, which are in `references/components.md`.

## Kit (`assets/`)

| File | What it is |
|---|---|
| `drawing-sheet.css` | The complete stylesheet: tokens (light, dark, OS dark), shell, every component, responsive, reduced motion |
| `drawing-sheet.js` | The behaviour contract (dialogs, confirm, toasts, theme, drawer, guards, busy) + `window.DrawingSheet` API |
| `theme.js` | Pre-paint theme script (blocking, in `<head>`) |
| `fonts/` | Bitcount Grid Double, JetBrains Mono, Plus Jakarta Sans (`.woff2`). SIL Open Font License, not MIT: keep the `OFL-*.txt` files with them |
| `favicon.svg` | Neutral favicon |
| `starter.html` | Full shell (sidebar, title strip, drawer, account menu), a sample page, an edit dialog, toasts, confirm dialog |

## Steps

1. **Copy the kit** with one shell command (no reading):
   `cp -r <skill>/assets/{drawing-sheet.css,drawing-sheet.js,theme.js,favicon.svg,fonts} <target>/`
   and `cp <skill>/assets/starter.html <target>/<page>.html` for each page. In a framework, put the
   CSS/JS/fonts where static files go and port the starter's shell into the layout component.
2. **Fill the shell**: replace `{…}` placeholders (product, tagline, section, page title, user), set
   the nav links and mark the current one `class="active" aria-current="page"`.
3. **Write the page** between the `page content` markers. Pick a pattern, then look up only the
   components it needs (see *Looking things up*):

   | Page | Pattern |
   |---|---|
   | Overview | `.stats` → `.dash-cols`: `.stack` (hero card `.panel.now`, live table) + side `.panel` with `.items` |
   | List | page head with Add → `.panel` + table + row actions + Add/Edit `dialog` + empty state |
   | One thing | page head with badge → `.grid.cols-2`: facts (`dl.kv`, meters) + `.stack` of control panels → `.panel.danger` last |
   | Settings | `.panel` forms with `.form-grid`, or `.settings-sheet` with numbered `.setting` rows |
   | Sign in / error | `.login-wrap` > `.panel.login` with `.sheet-strip` (no shell) |

4. **Wire actions** in your own script (load after `drawing-sheet.js`):
   `DrawingSheet.actions["save-item"] = (form) => { …; DrawingSheet.toast("item-01 was saved."); }`
   for `<form data-action="save-item">` / `<button data-action="…">`. Return `{ error: true }` after a
   bad toast to keep a dialog open. Confirms (`data-confirm`), dialogs (`data-open`/`data-fill`),
   typed guards (`data-expected`), select-all, theme and drawer need no code.
5. **Verify**: serve over HTTP (not `file://`), view dark + light + a ≤ 860px width, click each action,
   and check the console has no errors.

## Looking things up (read sections, not files)

Find a heading with `grep -n "^## \|^### " <file>`, then read just that section (offset/limit).

| Need | Where |
|---|---|
| Markup for a component | `references/components.md`, `## <Component>` |
| Behaviour attributes and JS API | `references/components.md`, `## Behaviour contract` (+ header comment of `assets/drawing-sheet.js`) |
| Exact sizes, states, spacing, layout, motion | `references/design.md` (contents list at the top) |
| Token values, status color recipe, don'ts | `references/tokens.md` |
| What a finished app looks like | one or two images in `examples/cold-storage-monitor/screenshots/` (only if unsure) |

Only when **adding a new component** that the kit lacks: read `design.md` §1 (principles), §3 (color
use) and §4 (spacing), then add scoped CSS in a separate file using the tokens.

## Rules for anything you write

- Square (`border-radius: 0`), 1px hairlines; outer frames solid, inner divisions dashed.
- Colors only via tokens: `hsl(var(--primary))`, `hsl(var(--border) / .5)`. Teal = active/live/ok/focus,
  amber = attention, red = failure/destructive. No new hues.
- Display face for titles and big values, mono uppercase for labels/buttons/badges/data, sans for prose.
- No inline `<script>`, `on*=` or `style=`; no CDN assets (keeps a strict CSP working).
- Labels on every control, `aria-hidden` on decoration, `aria-live` on updating regions.
- Copy: sentence case in markup (CSS uppercases); buttons are verbs (*Save item*); confirms are full
  questions naming the target (*"Remove fr-01? Its history is kept."*); toasts say what happened and
  what it means; empty values show `—`; secrets are never prefilled (*"leave blank to keep"*).
- Don't type CSS-drawn marks: `//`, nav numbers, readout letters, the `h1` period. Setting-row
  numbers (`01`, `02`) are typed.

## Checklist

- [ ] Kit copied, not rewritten; fonts load; theme applied before paint
- [ ] Only kit classes, or new CSS that is scoped and token-based
- [ ] Dark, light and ≤ 860px look right; reduced motion respected
- [ ] Every action wired: toast on result, confirm on destructive, typed guard in danger zones
- [ ] Copy and accessibility rules above; no inline script/style; console clean
