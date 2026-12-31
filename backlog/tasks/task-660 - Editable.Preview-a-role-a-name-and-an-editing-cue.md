---
id: TASK-660
title: 'Editable.Preview: a role, a name and an editing cue'
status: Done
assignee: []
created_date: '2026-12-30T23:36:12Z'
updated_date: '2026-12-31T12:58:54Z'
field_updated_at:
  status: '2026-12-31T12:58:54.434Z'
  content: '2026-12-31T12:58:54.435Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: high
type: bug
ordinal: 652000
workflow_history:
  - at: '2026-12-30T23:36:14Z'
    status: To Do
  - at: '2026-12-31T00:54:53Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:57:39Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T12:58:54Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Editable.Preview renders `<span data-preview tabindex="0">` (packages/ui/src/editable/editable.tsx:384): a focusable element with role generic, no link to the label (the label's `for` points at the hidden input), and nothing that says it can be edited, beside an Edit button that does the same (doc-13 F5, checked in the accessibility tree).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Screen readers get a role, the label's name and the fact that it is editable for the preview, or the preview leaves the tab order and EditTrigger carries the name
- [x] #2 At rest there is one tab stop per action
- [x] #3 axe and an accessibility-tree test cover it
- [x] #4 The Editable page's Keyboard and focus section matches
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Client script owns the preview's tabindex/role/aria-labelledby/aria-describedby (only attributes it set; caller's win), because they depend on whether an EditTrigger is rendered, which the server cannot know while rendering Preview (and the preview is hidden without JS).
2. With an EditTrigger: preview leaves the tab order, no role; the trigger is named 'Edit' + the field's label (aria-labelledby = trigger id + label ids).
3. Without one: an activatable preview is role=button, tabindex=0, named label + value, described by a hidden localized 'Edit' hint rendered by Root (plus the Field's description/error ids).
4. activationMode none, readOnly, disabled: no role, no tab stop.
5. Theme cue: hover draws the --lu-input frame; a button preview also shows --lu-icon-pencil on hover/focus-visible in reserved inline-end space; forced-colours mappings.
6. DOM tests per mode, e2e aria snapshot + tab order + description + axe; docs (editable.md, accessibility.md); screenshots.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented in 69d94ca4.

Design and rationale:
- With an EditTrigger, the trigger is the field's one keyboard entry point. Its name is "Edit" plus the label, via aria-labelledby = its own id and the label ids ("Edit Document title"; text children give "Rename Document title"; a caller's aria-label/aria-labelledby replace it). The preview has no tabindex and no role, so it reads as the value. A pointer still activates it per activationMode; "focus" also takes a click, because the preview can no longer take focus.
- Without one, an activatable preview is the entry point: role=button, tabindex=0, aria-labelledby = label ids and the preview id ("Meeting name Weekly sync"), aria-describedby = a hidden <span data-hint> with the localized "Edit" that Root renders, followed by the Field's description and error ids from the input. Enter/Space work in every mode but "none". A click with detail 0 (a screen reader's activation) also works in "dblclick" mode, because NVDA/JAWS browse mode activate a button by clicking it.
- activationMode="none", readOnly, disabled: no role, no tab stop.
- Why the client script owns these attributes: they depend on whether an EditTrigger is rendered, which Preview can't know during server rendering (it renders first). The preview is display:none until <lu-editable> is defined, so the attributes only matter once the script runs. The script only removes attributes it set, so a caller's tabindex/role/aria-* stay. Labels come from the input's aria-labelledby (Field) or its <label for>; a label without an id gets one.
- Why a hidden hint and not aria-description: aria-describedby referencing hidden text works in every browser and screen reader, and it can combine with the Field's description ids (aria-describedby would override aria-description).
- Compared with Ark UI (zag): its preview is role=button with tabIndex 0 whenever interactive, and its edit trigger is named only "Edit", so it keeps two tab stops. This design goes further.
- Theme cue (DESIGN.md): hover draws the frame the input will have (--lu-input, 3:1) on --lu-muted, which is a change of shape, not only of hue. A button preview also shows --lu-icon-pencil (0.875rem, currentColor) at the inline end on hover and focus-visible, in padding it always reserves, so nothing reflows. Focus keeps the existing 2px ring at -1px offset. Forced colours: the resting border was being forced to CanvasText, so every preview looked framed (this predates the task). It now maps to Canvas, hover to CanvasText, and the pencil uses forced-color-adjust:none with currentColor. No transition was added.

Evidence:
- Unit tests: packages/ui/src/editable 21 tests, with new DOM tests for each mode with and without EditTrigger, readOnly, disabled, dynamic trigger and mode changes, Field labelledby/describedby, caller attributes and the localized hint. pnpm --filter @lumiose/ui test: 1163 passed.
- e2e: examples/ui-e2e editable.e2e.ts 26 passed (dev and build). The new test checks the aria snapshots, the accessible description "Edit", Tab order (one stop per field), Enter/Space and focus return, and the pencil on focus and hover but not at rest. axe passes in light and dark, including the new fixture section without an EditTrigger.
- Screenshots: backlog/assets/task-660-editable-light.png, task-660-editable-dark.png, task-660-editable-forced-colors.png (hovered preview with a trigger, and a focused button preview with the pencil).

Not verified: no screen-reader pass (VoiceOver/NVDA) and no Firefox/WebKit Playwright run; only Chromium.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
With an EditTrigger, the trigger is the field's only tab stop and is named "Edit <label>"; the preview leaves the tab order and reads as the value, pointer activation follows activationMode, and focus returns to the trigger after save or cancel. Without an EditTrigger, the preview becomes a button named from the label and value, described as "Edit" (localized, via aria-describedby on a hidden element, combined with the field's description or error); Enter and Space start editing except in "none". activationMode="none", readOnly and disabled: plain text, no tab stop. The client script sets these attributes (whether an EditTrigger exists is known only after the preview renders on the server; the preview is hidden until then) and never overwrites the caller's. Theme cue: hover shows the input's frame; with no EditTrigger the pencil icon also shows on hover and keyboard focus, space reserved; forced colours frame only the hovered/focused preview. Checked: 21 Editable unit tests, 26 Editable e2e (dev and build, accessibility tree, tab order, axe light/dark), 1,163 UI tests; screenshots backlog/assets/task-660-editable-*.png. Not checked: screen readers, Firefox, WebKit.
<!-- SECTION:FINAL_SUMMARY:END -->
