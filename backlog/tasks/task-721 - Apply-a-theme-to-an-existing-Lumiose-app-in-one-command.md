---
id: TASK-721
title: Apply a theme to an existing Lumiose app in one command
status: To Do
assignee: []
created_date: '2027-01-01T13:06:03Z'
labels:
  - cli
  - ui
milestone: m-20
dependencies:
  - TASK-719
references:
  - packages/cli/src/ui/index.ts
  - packages/cli/src/ui/ui.test.ts
  - packages/lumiose/docs/reference/cli.md
  - packages/ui/docs/themed-components.md
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
  - decision-110
type: feature
ordinal: 715000
workflow_history:
  - at: '2027-01-01T13:06:06Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An app may be adding UI for the first time, using the full default theme, or using component copies with edited tokens and a custom directory. The current component command preserves local changes. Installing a theme must account for the differences and honour the approved scope in TASK-714.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Exercise the approved command in a standard app without UI, an app using the bundled theme and one using copied components. Check selected fonts, dependencies, layout imports, load order and effective styles in both modes.
- [ ] #2 Keep edited component files and token overrides intact. Applying the same selection twice creates no duplicate packages, styles or imports. Cover a different selection, an edited theme file and adding a component afterwards.
- [ ] #3 Preflight ambiguous entry points, incompatible versions, stale copies and path conflicts. Check the agreed recovery path for each and test a failed dependency install without silently reporting success or losing work.
- [ ] #4 Keep existing ui add and ui list behaviour intact. Cover approved CLI help, diagnostics, machine-readable output and usage docs with integration tests.
<!-- AC:END -->
