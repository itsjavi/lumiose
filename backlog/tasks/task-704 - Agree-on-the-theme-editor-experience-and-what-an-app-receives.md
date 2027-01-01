---
id: TASK-704
title: Agree on the theme editor experience and what an app receives
status: To Do
assignee: []
created_date: '2027-01-01T12:58:15Z'
updated_date: '2027-01-01T12:58:33Z'
field_updated_at:
  content: '2027-01-01T12:58:33.907Z'
labels:
  - ui
  - web
  - needs-decision
milestone: m-20
dependencies: []
references:
  - https://ui.shadcn.com/create
  - https://www.radix-ui.com/themes/playground
  - packages/ui/themed/tokens.css
  - apps/web/src/content/ui-theme.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-90
  - decision-106
type: task
ordinal: 698000
workflow_history:
  - at: '2027-01-01T12:58:17Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A person choosing a palette needs to know what changes in the preview, what will change in their app and what an upgrade leaves alone. The website has a gallery and a theming guide. The UI package has an opt-in monochrome theme and editable copies of themed components. Resolve the product choices for M20 here before implementation. This is a planning task. Examples in the questions are proposals.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Record the answers for the default look, the relationship between light and dark colours, and how much control the editor offers over states and effects.
- [ ] #2 Confirm what developers get for UI text and long-form content and how they apply a theme in new and existing apps.
- [ ] #3 Map each agreed choice to its delivery tasks. Leave exact public tokens, components, variant names, editor controls and installation syntax for explicit approval on the relevant task before building them.
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T12:58:31Z by @codex

> Should existing apps keep the flat, square, monochrome default, with a colourful preset in the editor that immediately shows distinct info, success, warning and danger messages? This keeps upgrades predictable while making the new roles easy to see.

### Q2

Asked 2027-01-01T12:58:32Z by @codex

> Should a few base colours generate both modes and their interaction states, with individual overrides that survive later changes? For example, a hand-picked dark hover colour would stay put when the primary colour changes, until reset. Keep contrast hints advisory for manual edits and check both modes before offering a random theme.

### Q3

Asked 2027-01-01T12:58:32Z by @codex

> Should effects use a few presets with small adjustments? For example, choose a shadow style and strength, backdrop blur amount, motion style and speed, plus a corner profile such as round or bevel and a separate radius. Include off settings and honour reduced motion.

### Q4

Asked 2027-01-01T12:58:33Z by @codex

> Should Typography cover both individual headings, text, links and code, and an opt-in prose treatment for plain HTML or rendered Markdown? Use the same theme with separate body, heading and code font choices and let headings follow the body initially.

### Q5

Asked 2027-01-01T12:58:33Z by @codex

> Should the first version give developers copyable CSS overrides and Fontsource setup for both a new app and an existing one, using the current Lumiose commands? This leaves their copied files intact and avoids requiring a new CLI flag or hosted theme registry.
<!-- SECTION:QUESTIONS:END -->
