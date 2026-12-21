# Design specification

The full visual spec of the "technical drawing sheet" system: principles, fonts, color use,
layout and shell, every component's measurements, states, motion, icons and themes. It is plain
CSS and semantic HTML: no framework, library or build step is assumed. Together with
[tokens.md](tokens.md) and [components.md](components.md) it is enough to rebuild the look in any
stack (static HTML, server templates, React/Vue/Svelte, web components). Class names are the
contract; how a stack renders them (`class` vs `className`, templates vs components) is up to it.

Contents: 1 Principles · 2 Typography · 3 Color use · 4 Spacing & sizing · 5 Layout & shell ·
6 Surfaces · 7 Components · 8 Forms · 9 Feedback · 10 Motion · 11 Icons & glyphs ·
12 Themes · 13 Responsive · 14 Utilities

---

## 1. Principles

1. **A drawing sheet, not a card UI.** Everything is a framed region on a sheet: square,
   1px hairlines, corner brackets at the outer corners, dashed construction lines inside.
2. **Labels are annotations.** Small, mono, uppercase, widely tracked, muted. Content is
   larger and plainer; the most important values use the dot-matrix display face.
3. **One accent, used for meaning.** Teal-green `--primary` = active, live, focus, "ok".
   Amber = waiting/attention. Red = failure/destruction. Nothing else is colored.
4. **Quiet until touched.** Hover and focus reveal a 2px primary edge, a fill wipe or a
   brighter border. Nothing glows or bounces; motion is short and eased out.
5. **Dense but legible.** Tabular numbers everywhere, mono for data, generous line height
   (1.55) for prose, 34px controls.
6. **Dark first.** Dark is the primary theme; light mirrors it with the same structure.

## 2. Typography

### Faces

```css
--font-display: "Bitcount Grid Double", "JetBrains Mono", ui-monospace, monospace;
--font-mono:    "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
--font-sans:    "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
```

Self-hosted, variable weight, `font-display: swap`:

```css
@font-face { font-family: "Bitcount Grid Double"; src: url("fonts/bitcount-grid-double.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
@font-face { font-family: "JetBrains Mono";       src: url("fonts/jetbrains-mono.woff2") format("woff2");       font-weight: 100 800; font-display: swap; }
@font-face { font-family: "Plus Jakarta Sans";    src: url("fonts/plus-jakarta-sans.woff2") format("woff2");    font-weight: 200 800; font-display: swap; }
```

Preload the mono and display files in `<head>` (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).
Without Bitcount the display face falls back to mono: the layout holds, the dot-matrix character is lost.

### Roles

| Role | Spec | Where |
|---|---|---|
| Body | sans 14px / 1.55, `tabular-nums`, antialiased | Paragraphs, table cells, descriptions |
| Page title `h1` | display 400, uppercase, `clamp(1.6rem, 3.4vw, 2.5rem)` / 1.05, `.01em` | Page head, login, error |
| Section `h2` | mono 500 11px uppercase `.2em`, muted, `margin: 0 0 12px` | Panel title strips |
| Sub-heading `h3` | sans 600 14px | Setting rows |
| Label | mono 10px uppercase `.16em`, muted, `margin-bottom: 6px` | `label`, `th`, `dt` |
| Kicker | mono 11px uppercase `.2em`, muted, `//` prefix | Above the `h1` |
| Button | mono 500 11px / 1 uppercase `.14em` | All buttons |
| Badge | mono 500 10px / 1 uppercase `.14em` | Status |
| Data | mono 12.5–13px | IDs, IPs, timestamps, inputs, `dd` |
| Big value | display 400 30px / 1 uppercase | Stat readouts |
| Name / clock | display 400 19px (cards) to `clamp(28px, 3vw, 44px)` (hero card) | Item names, the hero value (latest name, clock) |
| Micro meta | mono 500 9–9.5px uppercase `.14–.18em` | Strips, role tags, sub-labels |

Weights: 400 display, 500 mono labels, 600 headings/`strong` names (`strong` is 650).
Never use italics: `em` is restyled as teal (`h1 em`) or plain mono (`now-meta em`).

## 3. Color use

Tokens and values are in [tokens.md](tokens.md). How each meaning maps to color:

