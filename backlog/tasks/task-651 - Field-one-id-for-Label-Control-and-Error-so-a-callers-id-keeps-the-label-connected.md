---
id: TASK-651
title: >-
  Field: one id for Label, Control and Error, so a caller's id keeps the label
  connected
status: To Do
assignee: []
created_date: '2026-12-30T23:35:50Z'
updated_date: '2026-12-30T23:38:36Z'
field_updated_at:
  content: '2026-12-30T23:38:36.661Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 643000
workflow_history:
  - at: '2026-12-30T23:35:52Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Field.Label and Field.Error point at `${field.id}-control` (packages/ui/src/field/field.tsx:456 and :506), but the control renders a caller's `id` first (packages/ui/src/field/context.ts:160). Setting an ordinary `id` on Field.Control, Input, Select.Root, DateField or ColorField inside a Field silently disconnects the label: the control loses its accessible name and axe reports `label` (doc-14, finding 1, reproduced in Chromium). The README promises a generated id while input.md allows the override.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Inside a Field, the Label's `for` and the Error's `for` use the control's id, whether generated or given by the caller
- [ ] #2 Input, Select, DateField and ColorField controls inside a Field keep their accessible name with and without a caller's `id`
- [ ] #3 Tests cover both part orders, server rendering, upgrade and an island
- [ ] #4 The README and the Field and Input pages describe one id rule
<!-- AC:END -->
