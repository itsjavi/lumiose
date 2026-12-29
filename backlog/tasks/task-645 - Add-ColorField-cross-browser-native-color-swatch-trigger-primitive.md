---
id: TASK-645
title: Add ColorField cross-browser native color swatch trigger primitive
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:26Z'
updated_date: '2026-12-29T09:03:42Z'
field_updated_at:
  status: '2026-12-29T08:57:27.574Z'
  assignee: '2026-12-29T08:37:20.440Z'
  content: '2026-12-29T09:03:42.573Z'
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
  - packages/ui/src/color-field/color-field.tsx
  - packages/ui/src/color-field/color-field.script.ts
  - packages/ui/src/color-field/color-field.css
  - packages/ui/src/color-field/color-field.test.tsx
  - packages/ui/src/color-field/color-field.script.dom.test.ts
  - packages/ui/src/color-field/color-field.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/color-field.md
  - packages/ui/docs/README.md
  - packages/ui/docs/theming.md
  - apps/web/src/content/ui-gallery.ts
  - examples/ui-e2e/e2e/color-field.e2e.ts
priority: high
type: feature
ordinal: 637000
workflow_history:
  - at: '2026-12-29T08:03:29Z'
    status: To Do
  - at: '2026-12-29T08:37:20Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T08:57:27Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Native <input type="color"> controls render inconsistently across Chrome, Firefox, and Safari, while showPicker()-only button wrappers break on iOS Safari and hide native color-input semantics. ColorField overlays a real <input type="color"> transparently over a consistent visual swatch once :defined so every desktop and mobile browser opens the native picker directly with one tab stop and exact popover anchoring.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement ColorField (Root, Trigger, Swatch, Value) on <lu-color-field> by transparently overlaying a real <input type="color"> over Trigger once :defined so desktop Chrome, Firefox, macOS Safari, and iOS Safari open the native picker directly with one tab stop and native popover anchoring
- [x] #2 Support value/defaultValue (bind:value), onValueChange, onValueCommitted, name, form, required, disabled, native list/presets (<datalist>), forward-compatible alpha and colorspace attributes, FieldContext wiring, Form values refill, form reset, and visible native <input type="color"> no-JS fallback
- [x] #3 Style .lu-color-field in default.css using --lu-color, explicit forced-color-adjust: none on the swatch fill with high-contrast borders, >=24x24px target (36px standard), single focus ring on :focus-visible, RTL, and 320px reflow, plus docs recipe for composing with InputGroup and Input
- [x] #4 Export from @lumiose/ui and @lumiose/ui/color-field, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implement ColorField (Root, Trigger, Swatch, Value) on <lu-color-field> with transparently overlaid <input type=color> once :defined for cross-browser Chrome/Firefox/macOS/iOS Safari native picker triggering
2. Support bind:value, onValueChange, onValueCommitted, name/form/required/disabled, list/presets (<datalist>), alpha/colorspace passthrough, FieldContext/Form refill/reset, and visible native <input type=color> no-JS fallback
3. Add color-field.css (@layer lu.core), .lu-color-field styles in default.css (--lu-color, forced-color-adjust: none on swatch fill, >=24x24px / 36px target, single focus ring), exports, size.ts entry, docs page (with InputGroup composition recipe), and ui-gallery category
4. Add unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main via cherry-pick from 9620438b (cleanly resolved additive conflicts in ui-gallery.ts, page.stsx, package.json, size.ts, index.ts, styles.css, and default.css, updated README.md and theming.md, and regenerated llms.txt/llms-full.txt and ui:demos). Verified color-field unit/dom/types + cli ui.test.ts + ui-demos.test.ts + docs:check on main, plus full @lumiose/ui test (129 files, 976 tests), typecheck, lint, oxfmt, and Playwright e2e/color-field.e2e.ts (9/9 passed).

Visual verification in /ui/color-field (light, dark, 390px, 0 console errors, 0 horizontal overflow): backlog/assets/task-645-color-field-light.png, backlog/assets/task-645-color-field-dark.png, backlog/assets/task-645-color-field-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added ColorField primitive (Root, Trigger, Swatch, Value) on <lu-color-field> transparently overlaying a real native <input type=color> once :defined for cross-browser Chrome, Firefox, macOS Safari, and iOS Safari picker triggering with one tab stop and exact popover anchoring, presets <datalist>, alpha/colorspace passthrough, FieldContext/Form refill/reset/bind:value, zero-JS visible native input fallback, .lu-color-field theme styling (with forced-color-adjust: none on swatch fill and InputGroup composition), docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
