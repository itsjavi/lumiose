---
id: TASK-691
title: 'Compiler: a quoted key in a props destructure compiles to invalid JavaScript'
status: Done
assignee: []
created_date: '2026-12-31T00:36:27Z'
updated_date: '2026-12-31T12:54:12Z'
field_updated_at:
  status: '2026-12-31T12:54:12.340Z'
  content: '2026-12-31T12:54:12.341Z'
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
  - at: '2026-12-31T11:50:17Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:54:05Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T12:54:12Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-652 found that destructuring a quoted prop key, such as `function Part({ "on:input": onInput, ...rest })`, compiles to `props.on:input`, which is not valid JavaScript. @lumiose/ui reads such handlers as `rest["on:x"]` to work around it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Destructuring a quoted key (including `on:x` and `aria-*` names) compiles to valid bracket access, with compiler tests
- [x] #2 @lumiose/ui's `rest["on:x"]` workarounds can be replaced by destructuring
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Preserve quoted keys through props lowering for both targets, cover defaults, rest, aliases and nested reads in fixtures and executable tests, then try a UI handler conversion in a disposable app.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Prop paths now keep the key spelling kind through parameter and body destructuring. Both targets use bracket access for quoted strings and keep ordinary identifier reads, defaults and rest exclusions intact. Added client/server golden fixtures, compile API assertions, a TypeScript hydration test and a checked example in the components reference.
Verification: pnpm build:compiler, cargo fmt --all --check and workspace Clippy with warnings denied passed. cargo test -p lumiose_compiler passed 94, with the external corpus test ignored. Compiler, hydration and CLI docs Vitest suites passed 141, with 2 WASI tests skipped (no wasm artifact). Lumiose type check and all three docs:check scripts passed.
Converted the packed UI Input in a disposable scaffold from rest["on:input"] to "on:input": onInput. lumiose check and build passed. Chromium dev and production preview verified that typing called the caller first and onValueChange second exactly once, with no console errors or hydration mismatch. The default label and rest props survived with JS disabled, and a missing route returned 404 (4 browser tests). The islands suite passed all 10 tests. No UI source edits, leaving the broader conversion to TASK-692.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The compiler keeps whether a destructured prop key was quoted and emits bracket access on the server and client targets, with defaults, renames, nested keys and body destructuring; rest exclusions stay intact. Rust assertions, client and server golden fixtures, an executable TypeScript hydration test and a checked docs example cover it. Verified that @lumiose/ui's Input works when it destructures `"on:input": onInput` (local change, not committed; TASK-692 converts the parts). Checked: 94 Rust compiler tests, 141 compiler/hydration/CLI docs tests, islands Playwright (10), fmt and clippy.
<!-- SECTION:FINAL_SUMMARY:END -->
