---
id: TASK-662
title: 'Marquee: pause on click or touch, and keep a focused link visible'
status: Done
assignee: []
created_date: '2026-12-30T23:36:17Z'
updated_date: '2026-12-31T13:00:02Z'
field_updated_at:
  status: '2026-12-31T13:00:02.272Z'
  content: '2026-12-31T13:00:02.272Z'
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
  - at: '2026-12-31T00:49:38Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T01:09:52Z'
    checked: {ac: [1]}
  - at: '2026-12-31T01:09:54Z'
    checked: {ac: [2]}
  - at: '2026-12-31T01:09:56Z'
    checked: {ac: [3]}
  - at: '2026-12-31T01:09:57Z'
    checked: {ac: [4]}
  - at: '2026-12-31T01:09:59Z'
    checked: {ac: [5]}
  - at: '2026-12-31T13:00:02Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-99: no Toggle is required, and a new option pauses and resumes on click or touch as well as on hover and focus, without blocking links and buttons inside. Separately, doc-14 (finding 4) focused a link at 80% of the loop: the strip paused with that link at -333 to -230 px, outside the visible strip, while its visible clone was inert.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A new option, whose name is approved on this task, toggles the pause on a click or touch on the strip
- [x] #2 Clicks on links, buttons and other interactive content inside still do what they do and don't toggle the pause
- [x] #3 When focus inside pauses the strip, the focused element is visible
- [x] #4 Keyboard users can pause the strip in a way approved on this task
- [x] #5 The Marquee page and its examples describe the option
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Element: pause-on-click attribute (default on). A click or tap inside Viewport toggles the user pause, except on interactive content, after a drag, on a multi-click, or under reduced motion; a click that resumes suppresses the hover pause until the pointer leaves, so the strip visibly resumes.
2. Root: pauseOnClick prop (default true). When on, Root renders a focus-revealed Pause/Play button (button[data-focus-toggle]) as its first child, with the Toggle's localized labels. Core CSS clips it until :focus and hides it when an author's button[data-toggle] exists (CSS :has, so it also follows Toggles that appear later in islands), before :defined and under reduced motion.
3. Focused element visible: on keyboard focus (:focus-visible) inside the primary track while the strip is paused, reset the viewport's scroll and rebase the lu-marquee-* CSS animations' currentTime by the smallest shift that brings the element inside the viewport minus edge fades. Works for both sides, reverse, vertical and RTL.
4. Theme: style the focus button like the Toggle with icon + visible label, forced colours, RTL.
5. Tests: DOM (click toggling, interactive content, drag, controlled, focus button, rebase math), SSR (focus button present/absent, labels per lang), e2e (click/tap, Tab reveals button, focused link in view at several loop positions incl. reverse/RTL/vertical, axe light/dark).
6. Docs: marquee.md, accessibility.md Marquee bullet, regenerate docs and demos.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implementation (branch wt/m19-w2-marquee-pauseonclick-focus-task; commits cdbf191e feat, 50848f8b fix, b81395f7 test, 9eb3ca78 style, 997b9930 docs).

Design:
- pauseOnClick: Root writes pause-on-click="false" only when off (mirrors pause-on-interaction). The element toggles the user pause on a click inside Viewport unless the target is inside interactive content (a[href], button, input, select, textarea, label, summary, details, iframe, media with controls, editable content, [tabindex], [draggable=true], widget roles), the pointer moved more than 8px since pointerdown, it is the second click of a double-click (event.detail > 1), the button isn't the primary one, a text selection sits in the strip, or reduced motion is on. Inert clones pass clicks to the viewport, so a click over a clone's control is also left alone (found while testing). It calls toggle(), so pausedchange, onPausedChange and bind:paused behave exactly as with Marquee.Toggle. A click that resumes while the pointer is still over the strip suppresses the hover pause until mouseleave, so the strip visibly moves (also fixes touch, whose compatibility mouseenter would otherwise keep it hover-paused).
- Focus-revealed button: Root renders <button type="button" data-focus-toggle aria-label="Pause|Play"> as its first child when pauseOnClick is on, with the Toggle's localized labels; the element keeps its label in sync like the Toggle's. Core CSS clips it (clip-path: inset(50%), keeping its 36px size, so it is no small target) until :focus, then places it in a grid column before the viewport (overlaying the strip made axe flag the link under it for target size). The server can't know whether a Toggle follows, so the button is always rendered and core CSS hides it with lu-marquee:has(button[data-toggle]); this also follows a Toggle that an island adds later, with no hydration mismatch and no DOM insertion by the script. It is hidden before :defined and under reduced motion, like the Toggle; its focus does not pause the strip. The default theme styles it like the Toggle, with the label written beside the icon (content: attr(aria-label)).
- Focused element in view: on focusin of a :focus-visible element inside the primary track while the strip is paused (and not reduced motion or completed), the element resets the viewport's scroll and seeks the lu-marquee-* CSS animations (all tracks, same currentTime) by the smallest shift that puts the element inside the viewport and clear of visible Edge fades, within the current iteration. The shift maps to progress through the track size and the keyframe's sign (x-rtl toward +100%), and back to time through the computed direction, so reverse, both sides, vertical and RTL share one path. Pointer focus is left alone so a click lands where the user aimed. Runs again on the next frame in case the engine scrolls after focusin.

