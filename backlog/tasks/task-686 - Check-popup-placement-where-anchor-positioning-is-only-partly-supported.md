---
id: TASK-686
title: Check popup placement where anchor positioning is only partly supported
status: To Do
assignee: []
created_date: '2026-12-30T23:37:17Z'
updated_date: '2026-12-30T23:38:59Z'
field_updated_at:
  content: '2026-12-30T23:38:59.322Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: low
type: spike
ordinal: 679000
workflow_history:
  - at: '2026-12-30T23:37:20Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
packages/ui/src/placement/place.ts:15-36 turns the fallback on only when `anchor-name` is unsupported, so an engine with partial support (no position-try fallbacks or anchor visibility) may misplace popups at the edges. Suspected by doc-14, not reproduced.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Placement is checked for clipping, zoom, transforms, scroll containers and right-to-left in engines with partial support
- [ ] #2 The fallback checks every anchor feature the CSS uses, or the gap is documented
<!-- AC:END -->
