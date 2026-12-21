---
name: design-as
description: Generate an <app-name>-design skill that plans every screen of an app in the vocabulary of a chosen design-system skill - screens, navigation, layouts, actions, states and copy. Use when the user runs /design-as, or asks to "design <app> as <design system>", "plan the app's screens in <design system>" or "make a design skill for this app".
user-invocable: true
---

# Design as

A generator. Given an app and a design-system skill, it writes a new skill,
`<app-name>-design`, that plans every screen of that app using only what the
design-system skill defines. Later sessions load both skills to build or
change screens, so pages follow the plan instead of being reinvented. This
skill plans; it doesn't build pages.

Usage: `/design-as <design-skill> [app]`

- `<design-skill>`: the design-system skill to design in. If it's missing,
  list the installed skills that look like design systems and ask which one.
- `[app]`: the app to plan, as a path, a repo or a URL. If it's missing, use
  the current working directory.

## 1. Load the design skill

Find `<design-skill>`'s `SKILL.md` among the installed skills (the project's
skills folder first, then the user's). If it isn't installed, stop and say so.

Read its `SKILL.md`, then use its own lookup instructions to note:

- the page or layout patterns it offers;
- where its components, behaviour, tokens and copy rules are documented;
- its rules and its checklist.

Read reference files by section, not whole: list the headings
(`grep -n "^## \|^### " <file>`), then read only the sections you need. Don't
read its implementation files (stylesheets, scripts, example apps) unless its
`SKILL.md` tells you to.

## 2. Gather the app's facts

Never invent a feature, field, role or status. Take facts, in this order, from:

1. the user's message;
2. the app's source: README, routes and pages, data models, roles and
   permissions, real-time or background updates, existing screenshots;
3. a live URL, if the user gives one.

Fill this brief. Show it to the user before writing if any line is a guess:

| Field | Value |
| --- | --- |
| App name | `<App name>` |
| Skill name | `<app-name>-design` (lowercase, hyphens) |
| What it does, for whom | one or two sentences |
| Main things it manages | the app's core entities |
| Roles | who uses it, and what each role may do |
| Stack | where the screens will be built |
| Live data | what updates without a reload, or none |

## 3. Plan the screens

- List every screen the app needs, and map each one to a pattern from the
  design skill.
- Use only components and patterns the design skill defines, by its own names.
  If a screen really needs something it lacks, mark it **NEW COMPONENT** and
  say why nothing existing fits.
- Fill screens with the app's real content: its field names, statuses and
  believable sample data. Nothing from the design skill's own examples.
- Write all copy by the design skill's copy rules. If it has none, use plain
  sentence case, verbs on buttons, and confirms that name what they affect.
- Put anything unclear under Open questions instead of guessing.

## 4. Write the skill

Write it in the skills folder of the app's project, next to its other skills.
If the project has none, ask where to put it.

```
<skills-dir>/<app-name>-design/
├── SKILL.md
└── references/
    ├── screens.md
    └── copy.md
```

**SKILL.md.** Use this frontmatter, with the description on one line:

```markdown
---
name: <app-name>-design
description: Load this skill when building, changing or reviewing any screen of <App name>, which is designed with the <design-skill> skill. Holds the app's screens, navigation, actions and copy, so pages match the plan instead of being reinvented.
user-invocable: true
---
```

Keep the body short, and point to `references/` for detail:

1. **Overview:** the app in two lines, its roles, and the app-wide values the
   design skill's layout asks for (product name, sections, and so on). Say
   that it depends on `<design-skill>`, and that the design skill wins on
   style.
2. **Navigation:** every navigation group and link in order, with each
   link's route.
3. **Screen inventory:** a table of every screen, with its route, its pattern
   and the roles that can see it. Link each row to its section in
   `references/screens.md`.
4. **Looking things up:** where to find what (`screens.md`, `copy.md`, and
   the design skill's own reference files).
5. **Build plan:** the files to create, the order to build screens in, and
   the design skill's checklist applied to this app.
6. **Open questions.**

**references/screens.md.** Give each screen its own `## <Screen>` section, so
an agent can list the headings and read only the screen it needs:

- Purpose (one line) and its header: title, status, primary action.
- Layout: the pattern, and its blocks from top to bottom, each named by the
  design skill's component name.
- Content: the data it shows (figures, lists, table columns), form fields
  (label, type, required, hint), and status indicators with their meaning.
- Actions: each action, what it does, the feedback the user gets, and for
  destructive ones the confirmation and any extra safeguard.
- Dialogs or sub-views: their fields, and where their values come from.
- States: empty (with its copy), loading, error, and what updates live.
- Variants the design skill supports, such as screen sizes and themes: what
  changes in each.

**references/copy.md.** Every button label, confirmation, feedback message and
empty-state line, grouped by screen.

## 5. Check and hand over

Before handing over, check that:

- `name:` matches the folder name, and the description is on one line;
- every screen in the inventory has a section in `screens.md`, and every
  action has its copy in `copy.md`;
- every component named exists in the design skill, or is marked
  NEW COMPONENT;
- every fact comes from the brief, the app's source or the user.

Then reply with the new skill's path, the screen inventory table, any
NEW COMPONENT items and the open questions. Offer to build the first screen
with both skills loaded. Don't commit or publish the new skill unless asked.
