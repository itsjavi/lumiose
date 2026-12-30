---
id: TASK-648
title: Add Editable inline text editing primitive with Input and Textarea support
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:34Z'
updated_date: '2026-12-30T07:39:37Z'
field_updated_at:
  status: '2026-12-30T07:31:20.936Z'
  assignee: '2026-12-29T10:11:38.243Z'
  content: '2026-12-30T07:39:37.852Z'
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
modified_files:
  - packages/ui/src/editable/editable.tsx
  - packages/ui/src/editable/editable.script.ts
  - packages/ui/src/editable/editable.css
  - packages/ui/src/editable/editable.test.tsx
  - packages/ui/src/editable/editable.script.dom.test.ts
  - packages/ui/src/editable/editable.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/editable.md
  - apps/web/src/content/ui-gallery.ts
  - examples/ui-e2e/e2e/editable.e2e.ts
priority: high
type: feature
ordinal: 640000
workflow_history:
  - at: '2026-12-29T08:03:36Z'
    status: To Do
  - at: '2026-12-29T10:11:38Z'
    from: To Do
    status: In Progress
  - at: '2026-12-30T07:31:20Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In-place renaming and inline editing of titles, profile fields, and notes require coordinated preview-to-input switching, IME-safe commit handling, cancel-without-blur-race protection, Escape isolation inside dialogs, and focus restoration. Editable provides these behaviors for both single-line Input and multiline Textarea with native form fallback when JS is absent.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement Editable (Root, Label, Area, Preview, Input, Textarea, Control, EditTrigger, SubmitTrigger, CancelTrigger) on <lu-editable> with bind:value, bind:editing, onValueCommit, onValueRevert, activationMode (default "click", plus "dblclick", "focus", "none"), submitMode (default "both"), selectOnFocus, autoResize, and no-JS fallback rendering the native control directly
- [x] #2 Handle IME-safe commit (isComposing || keyCode === 229), Enter to commit on Input (Cmd/Ctrl+Enter on Textarea), Escape to revert and stop propagation inside <dialog>, relatedTarget guard so clicking CancelTrigger/SubmitTrigger never races with blur-submit, and focus restoration with preventScroll
- [x] #3 Integrate with FieldContext, Form values refill, and form reset; style .lu-editable in default.css with :empty --lu-icon-pencil, --lu-icon-check, and --lu-icon-x masks and localized trigger labels across light, dark, forced-colors, RTL, and 320px views
- [x] #4 Export from @lumiose/ui and @lumiose/ui/editable, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implement Editable (Root, Label, Area, Preview, Input, Textarea, Control, EditTrigger, SubmitTrigger, CancelTrigger) on <lu-editable> with bind:value, bind:editing, onValueCommit, onValueRevert, activationMode (default click, plus dblclick/focus/none), submitMode (default both), selectOnFocus, autoResize, and native control no-JS fallback
2. Handle IME-safe commit (isComposing || keyCode === 229), Enter on Input / Cmd+Ctrl+Enter on Textarea, Escape revert stopping propagation inside <dialog>, relatedTarget blur guard for CancelTrigger/SubmitTrigger, and focus restoration with preventScroll
3. Integrate FieldContext, Form refill, form reset, localized editableLabels, and :empty --lu-icon-pencil/--lu-icon-check/--lu-icon-x masks in editable.css and .lu-editable in default.css (light/dark/forced-colors/RTL/320px)
4. Wire exports, size.ts, docs/editable.md, README.md, theming.md, ui-gallery.ts, llms.txt, ui:demos, and add unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fixed four issues before landing: (1) added !important to @layer lu.core visibility-gating display: none rules in editable.css so @layer lu.theme display: block cannot reveal hidden controls, (2) updated #syncPreview() to mutate existing Text nodes in place and synced host.value unconditionally from controlled effects so island signal updates reflect cleanly, (3) switched #onReset from queueMicrotask to setTimeout to match form/reset.ts after native form resets, and (4) styled disabled Preview with --lu-muted-foreground instead of opacity: 0.5 for >= 4.5:1 WCAG contrast. Verified 26/26 unit/DOM/type/docs/demo tests, docs:check, typecheck, oxlint (0 warnings/errors), oxfmt, and 12/12 Playwright WCAG 2.2 AA e2e tests.

Visual verification on live /ui/editable (light, dark, 390px phone; 0 console/page errors, 0 LUM warnings, 0 horizontal overflow, click/edit/Enter live check passed) and /editable states (resting, single-line & multiline editing, Dialog Escape-isolation editing, invalid/disabled/readOnly, no-JS fallback): backlog/assets/task-648-editable-light.png, backlog/assets/task-648-editable-dark.png, backlog/assets/task-648-editable-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Editable inline text editing primitive (Root, Label, Area, Preview, Input, Textarea, Control, EditTrigger, SubmitTrigger, CancelTrigger) on <lu-editable> with click/dblclick/focus/none activation, IME-safe Enter and Cmd/Ctrl+Enter commits, Escape isolation inside <dialog>, pointerdown-guarded blur submission, autoResize, bind:value/bind:editing, FieldContext/Form refill/reset, zero-JS native control fallback, monochrome .lu-editable theme styles with :empty --lu-icon-pencil/check/x masks, docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
