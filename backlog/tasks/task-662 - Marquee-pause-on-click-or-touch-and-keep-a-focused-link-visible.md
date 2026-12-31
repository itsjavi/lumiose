---
id: TASK-662
title: 'Marquee: pause on click or touch, and keep a focused link visible'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:17Z'
updated_date: '2026-12-31T00:43:18Z'
field_updated_at:
  content: '2026-12-31T00:43:18.223Z'
labels:
  - ui
  - a11y
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
decisions:
  - decision-99
  - decision-92
priority: high
type: enhancement
ordinal: 654000
workflow_history:
  - at: '2026-12-30T23:36:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-99: no Toggle is required, and a new option pauses and resumes on click or touch as well as on hover and focus, without blocking links and buttons inside. Separately, doc-14 (finding 4) focused a link at 80% of the loop: the strip paused with that link at -333 to -230 px, outside the visible strip, while its visible clone was inert.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A new option, whose name is approved on this task, toggles the pause on a click or touch on the strip
- [ ] #2 Clicks on links, buttons and other interactive content inside still do what they do and don't toggle the pause
- [ ] #3 When focus inside pauses the strip, the focused element is visible
- [ ] #4 Keyboard users can pause the strip in a way approved on this task
- [ ] #5 The Marquee page and its examples describe the option
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-30T23:37:47Z

> Two choices for the new Marquee option (decision-99).
>
> 1. **Name.** Marquee already has `pauseOnInteraction`, which pauses while hover or focus lasts. Options: a new boolean `pauseOnClick` (the suggestion in the decision), or widening the existing prop, e.g. `pauseOnInteraction="click"` meaning hover, focus and click/touch. Suggested: `pauseOnClick`, since it reads on its own and leaves the existing prop as is.
> 2. **Keyboard users.** A click or touch pause doesn't reach the keyboard, and WCAG 2.2.2 needs a pause keyboard users can use too. Suggested: when the option is on, the strip takes one tab stop (named after the strip, e.g. "News, paused" / "News, playing") and Enter or Space toggles the pause; links inside keep their own tab stops.

Answered 2026-12-31T00:09:40Z

> User, 2026-12-30: name it `pauseOnClick` (a new boolean; `pauseOnInteraction` stays as is). Keyboard users get a Pause/Play button that Marquee renders visually hidden until it receives keyboard focus, like a skip link; an author's own `Marquee.Toggle` replaces it.

### Q2

Asked 2026-12-31T00:43:17Z

> What should `pauseOnClick` default to?

Answered 2026-12-31T00:43:18Z

> User, 2026-12-31: `true`, so every Marquee meets WCAG 2.2.2 without setup; authors who turn it off take on that duty.
<!-- SECTION:QUESTIONS:END -->
