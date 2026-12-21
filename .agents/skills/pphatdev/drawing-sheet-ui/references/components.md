# Component catalogue

Plain, semantic HTML for every component. No framework, template language or library is assumed:
render the same elements and classes from whatever you use (static HTML, server templates, JSX,
Vue/Svelte templates, web components). Visual specs are in [design.md](design.md); behaviours are
the `data-*` contract in [§ Behaviour contract](#behaviour-contract) at the end.

`{name}`-style braces below mark placeholder content, not a template syntax.

## Page head

```html
<div class="page-head">
  <h1>{Item name}</h1>
  <span class="badge online">online</span>
  <span class="muted mono">10.0.0.12:4370</span>
  <div class="actions">
    <a class="button" href="#item/x/log">Secondary link</a>
    <button type="button" class="primary">Main action</button>
  </div>
</div>
```

The `h1` gets its teal period from CSS. `.actions` pushes right and wraps on small screens.

## Panel (sheet)

```html
<section class="panel">
  <h2>Title <button type="button" class="small primary" data-open="item-dialog">Add</button></h2>
  <p>Content…</p>
</section>
```

- First `<h2>` = dashed title strip with `//`. A trailing button floats right.
- `.panel.danger` = red frame, brackets and strip (danger zone).
- A `<form class="panel">` is fine: the sheet can be the form.
- A `.table-wrap` right after the `h2` bleeds to the panel edges.
- `.mt` adds 16px between stacked panels.

## Layout helpers

```html
<div class="grid cols-2">
  <section class="panel">…</section>
  <div class="stack"><section class="panel">…</section><section class="panel">…</section></div>
</div>

<div class="row"><input aria-label="Query"><select aria-label="Scope">…</select><button type="button">Go</button></div>

<form class="filters">
  <div class="field"><label for="f-from">From</label><input id="f-from" type="date" name="from"></div>
  <div class="field"><label for="f-to">To</label><input id="f-to" type="date" name="to"></div>
  <button type="submit">Apply</button>
</form>
```

## Readouts (stats)

```html
<div class="stats">
  <div class="stat"><div class="value">3 / 4</div><div class="label">Items online</div></div>
  <div class="stat"><div class="value">128</div><div class="label">Queue</div></div>
  <div class="stat"><div class="value"><span class="badge ok">running</span></div><div class="label">Automation</div></div>
</div>
```

Value comes first in the markup and shows under the label. Cells are lettered A, B, C by CSS.
`.value.value-sm` for long values, `.value.is-bad` for a red number.

## Key / value

```html
<dl class="kv">
  <dt>Serial</dt><dd class="mono">AB12-3456</dd>
  <dt>Firmware</dt><dd>—</dd>
</dl>
```

`dl.kv.small` is quieter. Dense, multi-column variant: `dl.fields` / `dl.fields.cols-2`.

## Meter

```html
<div class="meter">
  <div class="meter-top"><span>Capacity</span><span class="mono"><strong>812</strong> / 1000</span></div>
  <progress class="bar" max="100" value="81.2" aria-label="Capacity 81% used"></progress>
</div>
```

Add `.high` to the `progress` above 85%. Native `<progress>` means no inline width styles.

## Badge, chip, tags

```html
<span class="badge online">online</span>         <!-- teal, pulsing dot -->
<span class="badge offline">offline</span>       <!-- red -->
<span class="badge connecting">connecting</span> <!-- amber, fast pulse (also .starting) -->
<span class="badge ok">ok</span> <span class="badge bad">error</span> <span class="badge warn">paused</span>
<span class="badge plain">disabled</span>        <!-- no dot; combine: "badge plain warn" -->
<span class="chip">1042 <button type="button" aria-label="Remove 1042">×</button></span>
<span class="group">system</span> <span class="group group-accent">item</span>
<span class="role role-admin">admin</span> <span class="role">viewer</span>
```

Map a state string straight to the class (`badge {state}`) so the states stay in one vocabulary:
`online | offline | connecting | starting | ok | bad | warn`.

## Table

```html
<div class="table-wrap"><table>
  <thead><tr><th>Name</th><th>Address</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead>
  <tbody>
    <tr>
      <td><strong>fr-01</strong></td>
      <td class="mono">10.0.0.12:4370</td>
      <td><span class="badge online">online</span></td>
      <td class="actions">
        <button type="button" class="small">Test <span class="spinner" hidden></span></button>
        <button type="button" class="small ghost-danger" data-confirm="Remove fr-01? Its history is kept.">Remove</button>
      </td>
    </tr>
    <!-- when there are no rows: -->
    <tr><td colspan="4" class="empty">No items yet.</td></tr>
  </tbody>
</table></div>
<div class="table-foot"><span>12 rows</span><span>Updated 10:42:07</span></div>
```

Sticky mono header, hovered row gets a teal left edge. Rows added live get `class="new-row"` (teal flash).
Paging: `<div class="pager"><button class="small">← Newer</button><span class="muted">Page 2</span><button class="small">Older →</button></div>`.

## Forms

```html
<form class="panel" data-action="save-settings">
  <h2>Sync</h2>
  <div class="form-grid">
    <div class="field wide"><label for="s-start">Start from</label><input id="s-start" name="start" class="mono"></div>
    <div class="field"><label for="s-int">Interval (s)</label><input id="s-int" type="number" name="interval" min="1"></div>
    <div class="field"><label for="s-mode">Mode</label><select id="s-mode" name="mode"><option value="live">live</option><option value="poll">poll</option></select></div>
    <div class="field"><label for="s-key">API key (set)</label><input id="s-key" name="key" type="password" autocomplete="off" placeholder="leave blank to keep"></div>
    <label class="check wide"><input type="checkbox" name="lock"> Sentence-case explanation of the option</label>
  </div>
  <button class="primary mt" type="submit">Save sync settings</button>
</form>
```

Inputs, selects, checkboxes, date pickers, number fields, read-only/disabled (dashed),
`:user-invalid` (red) and autofill are styled at element level. Don't build custom select or checkbox widgets.

### Settings sheet (description left, form right)

```html
<div class="panel settings-sheet">
  <h2>Settings</h2>
  <section class="setting">
    <header class="setting-info"><span class="setting-no">01</span>
      <div><h3>Password</h3><p>At least 10 characters. Changing it signs out your other sessions.</p></div></header>
    <form class="setting-form">
      <div class="form-grid">…</div>
      <footer class="setting-foot"><span>Other devices will need to sign in again.</span><button class="primary" type="submit">Change password</button></footer>
    </form>
  </section>
</div>
```

`.setting-no` numbers (01, 02…) are typed. Only nav numbers and readout letters come from CSS counters.

## Buttons

| Markup | Look | Use |
|---|---|---|
| `<button>` / `<a class="button">` | Outline; fill wipes in from the left on hover | Default and secondary actions |
| `.primary` | Solid foreground fill | The one main action of a form or page head |
| `.danger` | Solid red | The final destructive submit |
| `.ghost-danger` | Red outline, red wipe on hover | Row-level Remove / Delete / Revoke |
| `.small` | 26px high | In tables and title strips |
| `disabled` | 40% opacity | Until a typed-name guard matches |
| `aria-busy="true"` | 60% opacity, no clicks | While its request runs (show the `.spinner` inside) |

Give every button an explicit `type`.

## Dialog (create / edit)

```html
<button type="button" class="small primary" data-open="item-dialog" data-reset data-title="Add item"
        data-fill='{"original": "", "enabled": true}'>Add item</button>
<button type="button" class="small" data-open="item-dialog" data-title="Edit fr-01"
        data-fill='{"original": "fr-01", "name": "fr-01", "enabled": true}'>Edit</button>

<dialog id="item-dialog">
  <form>
    <header><span data-title>Item</span><button type="button" class="small" data-close>Close</button></header>
    <div class="body form-grid">
      <input type="hidden" name="original">
      <div class="field"><label for="d-name">Name</label><input id="d-name" name="name" required></div>
      <label class="check"><input type="checkbox" name="enabled"> Enabled</label>
    </div>
    <footer><button type="button" data-close>Cancel</button><button class="primary" type="submit">Save item</button></footer>
  </form>
</dialog>
```

When a value inside `data-fill` comes from data, JSON-encode it (never hand-concatenate quotes).

## Confirmation and danger zone

```html
<section class="panel danger">
  <h2>Danger zone</h2>
  <p class="small muted">What happens first, and when the action is refused.</p>
  <form class="row" data-confirm="Clear all data on fr-01? This cannot be undone.">
    <input name="confirm" placeholder="type fr-01" data-expected="fr-01" aria-label="Confirm clear all data">
    <button type="submit" class="danger" disabled>Clear all data</button>
  </form>
</section>
```

One shared confirm dialog per page (once, near the end of `<body>`):

```html
<dialog id="confirm-dialog" class="confirm" aria-labelledby="confirm-title" aria-describedby="confirm-message">
  <form method="dialog">
    <header><span id="confirm-title">Confirm</span><span class="tag" aria-hidden="true">action required</span></header>
    <div class="body"><p class="confirm-mark" aria-hidden="true">?</p><p id="confirm-message"></p></div>
    <footer><button type="submit" value="cancel" data-confirm-cancel>Cancel</button><button type="submit" value="ok" class="primary" data-confirm-ok>Confirm</button></footer>
  </form>
</dialog>
```

If an action is destructive, the backend must check it again too (typed name, permission).

## Feedback

```html
<div class="banner info">Neutral guidance with <code>commands</code>.</div>
<div class="banner warn">Something is degraded.</div>
<div class="banner bad" role="alert">Something failed: reason.</div>
<div class="empty">Nothing recorded yet. <a href="#settings">Add one in Settings</a>.</div>

<div id="toasts" aria-live="polite"></div>          <!-- once, near the end of <body> -->

<!-- one toast (created by script) -->
<div class="toast" role="status">                   <!-- add .bad for an error -->
  <div class="msg"><span>✓ fr-01 was saved.</span><button type="button" data-dismiss aria-label="Dismiss">×</button></div>
  <pre>optional detail</pre>
</div>
```

## Bare pages (sign in, errors)

```html
<div class="login-wrap"><form class="panel login">
  <div class="sheet-strip" aria-hidden="true">
    <span>dwg <b>acc-001</b></span><span>sign in</span><span class="grow"></span>
    <span class="status"><span class="status-square"></span>secure</span>
  </div>
  <p class="kicker">product · control</p>
  <h1>Sign <em>in.</em></h1>
  <p class="muted">One line on what this app is for.</p>
  <div class="field"><label for="u">01 Username</label><input id="u" name="username" autocomplete="username" required></div>
  <div class="field"><label for="p">02 Password</label><input id="p" name="password" type="password" autocomplete="current-password" required></div>
  <button class="primary" type="submit">Sign in →</button>
  <div class="foot" aria-hidden="true"><span>roles · viewer / operator / admin</span><span>fields 02</span></div>
</form></div>
```

Error page: same sheet with `<p class="huge" aria-hidden="true">404</p>` above `<h1>Error <em>404.</em></h1>`.

## Dashboard columns

```html
<div class="dash-cols">                 <!-- minmax(0,1fr) | minmax(320px,400px), gap 20px; one column ≤1100px -->
  <div class="stack"> <!-- hero card, live table --> </div>
  <section class="panel"><h2>Rooms</h2><div class="items">…</div></section>
</div>
```

## Hero card (the latest event, pushed live)

```html
<section class="panel now">                              <!-- add .is-idle while nothing is arriving -->
  <h2>Latest reading</h2>
  <span class="now-scan" aria-hidden="true"></span>      <!-- scan line, visible only when .is-idle -->
  <div class="now-body" aria-live="polite">              <!-- toggle .is-new on each new event to replay -->
    <span class="now-ping" aria-hidden="true"></span>    <!-- ring animation on .is-new -->
    <div class="now-name">FR-01</div>                    <!-- display face, clamp(28px, 3vw, 44px) -->
    <div class="now-value">-24.1 °C</div>                <!-- teal; .is-bad for red -->
    <div class="now-clock">09:45:13</div>                <!-- pushed right, muted -->
  </div>
  <p class="now-meta">Room <em>FR-01</em> · setpoint <em>-24.0 °C</em> · state <em>in range</em></p>
</section>
```

Before the first event: `—` in name, value and clock, and the meta line says what it is waiting for
(*"Waiting for the first reading."*). To replay the entrance on each event, remove `.is-new`, force a
reflow (`void el.offsetWidth`), add it back. `.now-meta em` = foreground mono (not italic).

## Side item list

```html
<section class="panel">
  <h2>Rooms</h2>
  <div class="items">                                    <!-- bleeds to the panel edges: margin -16px -18px -18px -->
    <div class="item">                                   <!-- 2px teal left bar grows on hover -->
      <div class="item-head">
        <a class="item-name" href="#sensor/fr-01">FR-01</a>   <!-- display 19px; a <span> when not linkable -->
        <span class="badge ok">in range</span>                <!-- pushed right -->
      </div>
      <p class="item-addr">Blast freezer · setpoint -24.0 °C</p>  <!-- mono 12px muted -->
      <div class="meters">                               <!-- between two dashed rules -->
        <div class="meter">
          <div class="meter-top"><span>Pallets</span><span class="mono"><strong>212</strong> / 240</span></div>
          <progress class="bar high" max="100" value="88.3" aria-label="Pallets 88% used"></progress>
        </div>
      </div>
      <dl class="kv small"><dt>Now</dt><dd>-24.3 °C</dd><dt>Door</dt><dd class="bad-text">open 1 min</dd></dl>
    </div>
    <!-- more .item -->
  </div>
</section>
```

## Account drop-up (foot of the sidebar)

```html
<div class="who">
  <details class="who-menu">
    <summary class="who-trigger">
      <span class="avatar" aria-hidden="true">sk</span>
      <span class="who-id"><span class="who-name">Sokha Keo</span><span class="who-access">site · phnom penh dc</span></span>
      <span class="role role-admin">admin</span>
      <span class="caret" aria-hidden="true"></span>
    </summary>
    <div class="who-panel">                              <!-- opens upward, teal 8px brackets -->
      <div class="who-strip">signed in</div>             <!-- "//" added by CSS -->
      <a class="who-cell" href="#account">
        <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><circle cx="8" cy="5.5" r="2.5"/><path d="M3 14c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/></svg></span>
        Account<span class="go" aria-hidden="true">→</span>
      </a>
      <a class="who-cell out" href="#login">             <!-- .out = red; fills red on hover -->
        <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M9 2H3v12h6M7 8h7M11.5 5.5 14 8l-2.5 2.5"/></svg></span>
        Sign out<span class="go" aria-hidden="true">→</span>
      </a>
      <div class="theme-switch" role="group" aria-label="Theme">…</div>
    </div>
  </details>
</div>
```

Name and access line ellipsize; the caret flips when open. Sign-out that changes state on a server
should be a `<form>` with a `<button class="who-cell out" type="submit">`, not a link.

## Profile sheet

```html
<section class="panel profile">                          <!-- 2 columns: identity | facts; stacks ≤900px -->
  <div class="profile-id">                               <!-- dashed rule on its right (bottom when stacked) -->
    <span class="profile-avatar" aria-hidden="true">sk</span>   <!-- 76px, hatched, display 30px -->
    <div>
      <p class="kicker">operator</p>
      <p class="profile-name">Sokha Keo</p>              <!-- display clamp(22px, 2.4vw, 30px) -->
      <div class="profile-tags"><span class="group group-accent">admin</span><span class="group">on-call</span></div>
    </div>
  </div>
  <dl class="profile-facts">                             <!-- 2×2 grid of facts with dashed dividers -->
    <div><dt>Username</dt><dd>skeo</dd></div>
    <div><dt>Email</dt><dd>s.keo@example.com</dd></div>
    <div><dt>Last sign-in</dt><dd>2026-12-21 08:02</dd></div>
    <div><dt>Phone</dt><dd>—</dd></div>
  </dl>
</section>
```

## Theme switch

```html
<div class="theme-switch" role="group" aria-label="Theme">
  <button type="button" data-theme-set="system" aria-pressed="false"><span aria-hidden="true">◐</span>Auto</button>
  <button type="button" data-theme-set="light" aria-pressed="false"><span aria-hidden="true">☀</span>Light</button>
  <button type="button" data-theme-set="dark" aria-pressed="false"><span aria-hidden="true">☾</span>Dark</button>
</div>
```

Avatar elsewhere: `<span class="avatar" aria-hidden="true">sk</span>` (two initials, 32px).

## Links

```html
<p>Prose link: <a href="#settings">open Settings</a></p>            <!-- teal, 1px underline, dashed on hover -->
<td><a href="#sensor/fr-01">fr-01</a></td>                           <!-- in td / dd: foreground, teal + underline on hover -->
<a class="button" href="#sensors">All sensors →</a>                  <!-- a link that looks like an action -->
```

---

## Behaviour contract

All behaviour is declared with `data-*` attributes and implemented once by a small script
(event delegation on `document`). Any stack can implement it: vanilla JS, a framework's
components, or a server-driven library. What matters is the observable behaviour below.

| Attribute / hook | Behaviour |
|---|---|
| `data-open="{dialog-id}"` | Open that `<dialog>` with `showModal()`. Order: `data-reset` (form `reset()`), then `data-fill`, then `data-title` |
| `data-fill='{json}'` | Set form fields by `name`: checkbox → `checked = !!value`; `null`/missing → `""`; a select with no matching option keeps its first option |
| `data-title="{text}"` | Copy into every `[data-title]` element inside the dialog |
| `data-close` | Close the enclosing dialog |
| After a dialog's form succeeds | Close it, unless the result was an error toast (keep it open so the user can fix the input) |
| `data-confirm="{question}"` | Before the action runs, open `#confirm-dialog`: title "Confirm · {trigger label}" and OK labelled with the trigger's text (both only if under 40 chars). For a form, the trigger is its submit button. Run the action only on OK; Escape/Cancel = nothing |
| Danger confirm | If the trigger is `.danger`/`.ghost-danger` or the question matches `delete|remove|clear|power off|revoke|disable|cannot be undone`: add `.is-danger` to the dialog, give OK `.danger`, focus Cancel. Otherwise OK is `.primary` and gets focus |
| `data-expected="{text}"` | Enable the form's submit button only when the trimmed input equals the text. After success, clear the input and disable again |
| `data-toggle-all="{name}"` | Header checkbox toggles every `input[name={name}]`; row changes set it checked / unchecked / `indeterminate` |
| Toasts | Append to `#toasts`. Ok: remove after 5 s. Error (`.bad`) or with `<pre>` detail: 20 s. Build text with `textContent`, never `innerHTML` with data. `data-dismiss` removes one now. Network failures raise an error toast |
| `data-theme-set="system|light|dark"` | Light/dark: set `data-theme` on `<html>` and save `localStorage.theme`. System: remove both. Keep `aria-pressed` in sync on all switches |
| Theme before paint | A tiny blocking script in `<head>` reads `localStorage.theme` and sets `data-theme` (try/catch for blocked storage) |
| `.menu-toggle` / `[data-menu-close]` | Toggle `.menu-open` on `<html>` and `aria-expanded`; close on backdrop, ×, Escape and nav link click |
| `.who-menu` (`<details>`) | Close on outside click and Escape (focus returns to its `summary`) |
| Busy | While an action's request runs, set `aria-busy="true"` on the trigger and unhide its `.spinner` |
| Live data | New rows get `.new-row` (prepend, trim to the list limit); status badges swap class + text in place |

### Content-Security-Policy friendly

Write markup and behaviour so a strict policy works:
`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:`. That means no
inline `<script>`, no `on*=` attributes, no `style=` attributes, no CDN fonts or libraries.
Dynamic sizes use native elements (`<progress>`, `<meter>`) or `element.style.setProperty('--var', v)` from script.
