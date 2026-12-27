---
id: TASK-630
title: Add InputGroup primitive for single-frame prefixed and suffixed controls
status: To Do
assignee: []
created_date: '2026-12-27T03:47:14Z'
updated_date: '2026-12-27T04:18:43Z'
field_updated_at:
  content: '2026-12-27T04:18:43.574Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 622000
workflow_history:
  - at: '2026-12-27T03:47:17Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Putting leading/trailing icons, text addons, keyboard hints, or action buttons alongside an Input or Textarea without violating the single-frame rule in DESIGN.md (no nested borders or stacked focus rings) is error-prone in app CSS. InputGroup gives developers one accessible frame that coordinates focus, invalid/disabled state, and pointer focus transfer.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 InputGroup compound primitive (Root, Addon with align="inline-start" | "inline-end" | "block-start" | "block-end", exported from @lumiose/ui and @lumiose/ui/input-group) frames Input, Textarea, or inline Buttons inside one outer border using :has(:focus-visible) and propagates Field invalid/disabled states
- [ ] #2 Clicking non-interactive Addon elements focuses the inner text control without stealing clicks from interactive addon buttons
- [ ] #3 Works without JS, follows DESIGN.md one-frame geometry in light, dark, forced-colors, RTL, and 320px reflow
- [ ] #4 Docs page (including a DocsSearch-style input+icon+kbd example and a Textarea block-end toolbar example), /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests pass
<!-- AC:END -->
