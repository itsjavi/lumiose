---
id: TASK-648
title: Add Editable inline text editing primitive with Input and Textarea support
status: To Do
assignee: []
created_date: '2026-12-29T08:03:34Z'
labels: []
milestone: m-18
dependencies:
  - TASK-642
documentation:
  - packages/ui/DESIGN.md
  - doc-9
decisions:
  - decision-62
  - decision-90
  - decision-92
priority: high
type: feature
ordinal: 640000
workflow_history:
  - at: '2026-12-29T08:03:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In-place renaming and inline editing of titles, profile fields, and notes require coordinated preview-to-input switching, IME-safe commit handling, cancel-without-blur-race protection, Escape isolation inside dialogs, and focus restoration. Editable provides these behaviors for both single-line Input and multiline Textarea with native form fallback when JS is absent.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement Editable (Root, Label, Area, Preview, Input, Textarea, Control, EditTrigger, SubmitTrigger, CancelTrigger) on <lu-editable> with bind:value, bind:editing, onValueCommit, onValueRevert, activationMode (default "click", plus "dblclick", "focus", "none"), submitMode (default "both"), selectOnFocus, autoResize, and no-JS fallback rendering the native control directly
- [ ] #2 Handle IME-safe commit (isComposing || keyCode === 229), Enter to commit on Input (Cmd/Ctrl+Enter on Textarea), Escape to revert and stop propagation inside <dialog>, relatedTarget guard so clicking CancelTrigger/SubmitTrigger never races with blur-submit, and focus restoration with preventScroll
- [ ] #3 Integrate with FieldContext, Form values refill, and form reset; style .lu-editable in default.css with :empty --lu-icon-pencil, --lu-icon-check, and --lu-icon-x masks and localized trigger labels across light, dark, forced-colors, RTL, and 320px views
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/editable, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
