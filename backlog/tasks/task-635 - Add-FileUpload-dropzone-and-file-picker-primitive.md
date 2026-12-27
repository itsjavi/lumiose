---
id: TASK-635
title: Add FileUpload dropzone and file picker primitive
status: To Do
assignee: []
created_date: '2026-12-27T03:47:56Z'
updated_date: '2026-12-27T04:19:04Z'
field_updated_at:
  content: '2026-12-27T04:19:04.080Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 627000
workflow_history:
  - at: '2026-12-27T03:47:58Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Accessible file picking with drag-and-drop dropzones, accept/size/count validation, file list removal, and native Form/Field submission is one of the most common gaps after Base UI parity and also provides the reusable behavioral half behind attachment inputs in chat/prompt composers.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 FileUpload compound primitive (Root, Dropzone, Trigger, Input, Clear, List, Item, ItemName, ItemSize, ItemRemove per decision-91) wraps a real <input type="file"> (working without JS in native forms) and adds a keyboard- and pointer-accessible dropzone with data-dragging state
- [ ] #2 Validates accept, maxFileSize, and maxFiles client-side with clear rejection callbacks/events while keeping native form submission and FieldContext integration (id, name, disabled, aria-describedby, aria-invalid)
- [ ] #3 Styled in default.css following DESIGN.md across light, dark, forced-colors, RTL, and 320px reflow without encoding drag or error state by hue alone
- [ ] #4 Exported from @lumiose/ui and @lumiose/ui/file-upload, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
