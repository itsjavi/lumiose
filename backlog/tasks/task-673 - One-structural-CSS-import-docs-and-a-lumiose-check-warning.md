---
id: TASK-673
title: 'One structural CSS import: docs and a lumiose check warning'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:45Z'
updated_date: '2026-12-31T00:09:44Z'
field_updated_at:
  content: '2026-12-31T00:09:44.658Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-96. Component pages open with per-component CSS imports, as if each were required, and guessing fails where none exists (`switch.css`).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Component pages and examples show the one `@lumiose/ui/styles.css` setup, with per-component entries as a documented option
- [ ] #2 `lumiose check` warns when a page renders @lumiose/ui components and no structural CSS reaches it, with a message approved on this task
- [ ] #3 The skill and llms.txt follow the same setup
<!-- AC:END -->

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
