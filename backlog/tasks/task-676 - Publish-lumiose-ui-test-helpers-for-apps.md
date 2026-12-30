---
id: TASK-676
title: Publish @lumiose/ui test helpers for apps
status: To Do
assignee: []
created_date: '2026-12-30T23:36:53Z'
updated_date: '2026-12-30T23:38:52Z'
field_updated_at:
  content: '2026-12-30T23:38:52.536Z'
labels:
  - ui
  - test
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-105
priority: medium
type: feature
ordinal: 669000
workflow_history:
  - at: '2026-12-30T23:36:55Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-105. Apps get no testing help. The internal helpers in examples/ui-e2e/e2e/a11y.ts aren't published, and packages/ui/scripts/build.ts leaves test helpers out (doc-14 section 6). TASK-361 is the internal kit.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The entry or package name, its API and its test-runner dependency are approved on this task
- [ ] #2 Helpers cover opening and choosing in Menu, Select, Combobox and Command, and checking names, focus and FormData
- [ ] #3 The accessibility checks use the same axe rules as the internal suite
- [ ] #4 A docs page covers the helpers and the skill links it
<!-- AC:END -->