Evidence:
- pnpm vitest run packages/ui/src/marquee: 28 passed (new DOM tests: click toggling, interactive content incl. clone links, drag/double-click/middle/prevented, outside Viewport, pause-on-click=false and reduced motion, controlled paused, hover suppression, focus button labels in es, seek math for normal/edge insets/in-view/reverse/RTL/vertical/iteration clamp/running strip; SSR: focus button first, labels per lang and paused, absent with pauseOnClick={false}).
- pnpm --filter @lumiose/ui test: 152 files, 1171 tests passed. typecheck clean; oxlint clean on changed files; docs:gen + docs:check; ui:demos regenerated (new marquee-2 demo, vertical moved to marquee-3); apps/web ui-demos test and cli docs tests: 39 passed. Size check runs (marquee 16.89 / 5.98 / 5.17 kB).
- Playwright examples/ui-e2e e2e/marquee.e2e.ts (UI_E2E_PORT=5450), dev + preview: 45 passed, 1 skipped (dev-only skip). New: click toggles a lasting pause, resumes under the pointer, link click navigates without toggling, clone-link click, drag, pauseOnClick={false}; tap with hasTouch; Tab reaches the focus button first, it shows (clip-path none, hit-testable, solid outline), Enter/Space toggle with Pause/Play names, Tab moves on and it hides again; hidden with a Toggle, without JS and under reduced motion; lang es label; doc-14's scenario (first link at 80% of the loop) now in view; Tab through every link at 4 loop positions for LTR, RTL, reverse LTR/RTL and vertical: inside the viewport and hit-testable; axe light/dark including the focus button shown; forced colours icon; island bind:paused follows a strip click.
- Website (apps/web lumiose dev, /ui/marquee/ new example): Tab shows the button, Enter pauses (label Play), next Tab focuses a link in view; no console errors; light, dark, 390px and RTL.
- Screenshots: backlog/assets/task-662-focus-button-light.png, task-662-focus-button-dark.png, task-662-focused-link-dark.png, task-662-focus-button-390.png, task-662-focus-button-rtl.png.

Not verified: Firefox and WebKit (their Playwright browsers are not installed here), real touch devices, screen-reader speech.

Follow-ups (not filed): clone links look actionable but take no click (inert); forwarding a click to the matching original would make them work. With pauseOnInteraction={false}, a focused link keeps moving out of view (listed in accessibility.md known gaps). The focus button takes Root's lang labels only; it has no pauseLabel/playLabel props.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Marquee.Root has `pauseOnClick` (default true): a click or tap inside the Viewport toggles the lasting pause through the Toggle's own `toggle()`, so pausedchange, onPausedChange and bind:paused behave the same. Clicks on interactive content (including links in the inert loop copies), drags over 8 px, double-clicks, non-primary buttons, text selections and reduced motion leave it alone; resuming under the pointer drops the hover pause until the pointer leaves. Root always renders a focus-revealed Pause/Play button (localized labels) as its first child, clipped until focused, taking its own grid column when shown; CSS hides it when a Marquee.Toggle is present, without JS and under reduced motion. Keyboard focus in a paused strip shifts the loop animation (currentTime) by the smallest amount that puts the focused element in view, for reverse, both sides, vertical and RTL. accessibility.md's Marquee gap narrowed to what remains. Checked: 28 Marquee unit tests, 45 marquee e2e (dev and preview: click/tap, the button by Tab, Enter/Space, doc-14's case, four loop positions in every direction, axe light/dark, forced colours, island bind:paused), 1,171 UI tests; screenshots backlog/assets/task-662-*.png. Not checked: Firefox, WebKit, real touch devices, screen readers.
<!-- SECTION:FINAL_SUMMARY:END -->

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
