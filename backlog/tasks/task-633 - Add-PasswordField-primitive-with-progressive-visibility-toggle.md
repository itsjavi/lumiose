---
id: TASK-633
title: Add PasswordField primitive with progressive visibility toggle
status: Done
assignee: []
created_date: '2026-12-27T03:47:50Z'
updated_date: '2026-12-27T06:59:33Z'
field_updated_at:
  content: '2026-12-27T06:59:33.020Z'
  status: '2026-12-27T06:59:33.020Z'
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
modified_files:
  - packages/ui/src/password-field/password-field.tsx
  - packages/ui/src/password-field/password-field.script.ts
  - packages/ui/src/password-field/password-field.css
  - packages/ui/src/locale/labels.ts
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/docs/password-field.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 625000
workflow_history:
  - at: '2026-12-27T03:47:53Z'
    status: To Do
  - at: '2026-12-27T06:59:33Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A password field with a reveal toggle has subtle UX, accessibility, and security details that apps routinely break: preserving caret/selection position across type toggles, accessible toggle button labeling and pressed state, reverting to masked type on form submission, and never refilling passwords from failed Form actions (decision-62). Named PasswordField to match NumberField and OTPField (decision-91), built on InputGroup single-frame geometry.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 PasswordField compound primitive (Root, Input, Toggle) integrates with FieldContext, respects Form never-refill rules for password inputs, and works without JS as a plain masked <input type="password">
- [x] #2 Toggling visibility preserves input focus and caret/selection range, exposes accessible aria-pressed and localized Show/Hide labels, and resets back to type="password" on form submit
- [x] #3 PasswordField.Toggle draws default eye/eye-off --lu-icon-* masks when :empty (replaceable by children) and uses single-frame geometry in default.css across light, dark, forced-colors, and RTL
- [x] #4 Exported from @lumiose/ui and @lumiose/ui/password-field, with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 2e04ae15 (cherry-picked from 0284f462; cleanly resolved README.md, index.ts, localisation.test.ts, styles.css, and default.css conflicts and regenerated llms.txt/llms-full.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (119/119 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/password-field.e2e.ts (10/10 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added PasswordField primitive (Root, Input, Toggle) with FieldContext integration, Form never-refill compliance, zero-JS masked password fallback, focus and selection-range preservation across visibility toggles, aria-pressed and localized Show/Hide labels, submit reset back to type=password, :empty eye/eye-off --lu-icon-* masks, single-frame default.css styling, exports, docs, /ui gallery demos, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
