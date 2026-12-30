---
id: TASK-688
title: Check that linked @lumiose/ui installs ship their client scripts
status: To Do
assignee: []
created_date: '2026-12-30T23:37:22Z'
updated_date: '2026-12-30T23:39:00Z'
field_updated_at:
  content: '2026-12-30T23:39:00.670Z'
labels:
  - ui
  - build
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: low
type: spike
ordinal: 681000
workflow_history:
  - at: '2026-12-30T23:37:25Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In a scratch app where @lumiose/ui resolved outside the project through a symlink, `lumiose build` emitted missingClientScript stubs for every server-page script and only warned, so components shipped without behaviour (doc-13 S1). Monorepos that link the package, or wrap it in a design-system package, may hit this.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A linked install and a wrapping workspace package are tested
- [ ] #2 Both ship their scripts, or a proposal to fail the build with a clear message is approved on this task
<!-- AC:END -->
