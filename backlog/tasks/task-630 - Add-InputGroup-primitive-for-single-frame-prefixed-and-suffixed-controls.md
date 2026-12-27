---
id: TASK-630
title: Add InputGroup primitive for single-frame prefixed and suffixed controls
status: Done
assignee: []
created_date: '2026-12-27T03:47:14Z'
updated_date: '2026-12-27T06:49:32Z'
field_updated_at:
  content: '2026-12-27T06:49:32.004Z'
  status: '2026-12-27T06:49:32.004Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/input-group/input-group.tsx
  - packages/ui/src/input-group/input-group.script.ts
  - packages/ui/src/input-group/input-group.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/input-group.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 622000
workflow_history:
  - at: '2026-12-27T03:47:17Z'
    status: To Do
  - at: '2026-12-27T06:49:32Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Putting leading/trailing icons, text addons, keyboard hints, or action buttons alongside an Input or Textarea without violating the single-frame rule in DESIGN.md (no nested borders or stacked focus rings) is error-prone in app CSS. InputGroup gives developers one accessible frame that coordinates focus, invalid/disabled state, and pointer focus transfer.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 InputGroup compound primitive (Root, Addon with align="inline-start" | "inline-end" | "block-start" | "block-end", exported from @lumiose/ui and @lumiose/ui/input-group) frames Input, Textarea, or inline Buttons inside one outer border using :has(:focus-visible) and propagates Field invalid/disabled states
- [x] #2 Clicking non-interactive Addon elements focuses the inner text control without stealing clicks from interactive addon buttons
- [x] #3 Works without JS, follows DESIGN.md one-frame geometry in light, dark, forced-colors, RTL, and 320px reflow
- [x] #4 Docs page (including a DocsSearch-style input+icon+kbd example and a Textarea block-end toolbar example), /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests pass
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 312ad4fd (cherry-picked from 600352e0; cleanly resolved package.json, size.ts, index.ts, styles.css, and default.css conflicts, regenerated llms.txt and ui:demos). Verified with pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (101/101 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/input-group.e2e.ts (9/9 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added InputGroup primitive (Root, Addon with inline-start/inline-end/block-start/block-end) framing Input, Textarea, or inline Buttons inside one outer border via :has(:focus-visible), propagating Field invalid/disabled states, transferring non-interactive addon clicks to the inner text control without stealing button clicks, zero-JS layout, docs with DocsSearchField and MessageComposer examples, /ui gallery demo, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