| Meaning | Text | Border | Fill |
|---|---|---|---|
| Neutral | `--muted-foreground` | `--border` | `--card` |
| Active / live / ok / online | `--primary` | `--primary / .45` | `--accent / .7` |
| Attention (connecting, paused, check-out, drift) | `--warning` | `--warning / .45` | `--warning / .08` |
| Failure / destructive | `--destructive` | `--destructive / .45` | `--destructive / .08` |

- `.badge.ok`, `.badge.online`, ok toasts, live counters and the active nav use **`--primary`**,
  not `--success`. `--success` is defined but kept in reserve; don't introduce it for "ok".
- Hover fills: `--muted / .4–.6`. Title strips and footers: `--muted / .35`. Table head: `--muted`.
- Shadows exist only on floating layers: dialog `0 24px 60px rgb(0 0 0 / .35)`, toast
  `0 12px 32px rgb(0 0 0 / .25)`, drop-up `0 -16px 40px rgb(0 0 0 / .28)`, drawer `24px 0 60px rgb(0 0 0 / .35)`.
- Links: prose links teal with a 1px underline (`text-underline-offset: 3px`), dashed underline on
  hover. Links inside data (`td a`, `dd a`) are foreground with no underline and turn teal + underlined
  on hover/focus. Links styled as actions use `.button`. Nav and menu links follow their own component styles.
- Selection: `--primary / .2`. Page background: `--background` plus a faint top glow
  `radial-gradient(ellipse 80% 50% at 50% -10%, hsl(var(--primary) / 0.06), transparent 70%)`, `background-attachment: fixed`.

## 4. Spacing & sizing

| Thing | Value |
|---|---|
| Panel padding | 18px (title strip and footers bleed with `margin: -18px -18px 16px`) |
| Grid gap | 16px (`.grid`), 20px (dashboard columns), 14px (`.form-grid`) |
| Stack rhythm | 12px between children, 18px between stacked panels |
| Row gap | 8px (`.row`, button groups) |
| Page head | 24px below, 18px padding above its solid bottom rule |
| Control height | 34px; `.small` 26px; login submit 40px; touch targets in the drawer ~40px |
| Badge / chip height | 22px; group tag 18px |
| Table cell | 8px 12px (10px vertical on audit and live tables) |
| Corner bracket | 10px arms at `inset: -4px` (dialogs 12px at -5px, drop-up 8px at -4px) |
| Edge marker | 2px wide |
| Radius | 0 everywhere |

## 5. Layout & shell

### Structure (signed in)

```html
<body>
<div class="layout">                              <!-- grid: 248px | minmax(0,1fr) -->
  <aside class="sidebar">                         <!-- sticky, full height, right hairline, bg background/.7 + blur(6px) -->
    <div class="side-top">                         <!-- display: contents on desktop -->
      <a class="brand" href="/">
        <div class="mark"><b>./</b>Product</div>  <!-- display 22px uppercase; <b> is teal -->
        <span><i>//</i> product tagline</span>  <!-- mono 10px .2em muted; <i> teal -->
      </a>
      <span class="side-where" aria-hidden="true"><i>section</i><b>Page title</b></span>  <!-- phone only -->
      <button type="button" class="menu-toggle" aria-controls="side-drawer" aria-expanded="false" aria-label="Open menu"><span></span></button>
    </div>
    <div class="side-drawer" id="side-drawer">     <!-- display: contents on desktop -->
      <div class="drawer-head"><span>menu</span><button type="button" class="drawer-close" data-menu-close aria-label="Close menu">×</button></div>
      <nav class="nav" aria-label="Main">
        <a href="#dashboard" class="active" aria-current="page">Dashboard</a>
        <a href="#activity">Activity</a>
        <div class="label">Items</div>            <!-- group label: "//" + text + dashed rule -->
        <a href="#item/x"><span class="name">item-x</span></a>
      </nav>
      <div class="who"> <details class="who-menu"> … account drop-up … </details> </div>
    </div>
    <div class="side-backdrop" data-menu-close aria-hidden="true"></div>
  </aside>
  <main class="main">
    <div class="strip" aria-hidden="true">         <!-- sticky title strip -->
      <span>dwg <b>app-000</b></span>
      <span>section · <b>Page title</b></span>
      <span>user <b>alice</b></span>
      <span class="grow"></span>
      <span class="status"><span class="status-square"></span>system live</span>
    </div>
    <div class="content">                          <!-- max-width 1760px; padding 28px clamp(20px,3vw,56px) 0 -->
      <p class="kicker">section</p>
      <!-- page-head + page content -->
    </div>
  </main>
</div>
<div id="toasts" aria-live="polite"></div>
<dialog id="confirm-dialog" class="confirm">…</dialog>
</body>
```

