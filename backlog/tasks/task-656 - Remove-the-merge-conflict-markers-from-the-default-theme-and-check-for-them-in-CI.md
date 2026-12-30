---
id: TASK-656
title: >-
  Remove the merge-conflict markers from the default theme and check for them in
  CI
status: To Do
assignee: []
created_date: '2026-12-30T23:36:02Z'
updated_date: '2026-12-30T23:39:29Z'
field_updated_at:
  content: '2026-12-30T23:39:29.064Z'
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
  - at: '2026-12-30T23:39:29Z'
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Commit 83ae1bc6 left `<<<<<<<` and `>>>>>>>` markers in the header comment of packages/ui/src/themes/default.css:110-116. They sit inside a comment, so the CSS works, but they ship in dist (doc-13 F23, doc-14).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The default.css header lists both the Steps and Marquee classes, without conflict markers
- [ ] #2 `pnpm check` or CI fails on conflict markers in tracked files
<!-- AC:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-12-30T23:39:29Z

---

AC #1 done in efd3797c (the header lists both the Steps and Marquee classes, no markers left). The CI check for conflict markers (AC #2) is still open.

---
<!-- COMMENTS:END -->
