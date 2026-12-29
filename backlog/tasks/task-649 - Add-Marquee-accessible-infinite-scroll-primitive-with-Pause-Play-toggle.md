---
id: TASK-649
title: Add Marquee accessible infinite-scroll primitive with Pause/Play toggle
status: To Do
assignee: []
created_date: '2026-12-29T08:03:36Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Continuous logo strips, tickers, and announcements commonly break WCAG 2.2.2 by lacking a pause control, leak cloned items into screen readers and keyboard Tab order, or ignore prefers-reduced-motion. Marquee delivers constant-speed compositor scrolling with inert aria-hidden clones, off-screen pausing, reduced-motion overflow fallback, and a built-in Pause/Play Toggle.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement Marquee (Root, Viewport, Content, Item, Edge, Toggle) on <lu-marquee> supporting logical side ("start" | "end" | "top" | "bottom"), speed (px/s via ResizeObserver), spacing, autoFill, reverse, paused/defaultPaused (bind:paused), pauseOnInteraction (default true), loopCount, and onLoopComplete
- [ ] #2 Meet WCAG 2.2.2 and motion accessibility: mark cloned loop tracks aria-hidden="true" and inert, provide keyboard-accessible Marquee.Toggle with localized Pause/Play labels (without aria-pressed when labels swap), pause on hover/focus-within and when off-screen via IntersectionObserver, and under prefers-reduced-motion: reduce stop animation, hide clones, and enable native overflow scrolling
- [ ] #3 Render a clean single-copy scrollable flex strip without JS and style .lu-marquee in default.css with :empty --lu-icon-pause/--lu-icon-play masks across light, dark, forced-colors, RTL, and 320px views
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/marquee, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
