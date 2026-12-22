---
id: TASK-516
title: 'Dotmatrix: /learn/composing overflows sideways at 390 px'
status: To Do
assignee: []
created_date: '2026-10-21T06:00:00Z'
updated_date: '2026-12-22T03:55:29Z'
field_updated_at:
  assignee: '2026-12-22T03:55:29.245Z'
labels: []
dependencies: []
priority: low
ordinal: 501000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by the React port (TASK-491): in both apps/pocket and apps/pocket-react of github.com/itsjavi/dotmatrix, the composing guide overflows horizontally on a 390 px wide screen. Make it fit, in both apps.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No horizontal scroll at 390 px in either app, checked by an e2e test
<!-- AC:END -->
