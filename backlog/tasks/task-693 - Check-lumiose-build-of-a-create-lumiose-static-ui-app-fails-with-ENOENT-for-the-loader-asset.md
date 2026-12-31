---
id: TASK-693
title: >-
  Check: lumiose build of a create-lumiose static --ui app fails with ENOENT for
  the loader asset
status: To Do
assignee: []
created_date: '2026-12-31T11:43:59Z'
labels:
  - build
  - bug
milestone: m-19
dependencies: []
priority: high
type: spike
ordinal: 686000
workflow_history:
  - at: '2026-12-31T11:44:02Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
While spiking TASK-663, a `create-lumiose -t static --ui` app using the published lumiose 0.9.1 and @lumiose/ui 0.3.0 ran `lumiose build`, prerendered every route, then exited 1 with ENOENT for `dist/client/assets/loader-*.js`, with or without the themed page. Not yet checked on main. If it reproduces, new apps from the scaffold cannot build.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The failure is reproduced (or ruled out) on main with a freshly scaffolded static --ui app, and on the published version
- [ ] #2 If it reproduces, the cause is fixed with a test, or a bug task with the cause is filed
<!-- AC:END -->
