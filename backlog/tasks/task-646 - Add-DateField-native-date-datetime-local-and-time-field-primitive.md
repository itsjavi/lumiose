---
id: TASK-646
title: Add DateField native date, datetime-local, and time field primitive
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:29Z'
updated_date: '2026-12-29T09:03:43Z'
field_updated_at:
  status: '2026-12-29T08:52:22.869Z'
  assignee: '2026-12-29T08:37:23.456Z'
  content: '2026-12-29T09:03:43.229Z'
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
  - packages/ui/src/date-field/date-field.tsx
  - packages/ui/src/date-field/date-field.script.ts
  - packages/ui/src/date-field/date-field.css
  - packages/ui/src/date-field/date-field.test.tsx
  - packages/ui/src/date-field/date-field.script.dom.test.ts
  - packages/ui/src/date-field/date-field.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/date-field.md
  - apps/web/src/content/ui-gallery.ts
  - examples/ui-e2e/e2e/date-field.e2e.ts
priority: high
type: feature
ordinal: 638000
workflow_history:
  - at: '2026-12-29T08:03:31Z'
    status: To Do
  - at: '2026-12-29T08:37:23Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T08:52:22Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Native date, datetime-local, and time inputs expose inconsistent browser picker icons, while blindly overlaying an opacity: 0 date input creates 3-6 invisible shadow-DOM tab stops on desktop and showPicker() is unsupported on iOS Safari. DateField mirrors PasswordField with a visible, typeable native input and a consistent calendar/clock Trigger button in one outer frame.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement DateField (Root, Input, Trigger) on <lu-date-field> wrapping a visible, typeable native <input> supporting type="date" | "datetime-local" | "time" | "month" | "week" (default "date") without invisible multi-segment tab traps
- [x] #2 Hide inconsistent UA calendar/clock indicators via CSS while DateField.Trigger invokes input.showPicker() inside try/catch with input.focus() fallback on platforms without showPicker() (such as iOS Safari), keeping Trigger hidden without JS
- [x] #3 Integrate with FieldContext, Form values refill, onFormReset, bind:value, min/max/step, localized trigger labels, and :empty --lu-icon-calendar / --lu-icon-clock masks inside single-frame .lu-date-field styling across light, dark, forced-colors, RTL, and 320px views
- [x] #4 Export from @lumiose/ui and @lumiose/ui/date-field, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implement DateField (Root, Input, Trigger) on <lu-date-field> wrapping visible typeable <input type=date|datetime-local|time|month|week> mirroring PasswordField single-frame geometry
2. Hide inconsistent UA calendar/clock indicators in CSS while Trigger invokes input.showPicker() in try/catch with input.focus() fallback and stays hidden without JS
3. Integrate FieldContext, Form refill/reset, bind:value, min/max/step, localized dateFieldLabels, :empty --lu-icon-calendar/--lu-icon-clock masks in .lu-date-field, exports, size.ts entry, docs page, and ui-gallery category
4. Add unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 176d5146 (cherry-picked cleanly from 5022fdd7). Verified date-field unit/dom/types + cli ui.test.ts + ui-demos.test.ts + docs:check on main, plus full @lumiose/ui test (129 files, 973 tests), typecheck, lint, oxfmt, and Playwright e2e/date-field.e2e.ts (12/12 passed).

Visual verification in /ui/date-field (light, dark, 390px, 0 console errors, 0 horizontal overflow): backlog/assets/task-646-date-field-light.png, backlog/assets/task-646-date-field-dark.png, backlog/assets/task-646-date-field-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added DateField primitive (Root, Input, Trigger) on <lu-date-field> wrapping visible typeable native date, datetime-local, time, month, and week inputs with FieldContext/Form refill/reset/bind:value, CSS hiding of UA indicators, try/catch showPicker() with focus() fallback, zero-JS fallback, localized dateFieldLabels, :empty --lu-icon-calendar/--lu-icon-clock single-frame .lu-date-field styling, docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
