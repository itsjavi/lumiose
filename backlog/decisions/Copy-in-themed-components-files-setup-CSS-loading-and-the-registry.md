---
id: decision-106
title: 'Copy-in themed components: files, setup, CSS loading and the registry'
date: '2026-12-31T11:43:15Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-93 chose copy-in themed components and a lumiose.dev registry compatible with the shadcn CLI. doc-17 proposed the details and a spike with shadcn 4.24.1 in a scaffolded Lumiose app (the CLI installs items once a components.json and a resolvable alias exist; `shadcn init` cannot be used without Tailwind). The user answered its open questions on 2026-12-31 (TASK-663 Q3).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-31 (TASK-663 Q3), on doc-17:
- **Wrappers** keep the headless namespace and replace only the parts that take a theme class or a variant (`export const Tabs = { ...Base, Root }`); the theme class comes first, then the author's class.
- **The library never imports CSS.** Copied wrappers import no CSS either: `lumiose ui add` keeps one `src/components/ui/ui.css` that `@import`s `tokens.css`, `items.css` when needed and each added component's CSS, and the app imports it once in the root layout after `@lumiose/ui/styles.css`.
- **Files:** `src/components/ui/<name>.tsx` and `<name>.css` (kebab case), plus `tokens.css` and a shared `items.css` for the item rules of Menu, Combobox, Select, Command and InlineAutocomplete. The source of truth is `packages/ui/themed/`; `themes/default.css` is built from it.
- **Setup** lives in `components.json` (`aliases.ui`); `lumiose ui add` adds `"imports": { "#/*": "./src/*" }` to package.json, and the docs import from `#/components/ui/<name>.tsx`.
- **Props:** omitting `variant` gives the plain look (no `"default"`); `size`, `shape`, `orientation`, `align` and `selected` are named after the attribute they render; circular progress is `variant="circle"`. Standalone trigger and close parts render as themed buttons with Button's `variant`.
- **Pattern components** follow doc-17 section 6 (Card.*, Table.* with a required label, Skeleton.Root/Item, flat ButtonGroup, Badge, Kbd, KbdGroup, Label).
- **Registry:** items are snapshotted at each @lumiose/ui release and served from lumiose.dev at `/r/<name>.json`; `lumiose ui add` reads the installed package's items by default.
- **Docs** show the themed example first, then a Headless section. **create-lumiose --ui** sets up components.json and `#/*`, adds `button` and `card`, imports `ui.css` and uses them on the home page.
- Listing `@lumiose` in shadcn's public directory waits until the registry is live.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- doc-17 is the design reference, except where this decision differs (CSS loading, items.css, versioning).
- TASK-663 builds it in doc-17's phases; TASK-663.1 builds the pattern components; TASK-545 closes with it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Wrappers that import their own CSS (per-page theme CSS). Rejected: the user wants the app to control where styles load.
- Per-component copies of the item rules on shared tokens. Rejected for one shared items.css.
- A registry that follows main, or versioned paths. Rejected for release snapshots.
- Flat shadcn-style names, a vite.config or package.json setting, tsconfig `@/*` paths, an explicit `"default"` variant. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

