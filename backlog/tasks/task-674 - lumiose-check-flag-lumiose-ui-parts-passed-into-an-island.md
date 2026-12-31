---
id: TASK-674
title: 'lumiose check: flag @lumiose/ui parts passed into an island'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:48Z'
updated_date: '2026-12-31T00:09:43Z'
field_updated_at:
  content: '2026-12-31T00:09:43.715Z'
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

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T00:09:43Z

> Approve the diagnostic code, severity and message?

Answered 2026-12-31T00:09:43Z

> User, 2026-12-30: approved. Error `LUM4012`, title "Part passed into an island outside its Root":
>
> ```
> error LUM4012: <Menu.Item> is passed into the island
> <ActionsMenu client:load>, so it renders in the page,
> outside the <Menu.Root> that the island renders.
>
> help: pass the items to the island as data, and render
> <Menu.Root> and its parts inside the island.
> docs: lumiose explain LUM4012
> ```
<!-- SECTION:QUESTIONS:END -->
