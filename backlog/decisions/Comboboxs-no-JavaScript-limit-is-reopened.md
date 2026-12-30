---
id: decision-103
title: Combobox's no-JavaScript limit is reopened
date: '2026-12-30T23:31:38Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-62 (TASK-457) kept two documented limits: the server can't put a Combobox's selected label in its input, and without JavaScript its form gets no value. The review found that the label pops in on every load and that the form loses the value without JavaScript (doc-13).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30, at low priority. Amends decision-62's server-rendering limits for Combobox: the server renders the selected label (from `getItemLabel` or the matching Item) and a hidden named input, which the element removes when it upgrades.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The Combobox page's "Without JavaScript" section changes when it lands.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep the limit. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

