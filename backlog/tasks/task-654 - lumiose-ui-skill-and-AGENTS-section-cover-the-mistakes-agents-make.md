---
id: TASK-654
title: 'lumiose-ui skill and AGENTS section: cover the mistakes agents make'
status: To Do
assignee: []
created_date: '2026-12-30T23:35:57Z'
updated_date: '2026-12-30T23:38:38Z'
field_updated_at:
  content: '2026-12-30T23:38:38.677Z'
labels:
  - ui
  - agents
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-96
priority: high
type: docs
ordinal: 646000
workflow_history:
  - at: '2026-12-30T23:35:59Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The skill (packages/cli/src/agents/index.ts:204-288) loads only for popup-style components. It leaves out the rule that a Root and its parts render on the same side of an island boundary (parts passed as island children throw at render), and says nothing about theme setup, the class-only patterns or Field and Form. It tells agents not to set ids while the README lists the parts that honour them, and it says every component works on a server page without an island, which is wrong for Toggle, Pagination's buttons, Field `validate`, Form `onSubmit` and the virtual components (doc-13 F3, doc-14 finding 13).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The skill's description triggers for forms, fields and every component family, not only popups
- [ ] #2 The skill shows a failing and a working island-boundary example
- [ ] #3 The skill covers the one-import CSS setup, theme setup, Field and Form wiring, and where each component's no-JS limits are documented
- [ ] #4 The id guidance agrees with the README's Ids section
- [ ] #5 No statement says every component works without an island
<!-- AC:END -->
