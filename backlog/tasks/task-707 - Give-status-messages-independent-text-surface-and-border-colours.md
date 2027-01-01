---
id: TASK-707
title: Give status messages independent text, surface and border colours
status: To Do
assignee: []
created_date: '2027-01-01T13:01:14Z'
updated_date: '2027-01-01T16:57:55Z'
field_updated_at:
  content: '2027-01-01T16:57:55.424Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/alert.css
  - packages/ui/themed/alert.tsx
  - packages/ui/themed/toast.css
  - packages/ui/themed/field.css
  - packages/ui/docs/alert.md
documentation:
  - packages/ui/DESIGN.md
  - doc-19
decisions:
  - decision-90
  - decision-106
  - decision-110
type: feature
ordinal: 701000
workflow_history:
  - at: '2027-01-01T13:01:17Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An alert saying a payment failed and a button that deletes an account serve different purposes. Alert already distinguishes info, success, warning and destructive with marks and edges. The variants share much of their palette. Toast uses an error type and form validation also depends on the destructive colour.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Map information, success, warning and danger to the existing component vocabulary. Obtain approval before adding or renaming any public variant, prop or token.
- [ ] #2 In both modes, each status can change surface, foreground and edge independently. Check titles, descriptions, icons and links against their actual backgrounds, including a pale error panel beside a solid destructive action.
- [ ] #3 Cover Alert and the agreed Toast and validation treatments. Preserve live announcement settings, invalid and focus cues, shape or icon distinctions and forced-colour behaviour.
- [ ] #4 Exercise all four statuses with the default and a personalized theme in copied and bundled CSS, including an older token file. Regenerate the theme and update affected docs, examples and tests.
- [ ] #5 Give each Alert an even outline on all four sides in the default and custom themes, in LTR and RTL. Remove the leading bar from success, warning, destructive and assertive alerts without a variant. Keep the icons, dashed warning outline and 2px destructive outline. Remove the bar from the docs example too.
<!-- AC:END -->
