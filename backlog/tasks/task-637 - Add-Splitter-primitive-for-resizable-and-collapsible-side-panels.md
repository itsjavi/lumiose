---
id: TASK-637
title: Add Splitter primitive for resizable and collapsible side panels
status: Done
assignee: []
created_date: '2026-12-27T03:48:01Z'
updated_date: '2026-12-27T06:53:02Z'
field_updated_at:
  content: '2026-12-27T06:53:02.417Z'
  status: '2026-12-27T06:53:02.417Z'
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
  - packages/ui/src/splitter/splitter.tsx
  - packages/ui/src/splitter/splitter.script.ts
  - packages/ui/src/splitter/splitter.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/splitter.md
  - apps/web/src/content/ui-gallery.ts
priority: medium
type: feature
ordinal: 629000
workflow_history:
  - at: '2026-12-27T03:48:03Z'
    status: To Do
  - at: '2026-12-27T06:53:02Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
IDEs, docs layouts, dashboards, and AI workspaces frequently need side panels that users can both resize and collapse/expand via a dedicated toggle button. Implementing the WAI-ARIA Window Splitter pattern (pointer + keyboard resize, min/max/collapsed thresholds, RTL axis handling) as a headless primitive fills this gap without locking apps into an opinionated full-page Sidebar shell.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Splitter compound primitive (Root, Panel with id/minSize/maxSize/collapsible/collapsedSize/collapsed/onCollapsedChange, ResizeTrigger, CollapseTrigger targeting a panel via panel prop per decision-91) supports horizontal and vertical orientations and a first-class toggle button to collapse/expand a panel
- [x] #2 Resize handle implements the APG Window Splitter contract (role="separator", aria-valuenow/valuemin/valuemax, aria-controls, Arrow/Home/End/Enter keys), works with pointer and touch drag, and respects RTL direction
- [x] #3 Styled in default.css following DESIGN.md across light, dark, forced-colors, reduced-motion, and RTL, keeping at least 24px interactive hit targets on triggers
- [x] #4 Exported from @lumiose/ui and @lumiose/ui/splitter, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 876c5f0a (cherry-picked from ca1b0a08; cleanly resolved package.json, size.ts, index.ts, styles.css, default.css conflicts and regenerated llms.txt/llms-full.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (110/110 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/splitter.e2e.ts (11/11 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Splitter primitive (Root, Panel with min/max/collapsible/collapsedSize/collapsed/onCollapsedChange, ResizeTrigger with APG Window Splitter ARIA, keyboard, pointer/touch drag and RTL handling, CollapseTrigger targeting a panel via panel prop), default.css styles with >=24px hit targets, light/dark/forced-colors/reduced-motion/RTL support, exports, docs, /ui gallery demo, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
