---
id: TASK-656
title: >-
  Remove the merge-conflict markers from the default theme and check for them in
  CI
status: To Do
assignee: []
created_date: '2026-12-30T23:36:02Z'
updated_date: '2026-12-30T23:38:39Z'
field_updated_at:
  content: '2026-12-30T23:38:39.969Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: high
type: chore
ordinal: 648000
workflow_history:
  - at: '2026-12-30T23:36:04Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Commit 83ae1bc6 left `<<<<<<<` and `>>>>>>>` markers in the header comment of packages/ui/src/themes/default.css:110-116. They sit inside a comment, so the CSS works, but they ship in dist (doc-13 F23, doc-14).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The default.css header lists both the Steps and Marquee classes, without conflict markers
- [ ] #2 `pnpm check` or CI fails on conflict markers in tracked files
<!-- AC:END -->
