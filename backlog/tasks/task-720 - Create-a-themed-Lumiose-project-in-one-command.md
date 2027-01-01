---
id: TASK-720
title: Create a themed Lumiose project in one command
status: To Do
assignee: []
created_date: '2027-01-01T13:06:00Z'
updated_date: '2027-01-01T13:10:21Z'
field_updated_at:
  content: '2027-01-01T13:10:21.770Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Today create-lumiose --ui gives a new app version-matched Button and Card copies and imports their CSS. Starters set their own system fonts on the body or on the minimal page. A root-only font override can leave the starter looking different from the editor.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `pnpm create lumiose my-app --theme '<link>'` sets up UI and starter components, installs dependencies including the selected Fontsource packages and loads src/ui-theme.css after UI styles. Preserve existing project creation behaviour without a theme.
- [ ] #2 Cover the default project and templates with and without a root layout. Check structural CSS, theme import order, actual rendered fonts, both colour modes and visible starter controls. A subsequent component addition retains the theme.
- [ ] #3 Verify valid and invalid selections, protected non-empty directories, dependency-install failure and the approved human and machine-readable output. Verify the packed scaffolder with matching UI files.
- [ ] #4 Update project creation help, generated getting-started guidance and affected framework and UI docs with tested commands and the Fontsource setup.
<!-- AC:END -->
