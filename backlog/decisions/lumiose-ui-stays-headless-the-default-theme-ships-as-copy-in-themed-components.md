---
updated_date: '2026-12-31T00:20:28Z'
id: decision-93
title: >-
  @lumiose/ui stays headless; the default theme ships as copy-in themed
  components
date: '2026-12-30T23:31:13Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The 2026-12-30 review of @lumiose/ui (doc-13, doc-14, summary doc-15, recommendations doc-16) found that the default theme's look needs `lu-*` classes added by hand, on a part that varies per component: the Root for Tabs and Select, the Popup for Dialog, Menu and Popover, every child for Radio, Toggle and Toast. A missing class fails silently. Card, Badge, Kbd, KbdGroup, ButtonGroup, Label, Table and Skeleton exist only as classes on hand-written HTML, and Table and Skeleton need their ARIA copied by hand. Variants are raw `data-variant` attributes that accept typos.

Both reviewers proposed that parts render their theme class themselves. The user wants the primitives as headless as Base UI's and Radix's.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- **Primitives stay headless**, confirming decision-62's "Unstyled": they render no theme classes and take no `variant` prop.
- **The opt-in default theme ships as copy-in themed components**, shadcn-style. A CLI command writes small themed wrappers into the app, which put each class on the right part. The app owns and edits that code. The command's name, the file layout and what it copies are proposed on the task and approved before they are built.
- **Card, Badge, Kbd, KbdGroup, ButtonGroup, Label, Table and Skeleton become themed components** in that layer, and render their ARIA (Table's labelled, focusable scroll region; Skeleton's `aria-hidden`). No new headless primitives for them.
- **Themed components take a typed `variant` prop.** Authors never write `data-variant` (user, 2026-12-30: "no data-variant, I prefer variant for the JSX components"). Whether the rendered HTML keeps `data-variant` as the theme's selector is proposed with the command.
- **Per-component theme CSS** (TASK-545) is settled as part of the command's design.
- **Registry** (user, 2026-12-31): Lumiose serves the themed components as a registry on lumiose.dev, from apps/web, compatible with the shadcn CLI, so `npx shadcn add https://lumiose.dev/r/{component}.json` installs one, as `lumiose ui add` does.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The theme classes and the class table in `theming.md` stay the CSS contract the themed components use.
- Docs examples move to the themed components once they exist.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Parts render their `lu-*` class, or a part attribute, themselves. Rejected: not headless, and it reopens decision-62's rejected part attribute.
- A themed entry point such as `@lumiose/ui/themed`. Rejected: two import paths for every component.
- Keep hand-applied classes and improve the docs. Rejected: the load stays.
- A typed `variant` on the primitives. Rejected: not headless.
- Headless primitives for Table, Skeleton and ButtonGroup. Rejected: Base UI and Radix have none.
<!-- SECTION:ALTERNATIVES:END -->

