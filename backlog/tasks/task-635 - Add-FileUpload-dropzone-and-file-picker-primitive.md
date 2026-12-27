---
id: TASK-635
title: Add FileUpload dropzone and file picker primitive
status: Done
assignee: []
created_date: '2026-12-27T03:47:56Z'
updated_date: '2026-12-27T06:55:47Z'
field_updated_at:
  content: '2026-12-27T06:55:47.534Z'
  status: '2026-12-27T06:55:47.534Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/file-upload/file-upload.tsx
  - packages/ui/src/file-upload/file-upload.script.ts
  - packages/ui/src/file-upload/file-upload.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/file-upload.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 627000
workflow_history:
  - at: '2026-12-27T03:47:58Z'
    status: To Do
  - at: '2026-12-27T06:55:47Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Accessible file picking with drag-and-drop dropzones, accept/size/count validation, file list removal, and native Form/Field submission is one of the most common gaps after Base UI parity and also provides the reusable behavioral half behind attachment inputs in chat/prompt composers.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 FileUpload compound primitive (Root, Dropzone, Trigger, Input, Clear, List, Item, ItemName, ItemSize, ItemRemove per decision-91) wraps a real <input type="file"> (working without JS in native forms) and adds a keyboard- and pointer-accessible dropzone with data-dragging state
- [x] #2 Validates accept, maxFileSize, and maxFiles client-side with clear rejection callbacks/events while keeping native form submission and FieldContext integration (id, name, disabled, aria-describedby, aria-invalid)
- [x] #3 Styled in default.css following DESIGN.md across light, dark, forced-colors, RTL, and 320px reflow without encoding drag or error state by hue alone
- [x] #4 Exported from @lumiose/ui and @lumiose/ui/file-upload, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 74928c43 (cherry-picked from bb8971f0; cleanly resolved package.json, size.ts, index.ts, styles.css, default.css conflicts and regenerated llms.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (113/113 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/file-upload.e2e.ts (10/10 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added FileUpload primitive (Root, Dropzone, Trigger, Input wrapping native <input type=file>, Clear, List, Item, ItemName, ItemSize, ItemRemove) with zero-JS native form fallback, drag-and-drop data-dragging state, accept/maxFileSize/maxFiles validation with rejection callbacks/events, DataTransfer syncing, focus restoration, FieldContext integration, RTL bidi-isolated file sizes, monochrome-accessible default.css styling, exports, docs, /ui gallery demo, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
