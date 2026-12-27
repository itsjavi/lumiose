---
id: TASK-629
title: Add Textarea primitive with Field/Form integration and autoResize
status: Done
assignee: []
created_date: '2026-12-27T03:47:11Z'
updated_date: '2026-12-27T06:46:48Z'
field_updated_at:
  content: '2026-12-27T06:46:48.690Z'
  status: '2026-12-27T06:46:48.690Z'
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
  - packages/ui/src/textarea/textarea.tsx
  - packages/ui/src/textarea/textarea.css
  - packages/ui/src/textarea/textarea.script.ts
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/textarea.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 621000
workflow_history:
  - at: '2026-12-27T03:47:14Z'
    status: To Do
  - at: '2026-12-27T06:46:48Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Input currently wraps only <input>, leaving multiline <textarea> controls without Field wiring (id, name, aria-describedby, aria-invalid), Form value refill on failed actions, form reset handling, or bind:value. An opt-in autoResize capability also makes Textarea the foundation for multiline editors and AI prompt boxes without shipping a product-specific prompt component.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Textarea renders a native <textarea> integrated with FieldContext, Form values refill, onFormReset, and bind:value, exported from @lumiose/ui and @lumiose/ui/textarea
- [x] #2 Optional autoResize grows with content using CSS field-sizing: content with a minimal progressive-enhancement fallback where unsupported, working cleanly without JS as a normal textarea
- [x] #3 Default theme styles .lu-textarea following the single-frame focus rule in DESIGN.md across light, dark, forced-colors, and RTL
- [x] #4 Docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests are added and pass
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 45713c7c (cherry-picked from 66750a0a; cleanly resolved theming.md, styles.css, default.css conflicts and regenerated llms.txt/llms-full.txt and ui:demos). Verified with pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (97/97 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/textarea.e2e.ts (10/10 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Textarea primitive (native <textarea>, FieldContext wiring, Form refill, onFormReset, bind:value, optional autoResize using field-sizing: content with single-file progressive fallback script), single-frame .lu-textarea default theme styles across light/dark/forced-colors/RTL, docs page, /ui gallery demo, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
