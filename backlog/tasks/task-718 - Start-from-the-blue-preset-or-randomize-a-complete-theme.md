---
id: TASK-718
title: Start from the blue preset or randomize a complete theme
status: To Do
assignee: []
created_date: '2027-01-01T13:04:47Z'
updated_date: '2027-01-01T13:10:19Z'
field_updated_at:
  content: '2027-01-01T13:10:19.910Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-715
  - TASK-716
  - TASK-717
references:
  - packages/ui/themed/tokens.css
  - apps/web/e2e/ui.e2e.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 712000
workflow_history:
  - at: '2027-01-01T13:04:50Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor needs a predictable starting point and a quick way to discover unusual combinations. The blue-primary preset should demonstrate all four status colours while leaving the package default intact. A random result should make sense as one design across two modes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Offer the unchanged default and a blue-primary preset with distinct information, success, warning and danger surfaces, text and borders. Check the actual examples in both modes.
- [ ] #2 Vary coordinated palettes, type and effect presets. Preserve every manual colour override. Undo after a successful shuffle restores the previous theme and its overrides.
- [ ] #3 Apply a preset or a random result only after its generated combinations pass the editor checks in both modes. Use bounded attempts and test reproducible results. With locked pale yellow text on white, keep the current theme and identify the conflicting overrides to reset.
- [ ] #4 Verify that a random result stays editable and that undo and reset work independently. The control values and live preview agree in both modes. TASK-723 checks the installed result.
<!-- AC:END -->