### Shell parts

- **Brand**: 18px padding, dashed bottom rule. Mark in display face with a teal `./` prefix.
- **Nav link**: mono 500 11.5px uppercase `.12em`, muted; 6px 18px padding; gap 10px.
  - `::before` = number box: 24×24, 1px border, 10px, `counter(nav, decimal-leading-zero)` → `01`, `02`…
  - `::after` = 2px teal bar on the left edge, `scaleY(0)` → `.6` on hover → `1` when active.
  - Active: foreground text, `--accent / .6` fill, number box border and text teal. Mark the
    current page with `aria-current="page"` too.
  - Long names: wrap in `<span class="name">` (ellipsis, normal case).
- **Nav group label**: mono 10px `.2em` muted; `::before "//"` teal, `::after` dashed rule filling the row.
- **Account drop-up** (foot of the rail): `<details class="who-menu">` with a `summary.who-trigger`
  (avatar 32px initials, name + access line, role tag, caret) and a `.who-panel` that opens
  upward with teal 8px brackets, a `.who-strip` header ("// signed in"), `.who-cell` rows
  (38px, icon in a 1px box, `→` that slides 3px on hover; sign-out row `.who-cell.out` is red and fills red on hover),
  and the theme switch. Closes on outside click and Escape.
- **Title strip**: sticky, min 38px, dashed bottom, `--background / .8` + `blur(8px)`,
  mono 10px `.16em` muted, cells `padding: 0 16px` divided by dashed lines, `<b>` values in
  foreground. Ends with a `.status` cell holding an 8px teal `.status-square` that pulses.
  It is `aria-hidden`: decoration, not navigation.
- **Kicker**: `// section ———` (teal `//`, dashed rule up to 220px).
- **Page head**: flex, `align-items: flex-end`, wraps; `h1` gets a teal `.` via `::after`;
  badges/muted text after it sit 4px up to align with the baseline; `.actions` is `margin-left: auto`.

### Content layouts

| Pattern | CSS |
|---|---|
| Two columns | `.grid.cols-2`: `repeat(auto-fit, minmax(380px, 1fr))`, gap 16px |
| Main + side (dashboard, `.dash-cols`) | `grid-template-columns: minmax(0, 1fr) minmax(320px, 400px)`, gap 20px; one column ≤1100px |
| Cards | `.grid.cards`: `repeat(auto-fill, minmax(290px, 1fr))` in one framed, hatched grid |
| Readouts | `.stats`: `repeat(auto-fit, minmax(190px, 1fr))` (live page 160px) |
| Settings rows | `.setting`: `minmax(220px, .8fr) minmax(0, 1.6fr)`, gap 32px, 24px 18px padding; one column ≤900px |
| Form fields | `.form-grid`: `repeat(auto-fit, minmax(180px, 1fr))`, gap 14px, `.wide` = `1 / -1` |

Always `min-width: 0` on grid children that hold tables or long text.

### Bare pages (signed out, errors)

Centered on a dot grid: `.login-wrap` = full height, `place-items: center`, 24px padding,
`radial-gradient(hsl(var(--border)) 1px, transparent 1px)` at `20px 20px`. The sheet is a
`.panel.login` (`min(420px, 100%)`) whose first child is a `.sheet-strip` (the title strip in
small: mono 9.5px, dashed cells, status at the end), then kicker, `h1` with a teal `<em>`, fields
(numbered labels "01 Username"), a full-width 40px primary submit with `→`, and a dashed `.foot` strip.

## 6. Surfaces

### Panel

```css
.panel { position: relative; min-width: 0; padding: 18px; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); }
```

### Corner brackets (one pseudo-element, eight strokes)

