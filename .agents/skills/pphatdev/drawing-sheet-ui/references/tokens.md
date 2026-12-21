# Tokens and styling rules

All tokens live in one `:root` block at the top of the stylesheet. Colors are **HSL triplets without `hsl()`**
so alpha can be applied at the use site:

```css
color: hsl(var(--primary));
background: hsl(var(--primary) / 0.12);
```

The dark values are declared twice (for `[data-theme="dark"]` and for
`prefers-color-scheme: dark` when no theme is forced). **If you change or add a token, update all
three blocks**: `:root`, `:root[data-theme="dark"]` and the `@media (prefers-color-scheme: dark)` copy.

## Color

| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | `150 20% 99%` | `212 22% 6%` | Page; text on filled foreground buttons |
| `--foreground` | `200 20% 10%` | `210 20% 96%` | Text; primary button fill; corner brackets at 45% |
| `--card` | `0 0% 100%` | `212 20% 9%` | Panels, inputs, dialogs, toasts |
| `--muted` | `160 14% 95%` | `212 16% 13%` | Table heads, title strips (35%), hovers (40–60%) |
| `--muted-foreground` | `200 8% 36%` | `212 10% 66%` | Labels, meta text, inactive icons |
| `--border` | `160 12% 88%` | `212 14% 18%` | Every hairline and hatch |
| `--primary` | `162 88% 26%` | `158 64% 52%` | The single accent: active, focus, `//`, live, **and ok** (`.badge.ok`, ok toasts) |
| `--primary-foreground` | `0 0% 100%` | `212 22% 6%` | Tick inside a checked checkbox |
| `--accent` | `156 55% 94%` | `160 40% 13%` | Tinted fill behind primary-colored items |
| `--destructive` | `0 72% 46%` | `0 72% 60%` | Offline, failed, delete, danger zone |
| `--success` | `152 76% 36%` | `152 60% 50%` | Defined but held in reserve: "ok" uses `--primary`; don't introduce a second green |
| `--warning` | `38 92% 40%` | `38 92% 56%` | Connecting, paused, check-out, clock drift |

Status recipe (badge, banner, chip all follow it): text = status color, border = status at
0.35–0.45, fill = status at 0.07–0.08 (or `--accent` at 0.6–0.7 for primary).

## Elsewhere

Typography, motion, drawing vocabulary and layout numbers are in [design.md](design.md)
(§2, §10, §6, §4–5). They are not repeated here.

## Don't

- `border-radius`, drop shadows on panels, gradients as decoration (other than the faint page glow)
- A second accent hue, or primary used for plain decoration where nothing is active/live
- Hard-coded colors, `!important` (except the existing `.hidden` and reduced-motion rules)
- Emoji in the UI chrome (the theme switch glyphs ◐ ☀ ☾ and ✓ ✕ × → are the existing set)
- Icon fonts or icon libraries: icons are tiny inline SVGs with `stroke="currentColor"`,
  `fill="none"`, 1.4–1.6 stroke, `aria-hidden="true"`
