---
id: TASK-669
title: Export FormValues from the @lumiose/ui root
status: To Do
assignee: []
created_date: '2026-12-30T23:36:36Z'
updated_date: '2026-12-30T23:38:47Z'
field_updated_at:
  content: '2026-12-30T23:38:47.965Z'
labels:
  - ui
  - dx
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: low
type: bug
ordinal: 662000
workflow_history:
  - at: '2026-12-30T23:36:38Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
packages/ui/src/form/form.tsx:13 exports `FormValues`, but packages/ui/src/index.ts doesn't, so `import type { FormValues } from "@lumiose/ui"` fails with TS2305 (doc-14 finding 17).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `FormValues` is importable from @lumiose/ui
- [ ] #2 A test checks that every type a component entry exports is also exported from the root
<!-- AC:END -->
