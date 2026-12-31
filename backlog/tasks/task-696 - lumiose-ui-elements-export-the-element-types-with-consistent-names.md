---
id: TASK-696
title: '@lumiose/ui/elements: export the element types with consistent names'
status: To Do
assignee: []
created_date: '2026-12-31T14:20:10Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-664 moved the lu-* JSX tag types into the opt-in @lumiose/ui/elements entry, but it doesn't export the element classes that scripts in other frameworks (or app code using querySelector) would want, and their names are inconsistent today (e.g. `MenuElement` against `LuTabs`). The user (TASK-664 Q2, 2026-12-31): export whatever is useful, and make the naming consistent.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every lu-* element class follows one naming pattern (suggested `<Component>Element`: MenuElement, TabsElement, ComboboxElement, …), renamed in the sources without changing tag names or behaviour
- [ ] #2 @lumiose/ui/elements exports, as types, each element class with its properties, methods and typed DOM events (detail types), so `querySelector<TabsElement>("lu-tabs")` and `addEventListener("valuechange", …)` are typed
- [ ] #3 How it works documents the exported names; a type test covers a few elements from outside Lumiose JSX
<!-- AC:END -->
