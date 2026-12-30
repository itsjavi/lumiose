---
id: TASK-674
title: 'lumiose check: flag @lumiose/ui parts passed into an island'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:48Z'
updated_date: '2026-12-30T23:38:51Z'
field_updated_at:
  content: '2026-12-30T23:38:51.198Z'
labels:
  - ui
  - diagnostics
  - agents
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: medium
type: enhancement
ordinal: 667000
workflow_history:
  - at: '2026-12-30T23:36:50Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A page that passes `<Menu.Item>` or `<Tabs.Tab>` as children or props to an island whose component renders the Root passes `lumiose check` and throws at render ("Menu parts must be inside <Menu.Root>..."), as doc-13 F9 and doc-14 finding 13 reproduced. Agents make this mistake often.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `lumiose check` reports a @lumiose/ui part passed as children or a JSX prop to an element with a `client:*` directive
- [ ] #2 The message tells the author to pass data and render the Root and its parts inside the island
- [ ] #3 The diagnostic's code and message are approved on this task before it ships
<!-- AC:END -->
