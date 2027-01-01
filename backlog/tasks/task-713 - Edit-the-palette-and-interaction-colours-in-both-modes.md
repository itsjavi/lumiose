---
id: TASK-713
title: Edit the palette and interaction colours in both modes
status: To Do
assignee: []
created_date: '2027-01-01T13:02:12Z'
updated_date: '2027-01-01T13:10:18Z'
field_updated_at:
  content: '2027-01-01T13:10:18.061Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-706
  - TASK-707
  - TASK-712
references:
  - apps/web/src/content/ui-theme.ts
  - apps/web/src/components/ThemePalette.stsx
  - packages/ui/themed/tokens.css
  - packages/ui/docs/theming.md
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-87
  - decision-91
  - decision-102
  - decision-110
type: feature
ordinal: 707000
workflow_history:
  - at: '2027-01-01T13:02:15Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An author should be able to start with a small change, then tune the exact colour that makes a pressed button or a warning panel difficult to read. Today the site reads a single palette block, including radius, with a parser that assumes simple values. Editing colours must not expose internal layout or icon properties.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every agreed colour role has a corresponding live example, including surfaces, text, muted colours, inputs, focus, selection, primary and secondary actions and all four message types. The controls support precise values and keyboard use.
- [ ] #2 Generate light and dark palettes with readable text, hover and pressed colours from base choices. When blue changes to green, a hand-edited navy hover in dark mode survives. Resetting that override restores the generated value without changing other overrides.
- [ ] #3 Compare normal, hovered, pressed, selected, focused, disabled and invalid states where applicable in real controls. Show feedback text, surface and edge together.
- [ ] #4 Test palette coverage against the shipped theme, including derived values. Reject invalid input without losing the last usable preview. Keep the existing theming swatches correct and cover the editor flow in site tests.
<!-- AC:END -->
