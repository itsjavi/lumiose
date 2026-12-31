---
id: TASK-545
title: 'Proposal: per-component theme stylesheets in @lumiose/ui'
status: To Do
assignee: []
created_date: '2026-10-23T20:57:00Z'
updated_date: '2026-12-31T00:09:45Z'
field_updated_at:
  assignee: '2026-12-22T03:55:49.666Z'
  content: '2026-12-31T00:09:45.279Z'
labels:
  - ui
  - proposal
dependencies: []
documentation:
  - doc-16
decisions:
  - decision-93
priority: low
ordinal: 538000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From a port's @lumiose/ui pass (2026-10-23). The default theme is one stylesheet (66 kB raw, 10 kB brotli) with no per-component entry points, so a page that uses three components loads the theme of all of them. New package entry points: needs the user's approval (AGENTS.md).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The user chose an approach (or declined), recorded in a decision
<!-- AC:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-12-30T23:37:48Z

---

2026-12-30: settled as part of TASK-663. decision-93 ships the default theme as copy-in themed components, and per-component theme CSS is decided with that command's design. The 2026-12-30 review measured the theme at 126 KB minified, 13 KB brotli (doc-13, S3).

---

created: 2026-12-31T00:09:45Z

---

User, 2026-12-30 (TASK-663 Q1): `lumiose ui add` copies each component's theme CSS into the app next to its wrapper, so pages ship only the theme CSS of the components they add. The package builds `themes/default.css` from the same per-component files. This task closes when TASK-663 lands.

---
<!-- COMMENTS:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:15Z

> Do you approve this proposal? Nothing is built until you do.
<!-- SECTION:QUESTIONS:END -->
