---
id: decision-108
title: >-
  @lumiose/ui targets Baseline newly available; non-Baseline features are
  progressive enhancement
date: '2026-12-31T22:16:19Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-53 and stability.md target Baseline widely available for browser code and ask a fallback for newer platform features. @lumiose/ui already depends on newer ones (popover, invoker commands, CSS anchor positioning, closedby) and treats customizable <select> as an enhancement. TASK-686 asked for placement checks in engines with only partial anchor positioning; every major engine now supports it fully.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-31 (TASK-686).

- @lumiose/ui may use features that are Baseline newly available (in every major engine's current release) without a fallback.
- A feature outside Baseline, such as customizable <select>, ships only as progressive enhancement: the component works without it on the native element underneath.
- The framework runtime and the production CSS build target stay on Baseline widely available (decision-53, decision-66).
- Agents follow this through AGENTS.md; stability.md states it for @lumiose/ui.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Older engines with partial support of a newly available feature are not a target: TASK-686's check for them is out of scope.
- Fallback scripts that exist today (placement without anchor-name, the invoker-command script) can stay; new work does not need one for newly available features.
- Amends decision-53's browser line for @lumiose/ui only.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- The whole project on newly available, amending the published stability promise. Rejected for now.
- Only an AGENTS.md line, leaving the docs promising more than the UI targets. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

