---
id: TASK-649
title: Add Marquee accessible infinite-scroll primitive with Pause/Play toggle
status: Done
assignee: []
created_date: '2026-12-29T08:03:36Z'
updated_date: '2026-12-30T08:12:42Z'
field_updated_at:
  status: '2026-12-30T08:12:42.867Z'
  content: '2026-12-30T08:12:42.867Z'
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
priority: medium
type: feature
ordinal: 641000
workflow_history:
  - at: '2026-12-29T08:03:39Z'
    status: To Do
  - at: '2026-12-30T08:12:42Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Continuous logo strips, tickers, and announcements commonly break WCAG 2.2.2 by lacking a pause control, leak cloned items into screen readers and keyboard Tab order, or ignore prefers-reduced-motion. Marquee delivers constant-speed compositor scrolling with inert aria-hidden clones, off-screen pausing, reduced-motion overflow fallback, and a built-in Pause/Play Toggle.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement Marquee (Root, Viewport, Content, Item, Edge, Toggle) on <lu-marquee> supporting logical side ("start" | "end" | "top" | "bottom"), speed (px/s via ResizeObserver), spacing, autoFill, reverse, paused/defaultPaused (bind:paused), pauseOnInteraction (default true), loopCount, and onLoopComplete
- [x] #2 Meet WCAG 2.2.2 and motion accessibility: mark cloned loop tracks aria-hidden="true" and inert, provide keyboard-accessible Marquee.Toggle with localized Pause/Play labels (without aria-pressed when labels swap), pause on hover/focus-within and when off-screen via IntersectionObserver, and under prefers-reduced-motion: reduce stop animation, hide clones, and enable native overflow scrolling
- [x] #3 Render a clean single-copy scrollable flex strip without JS and style .lu-marquee in default.css with :empty --lu-icon-pause/--lu-icon-play masks across light, dark, forced-colors, RTL, and 320px views
- [x] #4 Export from @lumiose/ui and @lumiose/ui/marquee, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented @lumiose/ui/marquee on <lu-marquee> and .lu-marquee (83ae1bc6 + reduced-motion Toggle hide polish). Verified with pnpm check, docs:check, @lumiose/web typecheck, 13/13 unit/DOM/type tests, 13/13 Playwright WCAG 2.2 AA e2e tests (light/dark axe, no-JS, inert clones, Toggle, hover/focus pause, vertical, autoFill, loopCount, reduced-motion, RTL, forced-colors, 320px reflow), and live /ui/marquee check (0 errors/warnings, 0 horizontal overflow at 390px): backlog/assets/task-649-marquee-light.png, backlog/assets/task-649-marquee-dark.png, backlog/assets/task-649-marquee-phone.png
<!-- SECTION:NOTES:END -->
