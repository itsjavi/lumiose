---
id: TASK-696
title: '@lumiose/ui/elements: export the element types with consistent names'
status: Done
assignee: []
created_date: '2026-12-31T14:20:10Z'
updated_date: '2026-12-31T19:55:39Z'
field_updated_at:
  content: '2026-12-31T19:55:39.672Z'
  status: '2026-12-31T19:55:39.672Z'
labels:
  - ui
  - dx
  - api
milestone: m-19
dependencies: []
priority: low
type: enhancement
ordinal: 689000
workflow_history:
  - at: '2026-12-31T14:20:12Z'
    status: To Do
  - at: '2026-12-31T19:53:08Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T19:55:39Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-664 moved the lu-* JSX tag types into the opt-in @lumiose/ui/elements entry, but it doesn't export the element classes that scripts in other frameworks (or app code using querySelector) would want, and their names are inconsistent today (e.g. `MenuElement` against `LuTabs`). The user (TASK-664 Q2, 2026-12-31): export whatever is useful, and make the naming consistent.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every lu-* element class follows one naming pattern (suggested `<Component>Element`: MenuElement, TabsElement, ComboboxElement, …), renamed in the sources without changing tag names or behaviour
- [x] #2 @lumiose/ui/elements exports, as types, each element class with its properties, methods and typed DOM events (detail types), so `querySelector<TabsElement>("lu-tabs")` and `addEventListener("valuechange", …)` are typed
- [x] #3 How it works documents the exported names; a type test covers a few elements from outside Lumiose JSX
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Renamed LuAccordion to AccordionElement, LuTabs to TabsElement and LuToastViewport to ToastViewportElement. All 29 lu-* classes now follow the same naming pattern. No tag or event dispatch changed. The types-only @lumiose/ui/elements entry exports 29 element instance types and 29 matching <Component>ElementEventMap types. Listeners use the existing detail types and keep native DOM overloads. Tabs and Toggle Group send plain valuechange events, so read the value on the element. Navigation Menu sends detail.value. How it works lists every pair and shows both cases.

Verification on the task branch: 1,340 UI tests in 166 files (including the root, opt-in JSX and new plain TypeScript programs), 35 CLI docs tests and 63 site tests passed. UI typecheck, docs generation and docs:check passed. Lint had 55 warnings on unchanged lines, no errors. Chromium on Accordion, Tabs and Toast in dev and production: 110 passed, two production-only checks skipped in dev. The docs page showed all 29 maps at 1280px with no console errors. pack:check passed for 16 packages. A standalone strict TypeScript consumer imported all 58 types and compiled both docs examples from the tarballs with no JSX or Lumiose globals. As documented, noEmit projects need allowImportingTsExtensions for the shipped .ts imports (TS5097 without it). The full workspace check, Rust and other browser suites were outside this run.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
@lumiose/ui/elements now exports 29 element types with consistent <Component>Element names (LuAccordion, LuTabs and LuToastViewport renamed to AccordionElement, TabsElement and ToastViewportElement) and a matching <Component>ElementEventMap for each, so addEventListener infers the event type, e.g. NavigationMenu's CustomEvent detail. The entry stays types-only and importing @lumiose/ui adds no lu-* JSX tags. how-it-works.md shows a typed script example, event details and the allowImportingTsExtensions note. Checked: UI typecheck, 1,342 UI tests, apps/web and CLI tests, lumiose check; the agent compiled all 58 exports from the packed package and ran 110 Playwright checks.
<!-- SECTION:FINAL_SUMMARY:END -->
