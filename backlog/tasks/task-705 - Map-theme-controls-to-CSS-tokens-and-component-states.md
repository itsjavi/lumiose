---
id: TASK-705
title: Map theme controls to CSS tokens and component states
status: To Do
assignee: []
created_date: '2027-01-01T13:01:08Z'
updated_date: '2027-01-01T13:05:08Z'
field_updated_at:
  content: '2027-01-01T13:05:08.510Z'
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
decisions:
  - decision-62
  - decision-87
  - decision-90
  - decision-106
  - decision-110
type: task
ordinal: 699000
workflow_history:
  - at: '2027-01-01T13:01:11Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The current theme exposes 19 colour properties plus radius. A few do multiple jobs. A primary button and a highlighted option share a fill, while an error outline and a destructive button share a colour. Before introducing new public names, show which choices need independent control and which can safely follow a base value. This task is for review and approval, with implementation in the related tasks.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Propose a compact table of purpose, default in each mode, affected components and states, foreground or adjacent surface to check, and whether a value follows another choice or can be set independently.
- [ ] #2 Cover canvas, cards, popovers, text, muted and decorative colours, actions, selection, status messages, inputs, focus, typography, geometry, shadows, backdrops and motion. Distinguish theme settings from component measurements and internal icon masks.
- [ ] #3 Show how an existing app with an edited copy of tokens.css can add a newer component, how a nested theme inherits settings and how older copies can adopt the new look without losing edits.
- [ ] #4 Get explicit approval on this task for the public token names, defaults and authoring examples. Record only agreed changes and link their rationale to the affected tasks.
<!-- AC:END -->
