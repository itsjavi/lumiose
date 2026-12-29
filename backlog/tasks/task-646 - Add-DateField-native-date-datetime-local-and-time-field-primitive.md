---
id: TASK-646
title: Add DateField native date, datetime-local, and time field primitive
status: To Do
assignee: []
created_date: '2026-12-29T08:03:29Z'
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
ordinal: 638000
workflow_history:
  - at: '2026-12-29T08:03:31Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Native date, datetime-local, and time inputs expose inconsistent browser picker icons, while blindly overlaying an opacity: 0 date input creates 3-6 invisible shadow-DOM tab stops on desktop and showPicker() is unsupported on iOS Safari. DateField mirrors PasswordField with a visible, typeable native input and a consistent calendar/clock Trigger button in one outer frame.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement DateField (Root, Input, Trigger) on <lu-date-field> wrapping a visible, typeable native <input> supporting type="date" | "datetime-local" | "time" | "month" | "week" (default "date") without invisible multi-segment tab traps
- [ ] #2 Hide inconsistent UA calendar/clock indicators via CSS while DateField.Trigger invokes input.showPicker() inside try/catch with input.focus() fallback on platforms without showPicker() (such as iOS Safari), keeping Trigger hidden without JS
- [ ] #3 Integrate with FieldContext, Form values refill, onFormReset, bind:value, min/max/step, localized trigger labels, and :empty --lu-icon-calendar / --lu-icon-clock masks inside single-frame .lu-date-field styling across light, dark, forced-colors, RTL, and 320px views
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/date-field, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
