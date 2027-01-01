---
id: TASK-720
title: Create a themed Lumiose project in one command
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:06:00Z'
updated_date: '2027-01-01T18:16:24Z'
field_updated_at:
  status: '2027-01-01T18:16:24.446Z'
  assignee: '2027-01-01T17:40:15.123Z'
  content: '2027-01-01T18:16:24.446Z'
labels:
  - create
  - ui
  - cli
milestone: m-20
dependencies:
  - TASK-719
references:
  - packages/create/src/main.ts
  - packages/create/src/scaffold.ts
  - packages/create/src/ui-version.ts
  - packages/ui/docs/installation.md
  - backlog/assets/m20-theme-installed-light.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
  - decision-110
  - decision-111
type: feature
ordinal: 714000
workflow_history:
  - at: '2027-01-01T13:06:03Z'
    status: To Do
  - at: '2027-01-01T17:40:15Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:24Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Today create-lumiose --ui gives a new app version-matched Button and Card copies and imports their CSS. Starters set their own system fonts on the body or on the minimal page. A root-only font override can leave the starter looking different from the editor.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `pnpm create lumiose my-app --theme '<link>'` sets up UI and starter components, installs dependencies including the selected Fontsource packages and loads src/ui-theme.css after UI styles. Preserve existing project creation behaviour without a theme.
- [x] #2 Cover the default project and templates with and without a root layout. Check structural CSS, theme import order, actual rendered fonts, both colour modes and visible starter controls. A subsequent component addition retains the theme.
- [x] #3 Verify valid and invalid selections, protected non-empty directories, dependency-install failure and the approved human and machine-readable output. Verify the packed scaffolder with matching UI files.
- [x] #4 Update project creation help, generated getting-started guidance and affected framework and UI docs with tested commands and the Fontsource setup.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Share a validated, versioned theme and CSS generator between the editor and commands. Exercise setup, repeat installs, rejected input and conflicts in real apps.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Scaffold tests cover all densities, invalid links, directory protection and installation failures. Verified packed npm and pnpm creation, including the minimal layout, production builds and browser font rendering. The new project produced exactly the CSS exported by the editor.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented the new-project theme option with UI setup, Fontsource dependencies and the generated stylesheet in import order.
<!-- SECTION:FINAL_SUMMARY:END -->
