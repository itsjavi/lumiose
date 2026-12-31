---
id: TASK-663
title: 'Copy-in themed components: propose and build the command'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:19Z'
updated_date: '2026-12-31T00:20:28Z'
field_updated_at:
  content: '2026-12-31T00:20:28.269Z'
labels:
  - ui
  - dx
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-93
  - decision-62
priority: high
type: feature
ordinal: 655000
workflow_history:
  - at: '2026-12-30T23:36:21Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: primitives stay headless, and the opt-in default theme ships as themed wrappers that a CLI command copies into the app, shadcn-style, so each class lands on the right part and `variant` is typed. Today one settings form needed 14 hand-applied classes, on parts that vary per component, and a missing one fails silently (doc-13 F6). TASK-545 (per-component theme stylesheets) is settled by this design.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A proposal for the command's name, the file layout, what it copies (wrappers, CSS) and how copied code takes theme fixes is approved on this task
- [ ] #2 Themed wrappers exist for every component the default theme styles
- [ ] #3 Themed components take a typed `variant`, and authors never write `data-variant`
- [ ] #4 TASK-545 is answered by the approved design
- [ ] #5 The UI docs, the examples and `create-lumiose --ui` use the themed components
- [ ] #6 `npx shadcn add https://lumiose.dev/r/<component>.json` installs a themed component into a Lumiose app, from a registry that apps/web serves on lumiose.dev
<!-- AC:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-12-31T00:11:49Z

---

User suggestion, 2026-12-30: host our own component registry on lumiose.dev, served by apps/web. The proposal should cover it: each themed component as a registry item (wrapper TSX and its CSS, `@lumiose/ui` as a dependency, the shared tokens file as a registry dependency), served as static JSON (for example `/r/<name>.json`) built from the package's per-component sources. `lumiose ui add` reads the same items, and the format should stay compatible with the shadcn CLI's registry items where that costs little, so `npx shadcn add https://lumiose.dev/r/<name>.json` also works. The proposal checks the current shadcn registry schema and notes where it assumes Tailwind (`cssVars`) or React aliases.

---
<!-- COMMENTS:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T00:09:41Z

> What should the copy-in command look like, where does it write, does it copy the CSS, and what does the rendered HTML carry for variants?

Answered 2026-12-31T00:09:41Z

> User, 2026-12-30:
> - Command: `lumiose ui add <names>` (and `--all`), under a `ui` group that leaves room for later commands such as a diff.
> - Location: `src/components/ui/`, changeable with `--dir` and remembered in the project's config.
> - CSS: copy each component's theme CSS next to its wrapper, plus one shared tokens file, so the app owns the whole look and pages ship only the theme CSS of the components they add (settles TASK-545). The package keeps building `themes/default.css` from the same per-component files.
> - Variants: themed components take a typed `variant` and render `data-variant`, as today; authors never write `data-variant`.

### Q2

Asked 2026-12-31T00:20:26Z

> Should the copy-in components also install with the shadcn CLI?

Answered 2026-12-31T00:20:27Z

> User, 2026-12-31: yes, that is the goal. Lumiose serves its own registry on lumiose.dev (from apps/web), and `npx shadcn add https://lumiose.dev/r/{component}.json` installs a themed component, as `lumiose ui add` does.
<!-- SECTION:QUESTIONS:END -->