```css
.panel::after {
  content: ""; position: absolute; inset: -4px; pointer-events: none;
  --b: hsl(var(--foreground) / 0.45); --l: 10px;
  background:
    linear-gradient(var(--b), var(--b)) top left / var(--l) 1px,
    linear-gradient(var(--b), var(--b)) top left / 1px var(--l),
    linear-gradient(var(--b), var(--b)) top right / var(--l) 1px,
    linear-gradient(var(--b), var(--b)) top right / 1px var(--l),
    linear-gradient(var(--b), var(--b)) bottom left / var(--l) 1px,
    linear-gradient(var(--b), var(--b)) bottom left / 1px var(--l),
    linear-gradient(var(--b), var(--b)) bottom right / var(--l) 1px,
    linear-gradient(var(--b), var(--b)) bottom right / 1px var(--l);
  background-repeat: no-repeat;
}
```

Recolor by setting `--b` (danger: `--destructive`; dialogs: `--primary`). The host needs
`position: relative`, and any clipping ancestor needs `overflow: visible` (dialogs set it).
Write it once with a shared selector list (`.panel::after, .stats::after, .grid.cards::after, .brackets::after`)
and add `.brackets` to any other framed element instead of copying the block.

### Title strip (a panel's first `h2`)

```css
.panel > h2:first-child {
  display: flex; align-items: center; gap: 10px; min-height: 40px;
  margin: -18px -18px 16px; padding: 8px 18px;
  border-bottom: 1px dashed hsl(var(--border)); background: hsl(var(--muted) / 0.35);
}
.panel > h2:first-child::before { content: "//"; color: hsl(var(--primary)); }
.panel > h2:first-child > button, .panel > h2:first-child > .button { margin-left: auto; }
```

### Danger panel

`.panel.danger`: border `--destructive / .6`, brackets `--destructive`, title strip red text on
`--destructive / .06`, its `//` red.

### Hatch and gaps

- Hatch: `repeating-linear-gradient(135deg, transparent 0 6px, hsl(var(--border) / .6) 6px 7px)`.
- Readouts and card grids are framed once: the container has a 1px border and `gap: 1px` over
  the hatch (+ `--background`); each cell is `--card` with `outline: 1px solid hsl(var(--border))`,
  so a short last row shows hatch instead of an empty box.

## 7. Components

### Stat readout

- `.stat`: `flex-direction: column-reverse` (markup value → label, shown label above value),
  gap 10px, padding 14px 16px 16px.
- `.stat::before`: `counter(readout, upper-alpha)` in an 18px box, top 12px right 14px, mono 9.5px muted.
- `.value`: display 30px/1 uppercase (`.value-sm` 24px, `.is-bad` red); `.label`: mono 10px `.2em` muted.

### Hero card

`.panel.now` shows the latest event large: `.now-body` is a wrapping flex row (gap 12px 24px,
bottom-aligned) of `.now-name` (display, foreground), `.now-value` (display, teal; `.is-bad` red) and
`.now-clock` (display, muted, pushed right), all `clamp(28px, 3vw, 44px)/1`. Below, `.now-meta`: mono
10px uppercase `.16em` muted over a dashed top rule, values in `em` (foreground, not italic).
`.now-body.is-new` replays `now-in` on name and value and `ring` on the 14px `.now-ping` square at the
top-left. `.now.is-idle` shows `.now-scan`: a 1px teal line with a soft glow sweeping with `scanline`.

### Item card

In `.grid.cards`: a `.panel` without its own border or brackets; a 2px teal top bar wipes in
left→right on hover (`scaleX`, `.3s var(--ease)`). Header `.top` bleeds to the edges with a dashed
bottom; the name is display 19px uppercase and turns teal on hover.

List-style item (`.items` > `.item` in a side panel; `.items` bleeds with `margin: -16px -18px -18px`; children `.item-head`, `.item-name`, `.item-addr`, `.meters`): 16px 18px padding, solid rule between items,
a 2px teal left bar that grows top→bottom on hover, name in display 19px, address line in muted mono,
meters between two dashed rules, then `dl` facts.

### Key / value

`dl.kv`: grid `max-content 1fr`, gap 6px 16px; `dt` mono 10px `.16em` muted (2px top nudge);
`dd` mono 12.5px, `overflow-wrap: anywhere`.

### Meter

```html
<div class="meter-top"><span>Users</span><span class="mono"><strong>812</strong> / 1000</span></div>
<progress class="bar" max="100" value="81.2" aria-label="Users 81% used"></progress>
```

`progress.bar`: 6px high, 1px border, `--muted` track, teal value; `.high` (over 85%) red value.
Use native `<progress>` with `max`/`value`: no inline widths needed (and `style=` is banned).

