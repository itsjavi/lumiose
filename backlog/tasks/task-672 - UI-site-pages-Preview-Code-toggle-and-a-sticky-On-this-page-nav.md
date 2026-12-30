---
id: TASK-672
title: 'UI site pages: Preview/Code toggle and a sticky On this page nav'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:43Z'
updated_date: '2026-12-30T23:38:49Z'
field_updated_at:
  content: '2026-12-30T23:38:49.855Z'
labels:
  - web
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-97
priority: medium
type: enhancement
ordinal: 665000
workflow_history:
  - at: '2026-12-30T23:36:45Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-97. A live example shows its preview above its code, with no way to switch between them as other UI library sites do. UI pages already have an "On this page" list (apps/web/src/components/UiComponentPage.stsx), but it sits inline after the intro, so it is easy to miss on long pages. Base UI's, Radix's and shadcn's sites are the references.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each live example has a Preview/Code toggle that works with the keyboard and screen readers
- [ ] #2 UI pages have a sticky On this page nav with anchors to their sections, which adapts to narrow screens
- [ ] #3 Every page reflows at 320 px with no horizontal scroll
<!-- AC:END -->
