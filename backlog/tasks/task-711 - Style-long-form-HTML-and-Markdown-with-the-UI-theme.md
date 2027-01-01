---
id: TASK-711
title: Style long-form HTML and Markdown with the UI theme
status: To Do
assignee: []
created_date: '2027-01-01T13:02:06Z'
updated_date: '2027-01-01T13:05:09Z'
field_updated_at:
  content: '2027-01-01T13:05:09.847Z'
labels:
  - ui
  - typography
milestone: m-20
dependencies:
  - TASK-710
references:
  - apps/web/src/components/UiProse.stsx
  - packages/ui/docs/theming.md
  - https://github.com/tailwindlabs/tailwindcss-typography
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
  - decision-110
type: feature
ordinal: 705000
workflow_history:
  - at: '2027-01-01T13:02:09Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A document from Markdown or a CMS rarely has a class on every paragraph. The website has a private prose renderer, but apps lack a theme-aware way to typeset ordinary HTML. An embedded form or demo also needs to keep its own control styles. Confirm the scope in TASK-704 Q4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Get approval for the opt-in boundary and any escape for embedded content using a short Lumiose example. Keep the treatment usable without a separate CSS framework or a new Markdown parser.
- [ ] #2 Exercise semantic headings, paragraphs, links, lists, quotes, inline and block code, tables, figures and captions in one realistic article. Check measure, spacing and hierarchy under two distinct font choices.
- [ ] #3 Verify the same content as ordinary HTML and rendered Markdown in both modes. Neighbouring content and an embedded interactive example retain their own styles and focus cues.
- [ ] #4 Demonstrate narrow screens, long words, wide tables, code overflow and text zoom without horizontal page scroll. Ship checked documentation and a live article example with the change.
<!-- AC:END -->
