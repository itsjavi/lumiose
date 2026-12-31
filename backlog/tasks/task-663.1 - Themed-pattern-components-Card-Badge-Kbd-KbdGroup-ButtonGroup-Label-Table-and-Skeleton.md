---
id: TASK-663.1
title: >-
  Themed pattern components: Card, Badge, Kbd, KbdGroup, ButtonGroup, Label,
  Table and Skeleton
status: Done
assignee: []
created_date: '2026-12-30T23:36:21Z'
updated_date: '2026-12-31T22:14:18Z'
field_updated_at:
  status: '2026-12-31T19:58:10.331Z'
  content: '2026-12-31T22:14:18.940Z'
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
  - decision-106
modified_files:
  - packages/ui/themed/badge.css
  - packages/ui/docs/theming.md
  - packages/ui/src/themes/default.css
  - packages/ui/src/themes/theme.test.ts
  - packages/ui/docs/llms-full.txt
parent_task_id: TASK-663
priority: medium
type: feature
ordinal: 656000
workflow_history:
  - at: '2026-12-30T23:36:24Z'
    status: To Do
  - at: '2026-12-31T19:55:45Z'
    checked: {ac: [1, 2, 3, 4, 5]}
  - at: '2026-12-31T19:58:10Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: these exist only as theme classes on hand-written HTML, missing from the README, llms.txt and the MCP tool, and Table and Skeleton need their ARIA copied by hand (doc-13 F6). They become themed components in the copy-in layer, not headless primitives.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each pattern has a themed component in the copy-in layer
- [x] #2 Table renders its labelled, focusable scroll region and requires a label
- [x] #3 Skeleton renders `aria-hidden` inside a busy status, as theming.md prescribes
- [x] #4 Badge and the other variant styles take a typed `variant`
- [x] #5 The README, llms.txt and the MCP index list them
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added Kbd and KbdGroup together, ButtonGroup, Label, Table and Skeleton to the copy-in registry alongside Card and Badge. The package README, docs index, llms.txt and MCP catalog list all eight patterns. The live examples are in the Themed components guide since the gallery indexes only headless component pages.

A scratch app accepted the copies from lumiose ui add. Omitting the name on Table.Root or ButtonGroup produced TS2322. Adding aria-label or aria-labelledby passed lumiose check. Chromium verified keyboard scrolling at 320 px without page overflow or JavaScript. Theme rules hash remains e7733e210ff2873914976925d620036f4ac88d5de1dd64468651d746e8e0ccf8. UI, CLI, site and fixture type checks passed, as did the UI tests, targeted CLI and MCP tests, site tests, theme and docs checks, and Chromium checks in development and production. No manual screen reader pass.

Fixture screenshots in [light](../assets/task-663-1-light.png), [dark](../assets/task-663-1-dark.png), [forced colours](../assets/task-663-1-forced.png) and [at 390 px](../assets/task-663-1-mobile.png).

### Linux browser follow-up

The default Paid badge in the unselected invoice row used HighlightText on Highlight. In forced colours this gave 2.94:1 in Firefox and 3.77:1 in WebKit. Inverting Canvas and CanvasText preserves the filled variant and gives 21:1 in all three Linux browsers under emulation. The selected row and its outlined Due badge keep their own styles.

Forced colours at 320px [before](../assets/ci-fix-patterns-320-forced-before.png) and [after](../assets/ci-fix-patterns-320-forced-after.png), with the whole table in view [before](../assets/ci-fix-patterns-320-wide-forced-before.png) and [after](../assets/ci-fix-patterns-320-wide-forced-after.png).

The patterns suite passed in Linux Chromium dev and build, Firefox and WebKit. The generated theme, UI checks and pnpm check passed.

User approval, 2026-12-31: the new props of the pattern components are accepted as built: ButtonGroup `orientation`, Label `disabled`, Table.Row `selected`, Table.Head and Table.Cell `align`, and Skeleton.Item `shape="circle"`.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Card, Badge, Kbd with KbdGroup, ButtonGroup, Label, Table and Skeleton are themed copy-in components with typed variant props, listed in the README, llms.txt, the MCP catalog and registry.json. Table.Root requires an accessible name and renders a focusable, labelled scroll region; ButtonGroup requires a name and takes orientation; their CSS moved from default.rest.css into themed/*.css. themed-components.md has five live demos. Checked: UI typecheck, 1,350 UI tests, apps/web and CLI tests, lumiose check; the agent ran the Chromium pattern checks and took light, dark, forced-colours and 390 px screenshots (backlog/assets/task-663-1-*.png). Not checked: manual screen readers, Firefox and WebKit.
<!-- SECTION:FINAL_SUMMARY:END -->
