---
id: TASK-632
title: Add Alert and Spinner feedback primitives
status: Done
assignee: []
created_date: '2026-12-27T03:47:19Z'
updated_date: '2026-12-27T06:45:13Z'
field_updated_at:
  content: '2026-12-27T06:45:13.445Z'
  status: '2026-12-27T06:45:13.445Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/alert/alert.tsx
  - packages/ui/src/spinner/spinner.tsx
  - packages/ui/src/spinner/spinner.css
  - packages/ui/src/locale/labels.ts
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/alert.md
  - packages/ui/docs/spinner.md
  - apps/web/src/content/ui-gallery.ts
priority: medium
type: feature
ordinal: 624000
workflow_history:
  - at: '2026-12-27T03:47:22Z'
    status: To Do
  - at: '2026-12-27T06:45:13Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Apps need persistent inline status banners (distinct from ephemeral Toasts) and accessible inline loading indicators (distinct from determinate Progress bars). Both carry small but important ARIA, localization, reduced-motion, and high-contrast contracts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Alert (Root, Title, Description) renders semantic live-region/callout roles (configurable polite status vs assertive alert) with monochrome-accessible variants differentiated by shape/border/mark in default.css
- [x] #2 Spinner renders an accessible loading indicator (role="status", localized default label overridable by prop, prefers-reduced-motion fallback, forced-colors visibility) usable standalone or inside buttons and fields
- [x] #3 Both components are exported from @lumiose/ui (and dedicated entrypoints), registered in the /ui gallery, documented with live demos and llms.txt, and pass unit and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 64c39bde (cherry-picked from 0fafed94). Verified with pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (94/94 files, 703/703 tests), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/alert.e2e.ts e2e/spinner.e2e.ts (18/18 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Alert (Root with live polite/assertive/off roles, Title, Description) and Spinner (role=status, localized default label, decorative empty-label mode, reduced-motion static ring, forced-colors Highlight fallback) primitives to @lumiose/ui, exported from index and dedicated entrypoints, styled in default.css with monochrome-accessible border/weight/mark variants, documented with live demos and llms.txt, registered in /ui gallery, and verified via unit, typecheck, lint, docs:check, and Playwright e2e/axe tests.
<!-- SECTION:FINAL_SUMMARY:END -->
