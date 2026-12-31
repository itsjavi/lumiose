---
id: TASK-674
title: 'lumiose check: flag @lumiose/ui parts passed into an island'
status: Done
assignee: []
created_date: '2026-12-30T23:36:48Z'
updated_date: '2026-12-31T13:00:41Z'
field_updated_at:
  status: '2026-12-31T13:00:41.610Z'
  content: '2026-12-31T13:00:41.610Z'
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
  - at: '2026-12-31T11:46:17Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:49:07Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:00:41Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A page that passes `<Menu.Item>` or `<Tabs.Tab>` as children or props to an island whose component renders the Root passes `lumiose check` and throws at render ("Menu parts must be inside <Menu.Root>..."), as doc-13 F9 and doc-14 finding 13 reproduced. Agents make this mistake often.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `lumiose check` reports a @lumiose/ui part passed as children or a JSX prop to an element with a `client:*` directive
- [x] #2 The message tells the author to pass data and render the Root and its parts inside the island
- [x] #3 The diagnostic's code and message are approved on this task before it ships
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Resolve @lumiose/ui imports in masked JSX and check island children and JSX props against enclosing Roots. Share the check with the language server, register LUM4012, document the fix and verify ranges and valid compositions in tests and an app.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented the approved LUM4012 in the CLI and editor's shared per-file check. It resolves direct named, renamed and namespace UI imports in masked JSX and checks inline slots against matching Roots in the caller, including a Root around the island. It does not trace JSX stored in variables or component re-exports. The CLI check suite and language server passed (88 passed, 1 existing expected failure). In a sample app the failing menu reported the part at line 15, column 8, the exact help and explain command, and exit 1. Passing data instead exited 0. Verified lumiose explain LUM4012 and docs:check. Left In Progress for integration.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
`lumiose check` and the language server report error LUM4012 ("Part passed into an island outside its Root", the approved text) when a @lumiose/ui part is passed as children or a JSX prop to an element with a `client:*` directive and no enclosing Root of that component surrounds the island in the page; aliased and entry imports resolve; a page-level Root around the island is not flagged. Registered in registry.rs with LUM4012.md. Limits: inline JSX and direct UI imports only, not stored JSX values or indirect bindings. Checked: CLI (138) and language-server (66) tests, 93 Rust compiler tests, fmt, clippy, bookshelf Playwright (17), a sample app (exits 1 on LUM4012).
<!-- SECTION:FINAL_SUMMARY:END -->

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
