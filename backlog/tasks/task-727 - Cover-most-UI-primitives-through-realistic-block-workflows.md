---
id: TASK-727
title: Cover most UI primitives through realistic block workflows
status: To Do
assignee: []
created_date: '2027-01-01T16:51:28Z'
labels:
  - ui
  - web
  - blocks
milestone: m-20
dependencies:
  - TASK-712
  - TASK-724
  - TASK-725
references:
  - packages/ui/docs/llms.txt
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/content/ui-gallery.test.ts
  - apps/web/e2e/ui.e2e.ts
  - apps/web/e2e/a11y.e2e.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
  - decision-113
  - decision-107
  - decision-112
type: task
ordinal: 726000
workflow_history:
  - at: '2027-01-01T16:51:31Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor study imports five of the 57 documented primitives plus Card and Skeleton. A user should be able to tell how a theme works across common tasks. Use the candidate workflows on TASK-712 to find meaningful gaps and keep the coverage count reproducible as the library grows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Track which blocks exercise each distinct primitive in the Components section of the UI docs. Aim for at least 80% of that inventory, currently 46 of 57. Recalculate against the shipped list. Report themed-only patterns such as Card separately.
- [ ] #2 Count a component only when it renders or can be reached in the themed example for a real purpose. Exclude unused imports, hand-drawn lookalikes, documentation examples outside the editor and editor controls. Count shared components and Compare copies only once.
- [ ] #3 Cover navigation, forms, data, overlays, feedback and reading with local workflows. Test a complete path in each block, including relevant empty, busy, invalid or successful states. Provide sample data and working actions without external writes.
- [ ] #4 Check coverage against the component index and the tested workflows. Report the covered and uncovered primitives with reasons. Document a shortfall for review rather than padding a block with unrelated controls.
<!-- AC:END -->
