---
id: TASK-721
title: Apply a theme to an existing Lumiose app in one command
status: To Do
assignee: []
created_date: '2027-01-01T13:06:03Z'
updated_date: '2027-01-01T13:10:22Z'
field_updated_at:
  content: '2027-01-01T13:10:22.735Z'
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
  - decision-111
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
- [ ] #1 `npx lumiose ui theme '<link>'` installs missing UI and chosen Fontsource packages and loads src/ui-theme.css after UI styles. Exercise an app without UI, one using the bundled theme and one using copied components. Check rendered fonts and both modes.
- [ ] #2 Keep component files and token overrides intact. Applying the same selection twice is a no-op. A different selection can replace only an unchanged generated file. Test adding a component afterwards.
- [ ] #3 Stop before changes on local theme edits, ambiguous layouts or incompatible versions. Use the approved recovery guidance in decision-111. Test path conflicts, older component copies and a failed dependency install without silently reporting success or losing work.
- [ ] #4 Keep existing ui add and ui list behaviour intact. Cover approved CLI help, diagnostics, machine-readable output and usage docs with integration tests.
<!-- AC:END -->
