---
name: design-as
description: >-
  Plan the screens of a real app in an installed design-system skill (default
  drawing-sheet-ui) and save the plan as a new <app-name>-design skill with its
  screens, navigation, actions and copy. Use when the user runs /design-as, or
  asks to "design <app> as <style>", "plan the app's screens", "make a design
  skill for this app" or "write the app design before building".
user-invocable: true
---

# Design as

Category: Design

Turn a real app into a screen plan written in a design-system skill's own
vocabulary, and save that plan as a skill named `<app-name>-design`. Later
sessions load that skill to build or change any screen, so pages follow the
plan instead of being reinvented. This skill plans; it doesn't build pages.

Arguments: `/design-as [design-skill] [app]`. Both are optional: the design
skill defaults to `drawing-sheet-ui`, and the app defaults to the current repo.

## 1. Find the design skill

Look for the design skill's `SKILL.md` in the project (`.agent/skills/`,
`.agents/skills/`, `.claude/skills/`), then in `~/.claude/skills/`. If it
isn't installed, stop and give the install command; for pphatdev skills:
`npx pphat add skill pphatdev/skills --skill pphatdev/<design-skill>`.

Read its SKILL.md. From it and its lookup table, note:

- its page patterns (for drawing-sheet-ui: Overview, List, One thing,
  Settings, Sign in / error);
- where component markup, behaviour attributes, tokens and copy rules live;
- its rules and checklist.

Look up sections, not whole files: grep the headings
(`grep -n "^## \|^### " <file>`), then read only the section you need. Don't
read its kit CSS/JS or its example app's code.

## 2. Gather the app's facts

Never invent a feature, field, role or status. In order:

1. The user's message.
2. The current repo: README, routes and pages, models or tables, roles and
   permissions, what pushes live data, existing screenshots.
3. A live URL if the user gives one.

Fill this brief, and show it to the user before writing if any line is a guess:

| Field | Example |
| --- | --- |
| App name → skill name | ZK Attendance → `zk-attendance-design` |
| What it does, for whom | one or two sentences |
| Main things it manages | employees, devices, attendance logs |
| Roles | viewer / operator / admin |
| Stack | plain HTML, React, Vue, Svelte, server templates |
| Live data | new scans every few seconds |

The skill name is the app name in lowercase with hyphens, plus `-design`.

## 3. Plan the screens

- Map every screen to one of the design skill's page patterns.
- Use only components and patterns the design skill already has. If a screen
  really needs something new, mark it **NEW COMPONENT** and say why no
  existing one fits.
- Use the app's real content: real field names, statuses and believable
  sample rows. No lorem ipsum, and nothing left over from the design skill's
  example app.
- Write all copy to the design skill's copy rules.
- Put anything unclear under Open questions instead of guessing.

## 4. Write the skill

Write to the folder where the project keeps its skills (`.agent/skills/` if it
exists, otherwise `.claude/skills/`):

```
<skills-dir>/<app-name>-design/
├── SKILL.md
└── references/
    ├── screens.md
    └── copy.md
```

**SKILL.md.** Keep the description on one line, so the `pphat` CLI can show it:

```markdown
---
name: <app-name>-design
description: Load this skill when building, changing or reviewing any screen of <App name>, which is built with the <design-skill> skill. Holds the app's screens, navigation, actions and copy, so pages match the plan instead of being reinvented.
user-invocable: true
---
```

Keep the body short, and point to `references/` for detail:

1. **Overview:** the app in two lines, its roles, and the shell values
   (product name, tagline, sections). Say that it depends on `<design-skill>`,
   and that the design skill's rules win on style.
2. **Navigation:** sidebar groups and links in order, with each link's route.
3. **Screen inventory:** a table of every screen, with its route, its page
   pattern and the roles that can see it. Link each row to its section in
   `references/screens.md`.
4. **Looking things up:** where to find what (`screens.md`, `copy.md`, and
   the design skill's reference files).
5. **Build plan:** the files to create, the order to build screens in, and
   the design skill's checklist mapped to this app.
6. **Open questions.**

**references/screens.md.** Give each screen its own `## <Screen>` section, so
an agent can grep the headings and read only the screen it needs:

- Purpose (one line) and the page head (title, badge, primary button).
- Layout: the pattern and its blocks from top to bottom, named by the design
  skill's classes or components (for drawing-sheet-ui: `.stats`, `.dash-cols`,
  `.panel.now`, `.grid.cols-2`, `dl.kv`, `.form-grid`, `.settings-sheet`,
  `.panel.danger`).
- Content: readouts and their labels, table columns, form fields (label,
  type, required, hint), and badges with their status colour.
- Actions: each action's name (`data-action` in drawing-sheet-ui), what it
  does, its result message, and for destructive ones the confirm question and
  any typed guard.
- Dialogs: each Add/Edit dialog, its fields, and where its values come from.
- States: empty (with its copy), loading or busy, error, and what updates live.
- Responsive and theme notes: what changes on a narrow screen, and anything
  to check in dark and light.

**references/copy.md.** Every button label (as a verb), confirm question,
toast and empty-state line, grouped by screen.

## 5. Check and hand over

Before handing over, check:

- `name:` matches the folder name, and the description is on one line;
- every screen in the inventory has a section in `screens.md`, and every
  action has its copy in `copy.md`;
- no class or component is named that the design skill doesn't have, unless
  it's marked NEW COMPONENT;
- nothing is invented: each fact comes from the brief, the repo or the user.

Then reply with the skill's path, the screen inventory table, any NEW
COMPONENT items, and the open questions. Offer to build the first screen with
both skills loaded. Don't commit or publish the new skill unless asked.
