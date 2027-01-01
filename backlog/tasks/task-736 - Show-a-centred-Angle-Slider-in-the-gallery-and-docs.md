---
id: TASK-736
title: Show a centred Angle Slider in the gallery and docs
status: Done
assignee: []
created_date: '2027-01-01T20:06:56Z'
updated_date: '2027-01-01T20:24:01Z'
field_updated_at:
  status: '2027-01-01T20:24:01.564Z'
  content: '2027-01-01T20:24:01.564Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-736-gallery.png
  - backlog/assets/task-736-gallery-dark.png
  - backlog/assets/task-736-ring.png
  - backlog/assets/task-736-content-dark.png
  - backlog/assets/task-736-dial-mobile.png
ordinal: 735000
workflow_history:
  - at: '2027-01-01T20:06:58Z'
    status: To Do
  - at: '2027-01-01T20:09:13Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T20:24:01Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The first Angle Slider example supplies both the component page and gallery. The current example pairs a label and numeric editor above a dial offset by its fixed wrapper. The dial also works with a standalone accessible name and readout after upgrade.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Verify the agreed first example in the gallery and docs with pointer and keyboard input.
- [x] #2 Explain native form submission and the fallback without JavaScript, and keep an example with the numeric editor.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Make the ring the themed default, preserve the original dial, support centre content and retain a labelled numeric editor in the form example. Verify the copied and bundled styles, keyboard and pointer operation, accessibility, and gallery and docs previews.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The themed wrapper accepts ring and dial. The shared stylesheet defaults to the ring for both new and existing markup. A readout inside Control references the root so that a slider without Input has no dangling output reference. The three previews and gallery control were within 0.02 CSS pixels of horizontal centre at 390px and 1280px in development. The CLI copied both files unchanged. Angle Slider fixture checks in Chromium development and production, Firefox and WebKit had 55 passes and one production-only skip in development.

Implemented in e4a8faa4 on main. Gallery, docs and form example alignment, readouts, accessible names, keyboard and pointer checks passed in Chromium, Firefox and WebKit. Both the Angle Slider and Alert pages passed axe in both schemes in all three engines. Verified dragging, script-free readout and native input, copied styles with a custom primary colour in RTL, and the interactive Alert variants. The attached gallery includes the single success alert from 7fe63a2c. All three docs checks and the theme check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Themed Angle Slider defaults to a ring. The examples show a centred value, custom content and the original dial with its optional form input. Include Input for native editing and submission without JavaScript.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T20:08:10Z by @codex

> How should the ring be exposed? Suggested: an optional variant="ring" on the themed AngleSlider.Root. Put AngleSlider.Value or custom display content directly inside AngleSlider.Control alongside AngleSlider.Thumb. Keep the existing dial when variant is omitted. Show the centred ring with a live degree value first in the docs and gallery, and keep the dial with number input as a form example. The example without an input needs JavaScript to edit the angle.

Answered 2027-01-01T20:09:09Z by @codex

> Use the themed ring with centre content alongside the thumb. Show it first in the gallery and docs. The follow-up makes the ring the default variant and keeps the original clock-style dial as the alternative.

### Q2

Asked 2027-01-01T20:09:10Z by @codex

> What should the original clock-style variant be called? Suggested: variant="dial", paired with variant="ring". This names its appearance and keeps secondary available for colour emphasis. The ring is the default when variant is omitted.

Answered 2027-01-01T20:11:40Z by @codex

> Use variant="dial" for the original clock style. The ring is the default and can also be selected with variant="ring".
<!-- SECTION:QUESTIONS:END -->
