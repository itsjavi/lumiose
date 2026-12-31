---
id: TASK-664
title: 'Hide the lu-* tags from authors: opt-in tag types and a How it works page'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:24Z'
updated_date: '2026-12-31T00:09:40Z'
field_updated_at:
  content: '2026-12-31T00:09:40.919Z'
labels:
  - ui
  - dx
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-94
priority: medium
type: enhancement
ordinal: 657000
workflow_history:
  - at: '2026-12-30T23:36:26Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-94. Importing @lumiose/ui adds 29 `lu-*` tags to JSX autocomplete through module augmentation in each component (for example packages/ui/src/menu/menu.tsx:27-37), component pages open by describing their element, and Styling sections use tag selectors (doc-13 section 2).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The JSX tag types live in an opt-in entry whose name is approved on this task
- [ ] #2 Importing @lumiose/ui adds no `lu-*` entry to JSX autocomplete
- [ ] #3 No Styling section uses a tag selector, and each documented hook has a class or state equivalent
- [ ] #4 One How it works page documents each element's properties and DOM events, and component pages link to it
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-30T23:37:47Z

> Name of the opt-in entry for the `lu-*` JSX tag types (decision-94), used when driving the elements from other frameworks. Suggested: `@lumiose/ui/elements`, imported for its types only (`import type {} from "@lumiose/ui/elements"` or a `types` entry in tsconfig).

Answered 2026-12-31T00:09:40Z

> User, 2026-12-30: `@lumiose/ui/elements`.
<!-- SECTION:QUESTIONS:END -->
