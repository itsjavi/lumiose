---
id: TASK-663.1.1
title: Add Skeleton loading placeholders to the themed components
status: To Do
assignee: []
created_date: '2026-12-31T14:38:35Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
references:
  - https://ui.shadcn.com/docs/components/skeleton
  - packages/ui/docs/theming.md
documentation:
  - packages/ui/DESIGN.md
  - doc-17
decisions:
  - decision-93
  - decision-106
parent_task_id: TASK-663.1
type: feature
ordinal: 692000
workflow_history:
  - at: '2026-12-31T14:38:38Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This tracks the Skeleton portion of TASK-663.1. The existing lu-skeleton class leaves each app to supply the loading semantics by hand. Follow the approved copy-in design in doc-17 section 6.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The themed Skeleton is available through the component registry and CLI.
- [ ] #2 Assistive technology gets one labelled busy region with the decorative placeholders hidden.
- [ ] #3 Rectangular and circular placeholders remain visible in forced colors and stay still with reduced motion.
- [ ] #4 Package docs, a gallery example and accessibility tests cover a loading layout with multiple placeholders.
<!-- AC:END -->
