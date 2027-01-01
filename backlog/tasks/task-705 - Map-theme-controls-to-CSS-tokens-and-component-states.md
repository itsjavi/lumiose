---
id: TASK-705
title: Map theme controls to CSS tokens and component states
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:01:08Z'
updated_date: '2027-01-01T16:47:58Z'
field_updated_at:
  status: '2027-01-01T16:47:58.463Z'
  assignee: '2027-01-01T13:21:21.295Z'
  content: '2027-01-01T16:47:58.464Z'
labels:
  - ui
  - theme
  - dx
milestone: m-20
dependencies:
  - TASK-704
references:
  - packages/ui/themed/tokens.css
  - packages/ui/docs/theming.md
  - packages/ui/src/themes/theme.test.ts
  - apps/web/src/content/ui-theme.ts
documentation:
  - packages/ui/DESIGN.md
  - doc-19
decisions:
  - decision-62
  - decision-87
  - decision-90
  - decision-106
  - decision-110
  - decision-112
type: task
ordinal: 699000
workflow_history:
  - at: '2027-01-01T13:01:11Z'
    status: To Do
  - at: '2027-01-01T13:21:21Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T13:35:13Z'
    checked: {ac: [1, 2, 3]}
  - at: '2027-01-01T16:47:58Z'
    from: In Progress
    status: Done
    checked: {ac: [4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The current theme exposes 19 colour properties plus radius. A few do multiple jobs. A primary button and a highlighted option share a fill, while an error outline and a destructive button share a colour. Before introducing new public names, show which choices need independent control and which can safely follow a base value. This task is for review and approval, with implementation in the related tasks.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Propose a compact table of purpose, default in each mode, affected components and states, foreground or adjacent surface to check, and whether a value follows another choice or can be set independently.
- [x] #2 Cover canvas, cards, popovers, text, muted and decorative colours, actions, selection, status messages, inputs, focus, typography, geometry, shadows, backdrops and motion. Distinguish theme settings from component measurements and internal icon masks.
- [x] #3 Show how an existing app with an edited copy of tokens.css can add a newer component, how a nested theme inherits settings and how older copies can adopt the new look without losing edits.
- [x] #4 Get explicit approval on this task for the public token names, defaults and authoring examples. Record only agreed changes and link their rationale to the affected tasks.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Audit the source CSS, cross-check the render and new component work, and write a reviewable token matrix with inheritance and migration examples. Check contrast and the fallback cases in the prototype. Request approval on this task before implementation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Draft doc-19 maps the existing palette and proposed overrides. It preserves per-part fallbacks in copied components, including Alert descriptions and inherited action colours. No changes to shipped names, defaults or templates.

Q1 approves the Balanced model in doc-19. Recorded the rationale in decision-110, which the UI, editor and installer tasks already link. Verified that the token map covers both modes and the CSS examples cover nested themes, edited token files and older component copies.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Approved the M20 CSS names, defaults, inheritance rules and authoring examples. Each action shares one foreground across three independently themeable fills per mode. The shared decision and doc-19 guide implementation. This closes the design review only.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T13:35:13Z by @codex

> A destructive button, an invalid field and a danger message currently share one colour. I recommend the optional roles and fallbacks in doc-19, including separate selection, highlight and focus, and keeping the destructive Alert variant. Does this split and the proposed naming, defaults and authoring model fit?

Answered 2027-01-01T16:47:33Z by @codex

> User approved Balanced as recommended, including the CSS names, defaults, inheritance and examples in doc-19. Keep one foreground per action in each mode and allow independent resting, hover and pressed backgrounds. Give each status its own surface, text and border. Keep the destructive Alert variant, with distinct roles for danger messages, destructive actions and invalid fields. Keep selection, highlight and focus separate.
<!-- SECTION:QUESTIONS:END -->
