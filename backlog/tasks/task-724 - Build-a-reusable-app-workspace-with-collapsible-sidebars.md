---
id: TASK-724
title: Build a reusable app workspace with collapsible sidebars
status: To Do
assignee: []
created_date: '2027-01-01T16:50:56Z'
labels:
  - ui
  - web
  - blocks
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/docs/splitter.md
  - packages/ui/docs/drawer.md
  - packages/ui/docs/breadcrumb.md
  - apps/web/e2e/ui.e2e.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
  - decision-113
  - decision-107
  - decision-112
type: feature
ordinal: 723000
workflow_history:
  - at: '2027-01-01T16:50:59Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A full application layout reveals how navigation, dense content and detail panels fit together as the theme changes. A wide monitor can still have a narrow preview when two schemes share the editor. A release planner is one example. Choose a project, filter its releases, select a release and edit the details without losing the list.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Provide working navigation, a header, a main view and a details panel tied to the selected record. Use realistic local data. A change in the details panel updates the main view. Cancel keeps the prior value.
- [ ] #2 Independently collapse and reopen the navigation and details sidebars. Use the existing Splitter where panels resize. Restore the last useful widths and keep the active item, filter and unsaved edits as space changes.
- [ ] #3 Respond to the available preview width. At narrow widths make both panels reachable through accessible drawers, with an explicit close action, Escape and focus return. Verify that hidden controls leave the tab order and the page has no horizontal overflow.
- [ ] #4 Verify keyboard, pointer, touch, RTL, reduced motion, forced colours and both schemes, including 320 and 390 px. Test two copies side by side. Controls must target the correct panel even with the editor sidebar collapsed.
- [ ] #5 Render the workspace outside the editor with the same theme, without editor controls or website CSS. Record desktop, collapsed and mobile examples.
<!-- AC:END -->