### Badge

```css
.badge { display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 8px;
  font: 500 10px/1 var(--font-mono); text-transform: uppercase; letter-spacing: .14em;
  color: hsl(var(--muted-foreground)); border: 1px solid hsl(var(--border)); background: hsl(var(--card)); }
.badge::before { content: ""; width: 6px; height: 6px; background: currentColor; }  /* square dot */
```

Variants: `online`/`ok` teal (online dot pulses 2s), `offline`/`bad` red, `connecting`/`starting`/`warn`
amber (connecting dot pulses 1s), `plain` (no dot, combinable: `badge plain warn`), `disabled` (opacity .8).

### Chip, group tag, role tag, avatar

- Chip: 22px, teal text on `--accent / .7`, teal border `/.35`, mono 11px, trailing `×` button that turns red.
- Group tag: 18px, mono 9px `.16em`, neutral border (`.group-accent` teal).
- Role tag: mono 8.5px `.14em`, 2px 5px padding (`.role-admin` teal on accent).
- Avatar: square with two initials, teal on `--accent`, 1px teal border at `.4`; large version
  (76px, display 30px) has a teal hatch.

### Table

- Wrapper `.table-wrap`: `overflow-x: auto`, 1px border. Directly after a panel's title strip it
  bleeds to the panel edges (`margin: 0 -18px`, borders removed); as the only child it fills the panel.
- `th`: sticky, mono 500 10px `.16em` muted, `--muted` fill, nowrap. `td`: 8px 12px, solid bottom rule, top-aligned.
- Row hover: `--muted / .45` fill and a 2px teal inset on the first cell.
- `td.actions`: right-aligned, nowrap, 4px between buttons. `td.empty`: hatched.
- New live row: `.new-row` → `flash` 2.4s (teal `/.18` fading out).
- Day separators (audit): a full-width row in mono 10px `.2em` on `--muted / .35` with a dashed rule.
- Failed rows: `--destructive / .04` fill + red 2px inset.
- Under a table: `.table-foot` (mono 10px counts left, actions right) or `.pager` (dashed top rule, right-aligned).

### Buttons

```css
button, .button {
  height: 34px; padding: 0 14px; gap: 8px; border: 1px solid hsl(var(--border)); border-radius: 0;
  font: 500 11px/1 var(--font-mono); text-transform: uppercase; letter-spacing: .14em; color: hsl(var(--foreground));
  background: linear-gradient(hsl(var(--foreground)), hsl(var(--foreground))) no-repeat left / 0% 100%, transparent;
  transition: background-size .3s var(--ease), color .2s, border-color .2s, opacity .15s;
}
button:hover, button:focus-visible { background-size: 100% 100%; color: hsl(var(--background)); border-color: hsl(var(--foreground)); }
```

| Variant | Rest | Hover |
|---|---|---|
| default | outline, transparent | foreground fill wipes in from the left, text inverts |
| `.primary` | solid foreground, background-colored text | opacity .85 |
| `.danger` | solid destructive, `#fff` text | opacity .85 |
| `.ghost-danger` | red text, red border `/.4` | red wipe, `#fff` text |
| `.small` | 26px, `0 9px`, 10px, `.12em` | as its variant |
| `:disabled` | opacity .4, no wipe, `not-allowed` | none |
| busy (`[aria-busy="true"]` or `.is-busy` while a request runs) | opacity .6, no pointer events | none |

Text with an arrow for forward motion: "Sign in →", "Back to dashboard →". Spinner inside:
`.spinner` = 10px square, 1px `currentColor` border with a teal top edge, spinning .9s.

### Dialog

- `dialog`: `min(580px, 94vw)`, no padding, 1px border, `--card`, big shadow, `overflow: visible`
  (so brackets show), opens with `plot` (.35s). Backdrop: `--background / .6` + `blur(3px)`.
- `dialog > form::after`: teal brackets, 12px arms at `inset: -5px`.
- `header`: 10px 18px, dashed bottom, `--muted / .35`, mono 11px `.2em`, `//` teal, Close button right.
- `.body`: 20px 18px (often also `.form-grid`). `footer`: 12px 18px, dashed top, buttons right
  (Cancel, then the primary action).

### Confirm dialog

