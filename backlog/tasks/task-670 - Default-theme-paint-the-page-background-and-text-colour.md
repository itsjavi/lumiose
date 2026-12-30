---
id: TASK-670
title: 'Default theme: paint the page background and text colour'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:38Z'
updated_date: '2026-12-30T23:38:48Z'
field_updated_at:
  content: '2026-12-30T23:38:48.567Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-102
priority: medium
type: enhancement
ordinal: 663000
workflow_history:
  - at: '2026-12-30T23:36:40Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-102. The theme sets `color-scheme` but not the page colours, so dark mode shows the browser canvas behind the theme's surfaces and axe measures muted text against the wrong background (doc-13 F10).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 default.css sets `background` and `color` on `:root` in `lu.theme`
- [ ] #2 App CSS outside layers still overrides them
- [ ] #3 A fresh `create-lumiose --ui` app in dark mode shows `--lu-background` behind every component
- [ ] #4 theming.md describes it
<!-- AC:END -->
