---
id: decision-99
title: Marquee pauses on click or touch, and needs no Toggle
date: '2026-12-30T23:31:28Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-92 required a visible, keyboard-accessible pause control for Marquee under WCAG 2.2.2. Marquee keeps scrolling unless the author adds `Marquee.Toggle`, and `pauseOnInteraction` pauses it only while hover or focus lasts. The review suggested requiring a Toggle, or not autoplaying without one (doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30. Amends decision-92's Marquee contract.

- Authors are not required to add a Toggle; it is not always wanted visually.
- A new option lets users pause and resume on click or touch, as well as on hover and focus. Its name is proposed on the task (the user suggested `pauseOnClick`).
- Links, buttons and other interactive content inside keep working: a click on them does what it always does.
- When focus on a link inside pauses the strip, that link stays visible.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A click or touch pause doesn't reach keyboard users, and WCAG 2.2.2 needs a pause they can reach too. The task proposes a keyboard equivalent.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- No autoplay without a Toggle. Rejected.
- Marquee renders a default Toggle. Rejected.
- Only document that authors must add a Toggle. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