One shared `<dialog id="confirm-dialog" class="confirm">` (460px) replacing `confirm()`:
header "Confirm · {trigger label}" with an "action required" tag, a 40px mark box (display 22px `?`)
next to the question, footer Cancel + OK. OK takes the trigger's label (if under 40 chars).
**Danger mode** (`.is-danger`, when the trigger is `.danger`/`.ghost-danger` or the question says
delete / remove / clear / power off / revoke / disable / cannot be undone): red border, red
brackets, red header, mark shows `!`, OK gets `.danger`, and focus starts on Cancel (otherwise on OK).
Escape or Cancel = no request. For a form trigger, the label comes from its submit button.

## 8. Forms

- **Label**: block, mono 10px `.16em` muted, 6px below. Numbered labels ("01 Username") on short sheets.
- **Input / select / textarea**: mono 13px, 34px high, `0 10px` padding, `--card`, 1px border, radius 0.
  - Hover: border `--foreground / .3`.
  - Focus: 1px teal outline (offset -1px), teal border, `inset 2px 0 0` teal edge + `0 0 0 3px` teal `/.12` ring.
  - Read-only / disabled: **dashed** border, `--muted / .5` fill, muted text.
  - `:user-invalid`: red border; focused → red edge and ring.
  - Placeholder: muted `/.7` (`/.45` on focus). Autofill keeps `--card` and foreground text.
  - Number: no spinners, tabular, 7em wide by default. Date/time: calendar icon at .5 opacity → 1 on hover.
  - Textarea: auto height, 8px 10px padding, vertical resize.
- **Select**: native arrow removed; a 34px cell on the right with a 1px divider and a 5px chevron
  drawn by two gradients (all token colors, so it themes); chevron and cell turn teal on hover/focus.
  Padding-right 46px. Multi/size selects drop the cell.
- **Checkbox**: 16px square, 1px `--foreground / .28` border; checked/indeterminate = teal fill with a
  `--primary-foreground` tick drawn by `clip-path` (indeterminate = a bar), scaling in over .12s;
  hover = teal border + ring. Wrap in `label.check` (inline-flex, gap 8px, sans 12.5px, normal case).
- **Secrets**: `type="password"`, `autocomplete="off"` (or `new-password`), placeholder
  "leave blank to keep", label says "(set)" / "(not set)"; never prefill.
- **Filters bar**: `.filters` = flex, wrap, `align-items: end`, gap 12px, 16px below.
- **Settings sheet row**: number box `.setting-no` (26px, teal border `/.45`, mono 10px, typed "01", "02"…),
  `h3` + muted description left, form right, `.setting-foot` with a dashed top rule, a muted
  consequence note left and the primary button right.

## 9. Feedback

| Kind | Look | Behaviour |
|---|---|---|
| Toast | fixed bottom-right (20px), stack gap 8px, max `min(460px, 92vw)`; `--card`, 1px border, shadow, 2px left bar teal (`.bad` red); mono 12.5px message starting with ✓ / ✕ and a × dismiss; optional `<pre>` detail (dashed box, max 220px scroll) | Slides in 16px from the right; ok vanishes after 5 s, red or with detail after 20 s; network errors raise a red one client-side |
| Banner | in-flow, 13px, 10px 14px 10px 16px padding, 2px left bar; `.info` teal on accent, `.warn` amber, `.bad` red | Static; `role="alert"` for errors |
| Empty | hatched, centered, 28px padding, mono 11px uppercase `.14em` muted | Says what is missing and where to add it |
| Live status | `.badge.connecting` "Connecting…" → `online` "Live" → `offline` | Updated by the event stream |
| Busy | `.badge.plain.warn` with the running operation | While a long operation runs |

## 10. Motion

`--ease: cubic-bezier(0.16, 1, 0.3, 1)` (fast start, soft stop).

```css
@keyframes pulse     { 50% { opacity: .35; } }                                       /* live dots, 2s (1s when connecting) */
@keyframes spin      { to { transform: rotate(360deg); } }                           /* spinner .9s linear */
@keyframes flash     { from { background: hsl(var(--primary) / .18); } to { background: transparent; } }  /* new row 2.4s */
@keyframes plot      { from { opacity: 0; clip-path: inset(0 0 100% 0); } to { opacity: 1; clip-path: inset(-20px); } }  /* dialog .35s; negative inset keeps brackets */
@keyframes toast-in  { from { opacity: 0; transform: translateX(16px); } }          /* .35s */
@keyframes drop-up   { from { opacity: 0; transform: translateY(6px); clip-path: inset(100% -8px -8px -8px); } to { opacity: 1; transform: none; clip-path: inset(-8px); } }  /* .28s */
@keyframes scanline  { 0%, 100% { transform: translateY(4px); } 50% { transform: translateY(90px); } }   /* idle hero card 2.4s */
@keyframes ring      { from { opacity: 1; transform: scale(.6); } to { opacity: 0; transform: scale(1.25); } }  /* new event 1.2s */
@keyframes now-in    { from { opacity: 0; transform: translateY(6px); } }           /* new value .5s */
```

