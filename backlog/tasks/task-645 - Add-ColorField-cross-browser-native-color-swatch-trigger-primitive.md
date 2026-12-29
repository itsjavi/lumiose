---
id: TASK-645
title: Add ColorField cross-browser native color swatch trigger primitive
status: To Do
assignee: []
created_date: '2026-12-29T08:03:26Z'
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
ordinal: 637000
workflow_history:
  - at: '2026-12-29T08:03:29Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Native <input type="color"> controls render inconsistently across Chrome, Firefox, and Safari, while showPicker()-only button wrappers break on iOS Safari and hide native color-input semantics. ColorField overlays a real <input type="color"> transparently over a consistent visual swatch once :defined so every desktop and mobile browser opens the native picker directly with one tab stop and exact popover anchoring.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement ColorField (Root, Trigger, Swatch, Value) on <lu-color-field> by transparently overlaying a real <input type="color"> over Trigger once :defined so desktop Chrome, Firefox, macOS Safari, and iOS Safari open the native picker directly with one tab stop and native popover anchoring
- [ ] #2 Support value/defaultValue (bind:value), onValueChange, onValueCommitted, name, form, required, disabled, native list/presets (<datalist>), forward-compatible alpha and colorspace attributes, FieldContext wiring, Form values refill, form reset, and visible native <input type="color"> no-JS fallback
- [ ] #3 Style .lu-color-field in default.css using --lu-color, explicit forced-color-adjust: none on the swatch fill with high-contrast borders, >=24x24px target (36px standard), single focus ring on :focus-visible, RTL, and 320px reflow, plus docs recipe for composing with InputGroup and Input
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/color-field, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
