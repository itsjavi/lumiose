---
id: TASK-669
title: Export FormValues from the @lumiose/ui root
status: Done
assignee: []
created_date: '2026-12-30T23:36:36Z'
updated_date: '2026-12-31T00:47:36Z'
field_updated_at:
  content: '2026-12-31T00:47:36.566Z'
  status: '2026-12-31T00:47:36.565Z'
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
  - at: '2026-12-31T00:47:36Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
packages/ui/src/form/form.tsx:13 exports `FormValues`, but packages/ui/src/index.ts doesn't, so `import type { FormValues } from "@lumiose/ui"` fails with TS2305 (doc-14 finding 17).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `FormValues` is importable from @lumiose/ui
- [x] #2 A test checks that every type a component entry exports is also exported from the root
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
FormValues is exported from @lumiose/ui (packages/ui/src/index.ts). packages/ui/src/root-types.test.ts fails when a component entry exports a type the root does not; it failed on FormValues before the fix and passes now. Menu's MenuContextValue and MenubarContextValue are allowed as internal (shared with Context Menu and Menubar). Checked: the test, @lumiose/ui typecheck, docs:check.
<!-- SECTION:FINAL_SUMMARY:END -->