Transitions: colors/borders/fills `.15s`; edge bars `.2s var(--ease)`; card top bar and drawer
`.3s–.32s var(--ease)`; button wipe `.3s var(--ease)`. Under `prefers-reduced-motion: reduce` every
animation and transition is turned off and smooth scrolling is disabled.

## 11. Icons & glyphs

- Icons are inline SVG, `viewBox="0 0 16 16"` (48 for large illustrations), rendered 13px, `fill="none"`,
  `stroke="currentColor"`, `stroke-width` 1.4–1.6, `stroke-linecap="square"` or round, `aria-hidden="true"`.
  In menus they sit in a 1px bordered box with 5px padding that turns teal on hover.
- Text glyphs in use: `//` (section marker, always teal, always from CSS), `./` (brand), `→` (forward),
  `×` (close/dismiss/remove), `✓` `✕` (toast result), `?` `!` (confirm mark), `◐ ☀ ☾` (theme), `—` (no value), `·` (separator).
- Hamburger: three 16×1.5px lines (5px apart) folding into a teal X when `aria-expanded="true"`.
- Caret: a 7px square with two borders rotated 45°, flipping to 225° when open.

## 12. Themes

- Theme is an attribute on `<html>`: `data-theme="light"` or `"dark"`; absent = follow the OS
  (`prefers-color-scheme`). With no OS preference the light values apply.
- Stored in `localStorage` key **`theme`** (`"light"` / `"dark"`; Auto removes the key).
- A tiny blocking script in `<head>` (`theme.js`, not deferred) applies it before first paint,
  wrapped in try/catch for blocked storage.
- The switch is a 3-cell grid of buttons with `data-theme-set="system|light|dark"` and `aria-pressed`;
  the pressed cell is teal on `--accent` with a 2px teal bottom inset. Glyphs ◐ Auto, ☀ Light, ☾ Dark.
- `color-scheme: light|dark` is set with the tokens so native controls and scrollbars follow.

## 13. Responsive

| Width | Change |
|---|---|
| ≤ 1100px | Dashboard side column drops under the main column |
| ≤ 900px | Profile and settings rows stack (dashed rule moves to the bottom) |
| ≤ 860px | Shell: sidebar becomes a sticky 56px top bar (brand at 17px, `// section` + page title, menu button); the rail turns into a left drawer `min(310px, 86vw)` sliding over a dimmed, blurred backdrop; page scroll locks while open; title strip hidden; content padding 20px 16px; `.grid.cols-2` one column |
| ≤ 700px | Hero card clock wraps under the name (`.now-body` is a wrapping flex row) |

Drawer: `transform: translateX(-104%)` + `visibility: hidden` when closed; `.menu-open` on `<html>`
opens it. Closes on backdrop click, × button, Escape and link click. Don't put `backdrop-filter`
on the top bar: it would make the fixed drawer size itself to the bar.

## 14. Utilities

| Class | Effect |
|---|---|
| `.muted` | muted-foreground text |
| `.small` | 12px |
| `.mono` | mono 12.5px |
| `.right` | right-aligned text |
| `.nowrap` | no wrapping |
| `.hidden` | `display: none !important` |
| `.mt` | 16px top margin |
| `.grow` | `flex: 1` inside `.row` / strips |
| `.bad-text` | red, normal case |
| `.sr-only` | visually hidden, still read by screen readers (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap`) |
| `.avatar` | 32px square, two initials, mono 600 12px uppercase, teal on `--accent`, teal border `/.4` |
| `.huge` | faint giant display number (`clamp(4rem, 14vw, 7rem)`, foreground `/.1`) |
| `code` | mono 12.5px, 1px border, `--muted / .6` fill, `1px 5px` padding |
