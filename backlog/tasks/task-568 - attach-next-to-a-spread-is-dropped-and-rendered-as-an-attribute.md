---
id: TASK-568
title: attach next to a spread is dropped and rendered as an attribute
status: Done
assignee:
  - '@codex'
created_date: '2026-10-24T17:02:00Z'
updated_date: '2027-01-01T12:31:29Z'
field_updated_at:
  status: '2027-01-01T12:31:29.959Z'
  assignee: '2027-01-01T12:24:40.200Z'
  content: '2027-01-01T12:31:29.959Z'
labels:
  - compiler
  - bug
dependencies: []
modified_files:
  - crates/lumiose_compiler/tests/compile_api.rs
  - packages/lumiose/src/dom/component.test.ts
  - packages/lumiose/src/dom/hydrate.test.ts
  - packages/lumiose/docs/reference/jsx.md
  - packages/lumiose/docs/llms-full.txt
priority: high
ordinal: 560000
workflow_history:
  - at: '2027-01-01T12:24:40Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T12:31:29Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by Halo while building the virtualizer components (TASK-565), on Lumiose 0.7.0. When an element has a spread, the compiler moves its other props into `spread(el, () => mergeProps(rest, { … }))`, and `attach` goes with them: the runtime's spread (packages/lumiose/src/dom/spread.ts) handles `ref` but not `attach`, so the attachment never runs and the element gets an `attach` attribute holding the function's source.

Repro (client output):

```tsx
<li {...props.itemProps?.(item)} data-row={i} attach={[(el) => observe(el)]} />
// renders <li data-row="0" attach="(el) => observe(el)"> and observe never runs
```

Expected: `attach` works next to a spread as without one (the compiler keeps it out of the merged props and emits its `attach` call, or the spread runtime applies it), and it never becomes an attribute. The virtualizer components avoid it by observing their rows from the container (packages/ui/src/virtualizer/virtual.tsx, containerRef).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An element with a spread and attach={[fn]} runs fn with the element, as without the spread, with a test
- [x] #2 No attach attribute is ever written to the DOM
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Verify the merged compiler and runtime fixes and cover the combined attachment lifecycle during hydration. Check the original row in development and production, run the workspace checks and reconcile the task with the branch history.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The original spread merged a written attach with ordinary props. Unlike ref, the runtime did not handle it and serialized the callback list. The branch already contains a0a91af1 and 2f260c71 (merged in db28ba76). A later merge, 3086c533, restored the To Do task file. The compiler extracts written attach on both targets and emits the normal client helper after spread. The runtime shares applyAttachments for a forwarded attach. Server spreadAttrs skips the key. No further production change was needed.

Extended the Rust output test to check callback bodies on both targets and the DOM test to check deferred execution. Added an island test that renders the row on the server, hydrates it, watches for attribute writes and checks the two cleanups separately. Clarified those lifetimes in the JSX reference and regenerated the docs.

Verified with a temporary row island in ssr-styles-e2e. All 12 Chromium cases passed across development and production, including the two repro cases. With JavaScript disabled the server row had data-row="0", no attach attribute and inactive controls. Hydration reused the same connected row, ran both callbacks once and wrote no attach attribute (MutationObserver). Dropping the forwarded list stopped only its attachment. Removing the row stopped the written one and remounting ran it again. No browser errors, warnings or LUM4006. Removed trial files.

a4c040f4 adds the regression coverage and docs. Compiler build, cargo fmt, workspace Clippy with warnings denied, docs:gen, docs:check and pnpm check passed. Vitest had 3,793 passes, one expected failure and two skips. All 54 Node tests passed. Rust had 213 passes and one ignored test. The virtualizer workaround remains unchanged.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verified the merged fix for written and forwarded attachments. Both run on the connected server row with independent cleanups and no attach attribute in SSR, hydration or client rendering. Added regression tests and clarified the JSX reference. The full workspace check and Chromium verification passed.
<!-- SECTION:FINAL_SUMMARY:END -->
