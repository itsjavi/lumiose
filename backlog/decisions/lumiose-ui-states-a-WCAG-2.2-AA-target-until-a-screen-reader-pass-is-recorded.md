---
id: decision-98
title: '@lumiose/ui states a WCAG 2.2 AA target until a screen-reader pass is recorded'
date: '2026-12-30T23:31:25Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The UI README says "Every component meets WCAG 2.2 AA". The screen-reader, Firefox and WebKit passes of TASK-361 (AC #2) were never recorded. The 2026-12-30 reviews found failures that the automated checks miss: a Field label disconnected by a caller's `id`, Toolbar focus stuck in an email input, Marquee pausing with focus off-screen, and Splitter with no single-pointer alternative (doc-13, doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- The docs say @lumiose/ui targets WCAG 2.2 AA and is tested with axe and the keyboard in Chromium, with a dated coverage matrix of what is tested where.
- The conformance claim returns once the reported failures are fixed and the screen-reader pass is recorded.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- decision-62's accessibility goal, that every primitive meets WCAG 2.2 AA, is unchanged. Only the public claim waits for evidence.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep the claim and fix the failures quickly. Rejected.
- Never claim conformance. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

