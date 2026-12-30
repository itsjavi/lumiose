---
id: TASK-677
title: 'Splitter: a single-pointer resize recipe and handles named after their panels'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:55Z'
updated_date: '2026-12-30T23:38:53Z'
field_updated_at:
  content: '2026-12-30T23:38:53.219Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
decisions:
  - decision-100
priority: low
type: docs
ordinal: 670000
workflow_history:
  - at: '2026-12-30T23:36:58Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-100. Splitter resizes to an arbitrary size only by dragging (WCAG 2.5.7), and every handle is named "Resize" (packages/ui/src/splitter/splitter.tsx:357-379), doc-14 finding 5.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The Splitter page shows buttons or a size menu that set `sizes`, and says when an app needs one
- [ ] #2 Each ResizeTrigger's default name says which panel it resizes
- [ ] #3 The coverage matrix says the alternative is the app's to provide
<!-- AC:END -->
