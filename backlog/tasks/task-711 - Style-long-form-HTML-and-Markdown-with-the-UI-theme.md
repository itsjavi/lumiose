---
id: TASK-711
title: Style long-form HTML and Markdown with the UI theme
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:02:06Z'
updated_date: '2027-01-01T18:15:40Z'
field_updated_at:
  status: '2027-01-01T18:15:40.063Z'
  assignee: '2027-01-01T17:40:09.609Z'
  content: '2027-01-01T18:15:40.063Z'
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
  - backlog/assets/m20-theme-typography.png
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
  - at: '2027-01-01T17:40:09Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:40Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A document from Markdown or a CMS rarely has a class on every paragraph. The website has a private prose renderer, but apps lack a theme-aware way to typeset ordinary HTML. An embedded form or demo also needs to keep its own control styles. Confirm the scope in TASK-704 Q4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Get approval for the opt-in boundary and any escape for embedded content using a short Lumiose example. Keep the treatment usable without a separate CSS framework or a new Markdown parser.
- [x] #2 Exercise semantic headings, paragraphs, links, lists, quotes, inline and block code, tables, figures and captions in one realistic article. Check measure, spacing and hierarchy under two distinct font choices.
- [x] #3 Verify the same content as ordinary HTML and rendered Markdown in both modes. Neighbouring content and an embedded interactive example retain their own styles and focus cues.
- [x] #4 Demonstrate narrow screens, long words, wide tables, code overflow and text zoom without horizontal page scroll. Ship checked documentation and a live article example with the change.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Use the native markup and classes approved in TASK-710 Q1. Check packaged and copied typography, live examples, prose boundaries and documentation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked article hierarchy, links, preformatted text, lists, wide tables and captions in light and dark modes, at narrow widths and 200% text size. The embedded demo and neighbouring content keep their own styles. The site includes a working Studio notes block.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped opt-in prose styling for semantic HTML and rendered Markdown with an escape for embedded examples.
<!-- SECTION:FINAL_SUMMARY:END -->
