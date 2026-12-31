---
id: TASK-666
title: 'Report LUM4002 only when a client: directive is present'
status: Done
assignee: []
created_date: '2026-12-30T23:36:29Z'
updated_date: '2026-12-31T00:51:20Z'
field_updated_at:
  status: '2026-12-31T00:51:20.041Z'
  content: '2026-12-31T00:51:20.041Z'
labels:
  - compiler
  - diagnostics
  - dx
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: medium
type: bug
ordinal: 659000
workflow_history:
  - at: '2026-12-30T23:36:31Z'
    status: To Do
  - at: '2026-12-31T00:45:56Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:50:43Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T00:51:20Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A wrong callback type on a component without a `client:*` directive, such as `<Select.Root onValueChange={(v: number) => v} />`, reports LUM4002 "An island prop is not serializable". A component's prop type is the union of its island and non-island props, and TypeScript blames the island branch (doc-13 F8). The message sends people and agents the wrong way.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Without a `client:*` directive, a mistyped prop reports the TypeScript error for the component's own props
- [x] #2 With a directive, LUM4002 still reports unserializable props
- [x] #3 A test covers both
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Reproduce the four JSX prop cases in the CLI. Try narrowing the JSX union first, then guard diagnostic mapping in the CLI and editor if needed. Verify the cases in a real app, update the error page and run targeted checks.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented in 990db1ba. Requiring a directive on the island branch still left the serialization marker in the TypeScript 7 callback error. The CLI and language server now check the tag or attribute against its own JSX opening element, using the masked TSX for style blocks. Plain callbacks retain the expected type and parameter mismatch. A private alias keeps the island union out of unknown-prop messages without changing assignability.

Verified all four cases in CLI and language server fixtures. The bookshelf example reported TS2322 for the plain callback and unknown prop, LUM4002 for the island callback, and no error for the data-only island. It checked cleanly after removing the trial code. All 17 bookshelf Playwright tests passed. CLI, language server and JSX suites had 209 passes and one existing expected failure for colon completions. CLI, language server, framework and UI type checks passed. UI check time was 0.442 s before and 0.427 s after in single runs, with no speed claim. Lint passed with 52 warnings outside the changed files. Formatted the changes, regenerated the error docs and passed docs:check. Left In Progress for integration.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: `lumiose check` (packages/cli/src/check/island-sites.ts, index.ts) and the language server (packages/language-server/src/diagnostics.ts) map a NotSerializable error to LUM4002 only when the JSX element has a `client:*` directive; otherwise the TypeScript error stands, naming the expected callback type. jsx-runtime names the props union (`ComponentProps<P>`) so unknown-prop errors no longer print both branches. LUM4002.md explains the case. Checked: CLI and language-server tests for no directive + wrong callback, no directive + unknown prop, directive + function prop (LUM4002) and directive + serializable props (103 passed), the bookshelf example via the real CLI, type checks of CLI, language server, lumiose and @lumiose/ui.
<!-- SECTION:FINAL_SUMMARY:END -->
