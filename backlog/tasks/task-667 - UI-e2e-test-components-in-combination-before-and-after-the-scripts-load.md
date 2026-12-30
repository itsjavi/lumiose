---
id: TASK-667
title: 'UI e2e: test components in combination, before and after the scripts load'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:31Z'
updated_date: '2026-12-30T23:38:46Z'
field_updated_at:
  content: '2026-12-30T23:38:46.759Z'
labels:
  - ui
  - test
  - a11y
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: task
ordinal: 660000
workflow_history:
  - at: '2026-12-30T23:36:33Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The fixture routes pass axe, but the reviews found failures only when components are combined: a Field with a caller's id, a required field in an inactive tab, an email input in a Toolbar, links inside a Marquee, a disabled Command link before upgrade, grid pickers (doc-14 section 6). examples/ui-e2e has no routes for those.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 examples/ui-e2e has composition routes for each combination above
- [ ] #2 Each route runs its keyboard path before and after upgrade, and after an island update
- [ ] #3 Each route asserts names, focus and FormData, not only axe
<!-- AC:END -->
