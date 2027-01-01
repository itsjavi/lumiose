---
id: TASK-721
title: Apply a theme to an existing Lumiose app in one command
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:06:03Z'
updated_date: '2027-01-01T18:16:25Z'
field_updated_at:
  status: '2027-01-01T18:16:25.255Z'
  assignee: '2027-01-01T17:40:17.739Z'
  content: '2027-01-01T18:16:25.255Z'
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
  - backlog/assets/m20-theme-installed-dark.png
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
  - at: '2027-01-01T17:40:17Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:25Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An app may be adding UI for the first time, using the full default theme, or using component copies with edited tokens and a custom directory. The current component command preserves local changes. Installing a theme must account for the differences and honour the approved scope in TASK-714.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `npx lumiose ui theme '<link>'` installs missing UI and chosen Fontsource packages and loads src/ui-theme.css after UI styles. Exercise an app without UI, one using the bundled theme and one using copied components. Check rendered fonts and both modes.
- [x] #2 Keep component files and token overrides intact. Applying the same selection twice is a no-op. A different selection can replace only an unchanged generated file. Test adding a component afterwards.
- [x] #3 Stop before changes on local theme edits, ambiguous layouts or incompatible versions. Use the approved recovery guidance in decision-111. Test path conflicts, older component copies and a failed dependency install without silently reporting success or losing work.
- [x] #4 Keep existing ui add and ui list behaviour intact. Cover approved CLI help, diagnostics, machine-readable output and usage docs with integration tests.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Share a validated, versioned theme and CSS generator between the editor and commands. Exercise setup, repeat installs, rejected input and conflicts in real apps.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified existing apps with no UI, copied components, edited tokens and the bundle. Covered no-op reapplication, unsafe paths, incompatible versions, ambiguous layouts and changes during installation. A nested npm app now uses the nearer lockfile inside a pnpm checkout. A packed run added Space Grotesk and matched the exported CSS.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the protected existing-project theme command. It detects UI support, preserves copied components, checks local edits, and installs missing dependencies with the app’s package manager.
<!-- SECTION:FINAL_SUMMARY:END -->
