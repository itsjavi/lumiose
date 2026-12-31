---
id: TASK-697
title: Add a reusable Empty state to @lumiose/ui
status: To Do
assignee: []
created_date: '2026-12-31T14:37:58Z'
updated_date: '2026-12-31T14:56:03Z'
field_updated_at:
  content: '2026-12-31T14:56:03.403Z'
labels:
  - ui
dependencies: []
references:
  - https://ui.shadcn.com/docs/components/empty
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-93
  - decision-106
type: feature
ordinal: 690000
workflow_history:
  - at: '2026-12-31T14:38:01Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Pages and collections need a place to explain why there is no content and what someone can do next. The existing Empty parts in Combobox, Autocomplete and Command are tied to their own results.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An empty collection can show a title, optional description, optional media and an optional action outside a picker.
- [ ] #2 A text-only example and an example with a keyboard-accessible action work at narrow widths and in RTL.
- [ ] #3 Package docs, the UI gallery and accessibility tests cover the component.
- [ ] #4 Empty is available through the themed component registry and CLI only, with no headless export.
- [ ] #5 Examples show plain `Empty.Media` by default and a small themed background around the icon with `<Empty.Media variant="icon">`.
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T14:38:22Z

> Should Empty be a themed copy-in component only, like Card and Skeleton (suggested for a presentational pattern), or also ship as a headless primitive?

Answered 2026-12-31T14:50:25Z

> Themed copy-in component only, like Card and Skeleton.

### Q2

Asked 2026-12-31T14:50:28Z

> Which JSX parts should Empty expose? Suggested shadcn-style composition with Lumiose names: Empty.Root contains Empty.Header (optional Empty.Media, Empty.Title, optional Empty.Description) and optional Empty.Content for actions. Alternatively, omit Header and put the other parts directly under Root.

Answered 2026-12-31T14:54:32Z

> Keep `Empty.Header` inside `Empty.Root`. The header groups optional `Empty.Media`, `Empty.Title` and optional `Empty.Description`. Optional `Empty.Content` follows the header for actions.

### Q3

Asked 2026-12-31T14:54:34Z

> Should Empty.Media be plain by default with an optional `variant="icon"` for a small themed icon background, or should all media styling be left to the caller?

Answered 2026-12-31T14:56:00Z

> Keep `Empty.Media` plain by default. Give icons a small themed background with `variant="icon"`.
<!-- SECTION:QUESTIONS:END -->
