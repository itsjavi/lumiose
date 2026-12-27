---
id: TASK-637
title: Add Splitter primitive for resizable and collapsible side panels
status: To Do
assignee: []
created_date: '2026-12-27T03:48:01Z'
updated_date: '2026-12-27T04:19:04Z'
field_updated_at:
  content: '2026-12-27T04:19:04.616Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: medium
type: feature
ordinal: 629000
workflow_history:
  - at: '2026-12-27T03:48:03Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
IDEs, docs layouts, dashboards, and AI workspaces frequently need side panels that users can both resize and collapse/expand via a dedicated toggle button. Implementing the WAI-ARIA Window Splitter pattern (pointer + keyboard resize, min/max/collapsed thresholds, RTL axis handling) as a headless primitive fills this gap without locking apps into an opinionated full-page Sidebar shell.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Splitter compound primitive (Root, Panel with id/minSize/maxSize/collapsible/collapsedSize/collapsed/onCollapsedChange, ResizeTrigger, CollapseTrigger targeting a panel via panel prop per decision-91) supports horizontal and vertical orientations and a first-class toggle button to collapse/expand a panel
- [ ] #2 Resize handle implements the APG Window Splitter contract (role="separator", aria-valuenow/valuemin/valuemax, aria-controls, Arrow/Home/End/Enter keys), works with pointer and touch drag, and respects RTL direction
- [ ] #3 Styled in default.css following DESIGN.md across light, dark, forced-colors, reduced-motion, and RTL, keeping at least 24px interactive hit targets on triggers
- [ ] #4 Exported from @lumiose/ui and @lumiose/ui/splitter, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
