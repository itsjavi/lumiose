---
id: TASK-663
title: 'Copy-in themed components: propose and build the command'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:19Z'
updated_date: '2026-12-30T23:38:44Z'
field_updated_at:
  content: '2026-12-30T23:38:44.298Z'
labels:
  - ui
  - dx
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-93
  - decision-62
priority: high
type: feature
ordinal: 655000
workflow_history:
  - at: '2026-12-30T23:36:21Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: primitives stay headless, and the opt-in default theme ships as themed wrappers that a CLI command copies into the app, shadcn-style, so each class lands on the right part and `variant` is typed. Today one settings form needed 14 hand-applied classes, on parts that vary per component, and a missing one fails silently (doc-13 F6). TASK-545 (per-component theme stylesheets) is settled by this design.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A proposal for the command's name, the file layout, what it copies (wrappers, CSS) and how copied code takes theme fixes is approved on this task
- [ ] #2 Themed wrappers exist for every component the default theme styles
- [ ] #3 Themed components take a typed `variant`, and authors never write `data-variant`
- [ ] #4 TASK-545 is answered by the approved design
- [ ] #5 The UI docs, the examples and `create-lumiose --ui` use the themed components
<!-- AC:END -->
