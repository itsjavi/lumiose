---
id: TASK-650
title: Add Steps horizontal and vertical stepper primitive
status: Done
assignee: []
created_date: '2026-12-29T08:03:39Z'
updated_date: '2026-12-30T08:12:43Z'
field_updated_at:
  status: '2026-12-30T08:12:43.745Z'
  content: '2026-12-30T08:12:43.745Z'
labels: []
milestone: m-18
dependencies:
  - TASK-642
documentation:
  - packages/ui/DESIGN.md
  - doc-9
decisions:
  - decision-62
  - decision-90
  - decision-92
priority: high
type: feature
ordinal: 642000
workflow_history:
  - at: '2026-12-29T08:03:42Z'
    status: To Do
  - at: '2026-12-30T08:12:43Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Multi-step wizards, onboarding flows, and checkout progress indicators need sequential step tracking, optional linear gating, accessible current/completed announcements, and both horizontal and vertical layouts (sidebar panel as well as nested-item accordion style). Steps covers interactive wizards, multi-page routed flows via Steps.Link, and progress-only trackers with semantic <ol> markup.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement Steps (Root, List, Item, Trigger, Link, Indicator, Title, Description, Separator, Content, CompletedContent, PrevTrigger, NextTrigger) on <lu-steps> with 0-based step/defaultStep (bind:step), auto-derived count and item index when omitted, onStepChange, onStepComplete, linear, and orientation ("horizontal" | "vertical")
- [x] #2 Use semantic <ol role="list"> with aria-current="step" on the active step and localized visually-hidden Completed status on finished steps (no forced role="tablist"), support orientation- and RTL-aware arrow keys on interactive triggers, and support both sidebar-panel and nested-item vertical Steps.Content layouts
- [x] #3 Display 1-based step numbers in :empty Steps.Indicator switching to --lu-icon-check on data-complete, expose data-state="complete|current|incomplete" plus boolean data attributes, and style .lu-steps in default.css for horizontal and vertical orientations across light, dark, forced-colors, RTL, and 320px views
- [x] #4 Export from @lumiose/ui and @lumiose/ui/steps, add docs page with horizontal and vertical demos, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented @lumiose/ui/steps on <lu-steps> and .lu-steps (f7d1c4a7 + vertical sidebar width polish). Verified with pnpm check, docs:check, @lumiose/web typecheck, 10/10 unit/DOM/type tests, 12/12 Playwright WCAG 2.2 AA e2e tests (light/dark axe, no-JS, horizontal wizard, linear mode, vertical sidebar + nested items, Steps.Link, progress-only, island bind:step, RTL + es labels, forced-colors, 320px reflow), and live /ui/steps check (0 errors/warnings, 0 horizontal overflow at 390px): backlog/assets/task-650-steps-light.png, backlog/assets/task-650-steps-dark.png, backlog/assets/task-650-steps-phone.png
<!-- SECTION:NOTES:END -->
