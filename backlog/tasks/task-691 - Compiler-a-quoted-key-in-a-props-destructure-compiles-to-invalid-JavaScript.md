---
id: TASK-691
title: 'Compiler: a quoted key in a props destructure compiles to invalid JavaScript'
status: To Do
assignee: []
created_date: '2026-12-31T00:36:27Z'
labels:
  - compiler
  - bug
milestone: m-19
dependencies: []
priority: medium
type: bug
ordinal: 684000
workflow_history:
  - at: '2026-12-31T00:36:30Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-652 found that destructuring a quoted prop key, such as `function Part({ "on:input": onInput, ...rest })`, compiles to `props.on:input`, which is not valid JavaScript. @lumiose/ui reads such handlers as `rest["on:x"]` to work around it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Destructuring a quoted key (including `on:x` and `aria-*` names) compiles to valid bracket access, with compiler tests
- [ ] #2 @lumiose/ui's `rest["on:x"]` workarounds can be replaced by destructuring
<!-- AC:END -->
