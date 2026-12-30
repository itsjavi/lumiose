---
id: TASK-647
title: Add AngleSlider rotary angle dial primitive
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:31Z'
updated_date: '2026-12-30T07:39:37Z'
field_updated_at:
  status: '2026-12-30T07:26:26.909Z'
  assignee: '2026-12-29T10:11:35.625Z'
  content: '2026-12-30T07:39:37.243Z'
labels: []
milestone: m-18
dependencies: []
documentation:
  - packages/ui/DESIGN.md
  - doc-9
decisions:
  - decision-62
  - decision-90
  - decision-92
modified_files:
  - packages/ui/src/angle-slider/angle-slider.tsx
  - packages/ui/src/angle-slider/angle-slider.script.ts
  - packages/ui/src/angle-slider/angle-slider.css
  - packages/ui/src/angle-slider/format.ts
  - packages/ui/src/angle-slider/angle-slider.test.tsx
  - packages/ui/src/angle-slider/angle-slider.script.dom.test.ts
  - packages/ui/src/angle-slider/angle-slider.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/angle-slider.md
  - apps/web/src/content/ui-gallery.ts
  - examples/ui-e2e/e2e/angle-slider.e2e.ts
priority: medium
type: feature
ordinal: 639000
workflow_history:
  - at: '2026-12-29T08:03:34Z'
    status: To Do
  - at: '2026-12-29T10:11:35Z'
    from: To Do
    status: In Progress
  - at: '2026-12-30T07:26:26Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Picking rotational values such as gradient directions, compass bearings, or transform angles with a linear slider fails to wrap across 0/360 degrees and lacks circular visual affordance. AngleSlider provides a single-value modulo-360 rotary dial with 2D pointer math, full slider keyboard semantics, tick markers, and a native numeric no-JS form fallback.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement AngleSlider (Root, Label, Control, Thumb, MarkerGroup, Marker, Value, Input) on <lu-angle-slider> with modulo-360 wrap-around (0-359, 0 deg at 12 o clock clockwise), step (default 1), largeStep (default 15), bind:value, onValueChange, onValueCommitted, format, and locale
- [x] #2 Support single-pointer click and drag via atan2 on Control, full slider keyboard controls (Arrow keys, PageUp/PageDown, Shift+Arrow, Home/End) on Thumb (role="slider"), FieldContext / Form refill / form reset, and visible <input type="number" min="0" max="359"> no-JS fallback
- [x] #3 Expose --lu-angle, --lu-marker-value, and marker data-state="at-value|under-value|over-value" and style .lu-angle-slider in default.css for light, dark, forced-colors, RTL, and 320px reflow without encoding state by hue alone
- [x] #4 Export from @lumiose/ui and @lumiose/ui/angle-slider, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implement AngleSlider (Root, Label, Control, Thumb, MarkerGroup, Marker, Value, Input) on <lu-angle-slider> with modulo-360 wrap-around (0-359, 0 deg at 12 o clock clockwise), step (default 1), largeStep (default 15), bind:value, onValueChange, onValueCommitted, format, and locale
2. Add atan2 single-pointer click & drag on Control, full slider keyboard semantics on Thumb (role=slider, Arrow/PageUp/PageDown/Shift+Arrow/Home/End), FieldContext / Form refill / form reset, and visible native <input type=number min=0 max=359> no-JS fallback
3. Add angle-slider.css (@layer lu.core) and .lu-angle-slider theme styles in default.css (--lu-angle, --lu-marker-value, marker data-state=at-value|under-value|over-value, light/dark/forced-colors/RTL/320px)
4. Wire exports, size.ts, docs/angle-slider.md, README.md, theming.md, ui-gallery.ts, llms.txt, ui:demos, and add unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fixed three issues before landing: (1) flagged pending form reset so MutationObserver on <output> does not overwrite the reset input value before #onReset runs, (2) added min-inline-size: 4ch on output[data-value] to prevent horizontal dial center shift between 1- and 3-digit angles, and (3) dropped opacity: 0.65 on disabled output[data-value] so WCAG 1.4.3 contrast stays >= 4.5:1 in light and dark. Verified 28/28 unit/DOM/type/docs/demo tests, docs:check, typecheck, oxlint (0 warnings/errors), oxfmt, and 12/12 Playwright WCAG 2.2 AA e2e tests.

Visual verification on live /ui/angle-slider (light, dark, 390px phone; 0 console/page errors, 0 LUM warnings, 0 horizontal overflow, keyboard ArrowUp live check passed) and /angle-slider states (dial drag/focus, Field invalid/readOnly/disabled, RTL, no-JS fallback): backlog/assets/task-647-angle-slider-light.png, backlog/assets/task-647-angle-slider-dark.png, backlog/assets/task-647-angle-slider-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added AngleSlider rotary angle dial primitive (Root, Label, Control, Thumb, MarkerGroup, Marker, Value, Input) on <lu-angle-slider> with modulo-360 clockwise angle math, single-pointer click and pointer-captured drag via atan2, full APG slider keyboard navigation with wrap-around, live marker data-state, FieldContext/Form refill/reset/bind:value, native numeric input no-JS fallback, monochrome .lu-angle-slider theme styles (zero layout jump, forced-colors, RTL, 320px reflow), docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
