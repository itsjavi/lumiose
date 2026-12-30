---
id: decision-96
title: Apps load @lumiose/ui's structural CSS with one import
date: '2026-12-30T23:31:20Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Components load their client scripts automatically, but each component page opens with its own CSS import (`@lumiose/ui/tabs.css`), as if each one were required. Guessing fails for components that have none (`switch.css`). Apps can already import all of the structural CSS with `@lumiose/ui/styles.css`, as Installation and `create-lumiose --ui` do: about 62 KB unminified, about 11 KB brotli.

Auto-importing each component's CSS from its module was considered. Either way the structural CSS has no look and themes stay separate. But the build, not the app, would decide `@layer` order, which is risky next to Tailwind's layers, where `lu.core` must come first. The root `@lumiose/ui` import would also likely pull in every component's CSS anyway.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- `import "@lumiose/ui/styles.css"` in the root layout is the one documented setup. Per-component CSS entries stay, documented as an option.
- Component pages stop leading with per-component CSS imports.
- `lumiose check` warns when a page renders @lumiose/ui components without the structural CSS.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The `lumiose-ui` skill, `llms.txt` and the examples follow the one-import setup.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Components import their own structural CSS. Rejected: layer order leaves the app's control, and it saves little.
<!-- SECTION:ALTERNATIVES:END -->

