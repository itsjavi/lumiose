---
id: TASK-647
title: Add AngleSlider rotary angle dial primitive
status: To Do
assignee: []
created_date: '2026-12-29T08:03:31Z'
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
priority: medium
type: feature
ordinal: 639000
workflow_history:
  - at: '2026-12-29T08:03:34Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Picking rotational values such as gradient directions, compass bearings, or transform angles with a linear slider fails to wrap across 0/360 degrees and lacks circular visual affordance. AngleSlider provides a single-value modulo-360 rotary dial with 2D pointer math, full slider keyboard semantics, tick markers, and a native numeric no-JS form fallback.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement AngleSlider (Root, Label, Control, Thumb, MarkerGroup, Marker, Value, Input) on <lu-angle-slider> with modulo-360 wrap-around (0-359, 0 deg at 12 o clock clockwise), step (default 1), largeStep (default 15), bind:value, onValueChange, onValueCommitted, format, and locale
- [ ] #2 Support single-pointer click and drag via atan2 on Control, full slider keyboard controls (Arrow keys, PageUp/PageDown, Shift+Arrow, Home/End) on Thumb (role="slider"), FieldContext / Form refill / form reset, and visible <input type="number" min="0" max="359"> no-JS fallback
- [ ] #3 Expose --lu-angle, --lu-marker-value, and marker data-state="at-value|under-value|over-value" and style .lu-angle-slider in default.css for light, dark, forced-colors, RTL, and 320px reflow without encoding state by hue alone
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/angle-slider, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
