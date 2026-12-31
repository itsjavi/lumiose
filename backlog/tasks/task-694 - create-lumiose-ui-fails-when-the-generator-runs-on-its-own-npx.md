---
id: TASK-694
title: 'create-lumiose: --ui fails when the generator runs on its own (npx)'
status: To Do
assignee: []
created_date: '2026-12-31T12:54:12Z'
labels:
  - create
  - bug
milestone: m-19
dependencies: []
priority: high
type: bug
ordinal: 687000
workflow_history:
  - at: '2026-12-31T12:54:15Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while checking TASK-693: `npx create-lumiose@0.9.1 <dir> --ui` rejects the `--ui` flag, because the published generator discovers the @lumiose/ui version through a development dependency that is not installed with it. Installing @lumiose/ui next to the generator makes the flag work, which hides the bug in the monorepo.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The published generator knows the @lumiose/ui version to install without a development dependency (e.g. written into the package at build or release time)
- [ ] #2 A test runs the packed generator in isolation with --ui and checks the scaffolded package.json
<!-- AC:END -->
