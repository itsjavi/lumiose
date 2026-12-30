---
id: decision-100
title: Splitter's single-pointer alternative is a documented recipe
date: '2026-12-30T23:31:30Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Splitter resizes to an arbitrary size only by dragging. The arrow keys work, and a tap only collapses or restores a panel. WCAG 2.5.7 requires a single-pointer alternative to dragging (doc-14). Splitter already has controlled `sizes` and `onSizesChange`, and a keyboard `step`.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- No new API. The Splitter page shows a recipe, buttons or a size menu that set `sizes`, and says that an app needing WCAG 2.5.7 provides one.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Splitter's conformance depends on the app, and the coverage matrix says so.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Headless grow and shrink button parts. Rejected.
- Leave it as is. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

