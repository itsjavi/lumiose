---
id: TASK-629
title: Add Textarea primitive with Field/Form integration and autoResize
status: To Do
assignee: []
created_date: '2026-12-27T03:47:11Z'
updated_date: '2026-12-27T04:18:40Z'
field_updated_at:
  content: '2026-12-27T04:18:40.500Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 621000
workflow_history:
  - at: '2026-12-27T03:47:14Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Input currently wraps only <input>, leaving multiline <textarea> controls without Field wiring (id, name, aria-describedby, aria-invalid), Form value refill on failed actions, form reset handling, or bind:value. An opt-in autoResize capability also makes Textarea the foundation for multiline editors and AI prompt boxes without shipping a product-specific prompt component.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Textarea renders a native <textarea> integrated with FieldContext, Form values refill, onFormReset, and bind:value, exported from @lumiose/ui and @lumiose/ui/textarea
- [ ] #2 Optional autoResize grows with content using CSS field-sizing: content with a minimal progressive-enhancement fallback where unsupported, working cleanly without JS as a normal textarea
- [ ] #3 Default theme styles .lu-textarea following the single-frame focus rule in DESIGN.md across light, dark, forced-colors, and RTL
- [ ] #4 Docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests are added and pass
<!-- AC:END -->
