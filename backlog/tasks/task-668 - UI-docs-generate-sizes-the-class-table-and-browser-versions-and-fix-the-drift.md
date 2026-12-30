---
id: TASK-668
title: >-
  UI docs: generate sizes, the class table and browser versions, and fix the
  drift
status: To Do
assignee: []
created_date: '2026-12-30T23:36:33Z'
updated_date: '2026-12-30T23:38:47Z'
field_updated_at:
  content: '2026-12-30T23:38:47.358Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: medium
type: docs
ordinal: 661000
workflow_history:
  - at: '2026-12-30T23:36:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Documented script sizes are 17-87% below the measured ones (Password Field 1.4 kB against 2.62 kB). select.md says Safari 26 where customizable select shipped in 27. theming.md's class table lacks `lu-splitter`, `lu-file-upload`, `lu-password-field` and `lu-input-group`, and the README index lacks InputGroup, PasswordField and Splitter. `PlacementProps`' JSDoc says `align` defaults to center. color-field.md presents `required` as native validation that can't detect a missing colour (doc-13 F13 to F15, doc-14 findings 16 and 17). No test checks these facts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Script sizes on the pages come from scripts/size.ts, and a test fails when they drift
- [ ] #2 The theming class table is generated from default.css and lists every class
- [ ] #3 Browser-support versions come from one data file
- [ ] #4 The README's index lists every component page
- [ ] #5 select.md says Safari 27, the `align` JSDoc says start, and color-field.md says what `required` can't check
<!-- AC:END -->
