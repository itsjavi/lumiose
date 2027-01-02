---
id: TASK-703.4
title: Render and nativeButton on category B parts
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:20:01Z'
updated_date: '2027-01-02T20:10:31Z'
field_updated_at:
  status: '2027-01-02T19:06:09.812Z'
  assignee: '2027-01-02T18:53:17.632Z'
  content: '2027-01-02T20:10:31.313Z'
labels:
  - ui
  - dx
dependencies:
  - TASK-703.1
  - TASK-703.2
documentation:
  - doc-18
decisions:
  - decision-112
modified_files:
  - packages/ui/src/native.tsx
  - packages/ui/src/non-native-button.script.ts
  - examples/ui-e2e/src/islands/Composition.tsx
  - packages/vite/src/client-scripts.test.ts
  - packages/ui/src/number-field/number-field.script.ts
parent_task_id: TASK-703
type: feature
ordinal: 721000
workflow_history:
  - at: '2027-01-01T13:20:04Z'
    status: To Do
  - at: '2027-01-02T18:53:17Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T19:06:09Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Give every category B part in doc-18's appendix a function `render` that must return the native <button> or <a> with every prop forwarded. Button parts also take `nativeButton={false}`: the function may return another element and the part's script supplies role="button", tabindex, Enter (keydown) and Space (keyup) activation and aria-disabled handling. Document that such a trigger needs JavaScript (commandfor only works on a real button).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each B part works with a design-system Button or router Link that forwards props, including commandfor, form and disabled behaviour
- [x] #2 With nativeButton={false}, a div or link trigger has the button role, keyboard activation and disabled handling once its script runs, with e2e tests in Chromium, Firefox and WebKit
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Forward button and link props to native renderers and load a keyboard and command bridge only for non-native buttons. Check focus, disabled controls and activation in all three Linux browsers.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
All 55 button and link parts forwarded to a native design button or router link in the inventory app. Checked the default and custom elements, roles, names, generated ids, command and link attributes before and after hydration. The 20 Playwright composition cases passed on Linux Chromium dev and production, Firefox and WebKit. They cover a non-native div and anchor, one activation for Enter and Space, disabled controls, form submission and dialog commands. Both reactive pagination tests pass after retaining live props around Dynamic.

Verified with a production Vite fixture that native Tabs load only the Tabs script. A second page using a div as a tab loads both Tabs and the optional non-native button script. The focused build test passed.

CI found that Number Field loaded an extra shared button helper. Steppers keep the keyboard stop on the input, so they now update disabled state without restoring tabindex or importing the helper. Verified that the native page still loads only Field and Number Field and that a custom stepper keeps tabindex -1 after reaching and leaving the limit. The focused field suite passed 11 checks with one existing skip in Chromium, Firefox and WebKit.

CI parity found that Chromium resized the unstyled number input in the new composition fixture when removing its native spinners. Used the same themed group as the Number Field examples. The unchanged comparison passed in both themes for dev and production Chromium and the custom stepper check passed in all three Linux browsers.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added function renderers to native button and link parts and the opt-in non-native button script. Reserved native form behavior for real buttons.
<!-- SECTION:FINAL_SUMMARY:END -->
