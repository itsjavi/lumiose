---
id: TASK-673
title: 'One structural CSS import: docs and a lumiose check warning'
status: Done
assignee: []
created_date: '2026-12-30T23:36:45Z'
updated_date: '2026-12-31T21:02:10Z'
field_updated_at:
  status: '2026-12-31T21:02:10.218Z'
  content: '2026-12-31T21:02:10.218Z'
labels:
  - ui
  - docs
  - diagnostics
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-96
priority: medium
type: enhancement
ordinal: 666000
workflow_history:
  - at: '2026-12-30T23:36:48Z'
    status: To Do
  - at: '2026-12-31T11:49:28Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:53:40Z'
    checked: {ac: [2, 3]}
  - at: '2026-12-31T20:26:24Z'
    checked: {ac: [1]}
  - at: '2026-12-31T21:02:10Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-96. Component pages open with per-component CSS imports, as if each were required, and guessing fails where none exists (`switch.css`).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Component pages and examples show the one `@lumiose/ui/styles.css` setup, with per-component entries as a documented option
- [x] #2 `lumiose check` warns when a page renders @lumiose/ui components and no structural CSS reaches it, with a message approved on this task
- [x] #3 The skill and llms.txt follow the same setup
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Use each manifest page and its layout chain to follow static imports. Reuse the UI tag analysis to collect rendered components, warn once per page missing structural CSS, and test route isolation, aliases, CSS entries and the documented setup. Update Installation, the generated indexes and the UI skill. Component page edits belong to TASK-671.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented the approved LUM3022 once per manifest page. It follows layout and page imports, including local re-exports, component modules and CSS @import rules. Any top-level UI CSS entry satisfies the check, but the optional theme does not. Direct UI JSX imports are counted statically, including unused branches. Dynamic imports, external styles and indirect UI bindings are outside the check. Updated Installation, the generated UI indexes and lumiose-ui skill. The UI example already imports styles.css in its root layout. AC1 stays open for the component pages in TASK-671. Left In Progress for integration.

Verified both diagnostics in a sample app with aliased imports and a cyclic CSS graph. Missing styles alone warned and exited 0, the bad slot exited 1, and fixing both cleared the report. Checked both explain commands. CLI 138 passed including docs and route tests, language server 66 passed and 1 existing expected failure, compiler 93 passed and 1 ignored. Bookshelf check clean and Playwright 16 production and 1 dev passed. Compiler build, cargo fmt and clippy, CLI and language server typechecks, docs:check for all three packages and lint passed with unrelated lint warnings.

Integrated on main: warning LUM3022 (approved text) appears once per affected page when a route renders @lumiose/ui components and neither @lumiose/ui/styles.css nor a per-component CSS entry reaches it through its layouts, static imports or local CSS @import; LUM3022.md, installation.md and the skill updated. AC #1 (component pages show the one-import setup) waits on TASK-671, which rewrites the pages' import blocks; this task stays In Progress until then.

TASK-671 phase A moved all 57 component pages to the one root-layout import of `@lumiose/ui/styles.css`. Per-component entries are optional. The template and stylesheet export checks and pnpm check passed. Left In Progress for integration.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Component pages and examples show the one @lumiose/ui/styles.css setup in their Headless sections, with per-component CSS entries as an option (TASK-671 phase A); lumiose check warns when structural CSS is missing; the skill and llms.txt follow the same setup. Checked by the docs tests (docs-imports, ui.test.ts) and pnpm check.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T00:09:44Z

> Approve the diagnostic code, severity and message?

Answered 2026-12-31T00:09:44Z

> User, 2026-12-30: approved. Warning `LUM3022`, title "@lumiose/ui components without their structural CSS":
>
> ```
> warning LUM3022: this page renders @lumiose/ui components
> (Dialog, Tabs), but no @lumiose/ui structural CSS reaches it,
> so popups and panels won't be positioned or hidden.
>
> help: import "@lumiose/ui/styles.css" once in the root
> layout (src/routes/layout.stsx).
> docs: lumiose explain LUM3022
> ```
<!-- SECTION:QUESTIONS:END -->
