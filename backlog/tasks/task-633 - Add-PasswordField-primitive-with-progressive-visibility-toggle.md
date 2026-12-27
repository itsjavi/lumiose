---
id: TASK-633
title: Add PasswordField primitive with progressive visibility toggle
status: To Do
assignee: []
created_date: '2026-12-27T03:47:50Z'
updated_date: '2026-12-27T04:18:44Z'
field_updated_at:
  content: '2026-12-27T04:18:44.125Z'
labels: []
milestone: m-17
dependencies:
  - TASK-630
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 625000
workflow_history:
  - at: '2026-12-27T03:47:53Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A password field with a reveal toggle has subtle UX, accessibility, and security details that apps routinely break: preserving caret/selection position across type toggles, accessible toggle button labeling and pressed state, reverting to masked type on form submission, and never refilling passwords from failed Form actions (decision-62). Named PasswordField to match NumberField and OTPField (decision-91), built on InputGroup single-frame geometry.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 PasswordField compound primitive (Root, Input, Toggle) integrates with FieldContext, respects Form never-refill rules for password inputs, and works without JS as a plain masked <input type="password">
- [ ] #2 Toggling visibility preserves input focus and caret/selection range, exposes accessible aria-pressed and localized Show/Hide labels, and resets back to type="password" on form submit
- [ ] #3 PasswordField.Toggle draws default eye/eye-off --lu-icon-* masks when :empty (replaceable by children) and uses single-frame geometry in default.css across light, dark, forced-colors, and RTL
- [ ] #4 Exported from @lumiose/ui and @lumiose/ui/password-field, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
