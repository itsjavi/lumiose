---
id: decision-95
title: '@lumiose/ui names follow Base UI, without aliases'
date: '2026-12-30T23:31:18Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-62 approved every name copied from Base UI 1.9. The M17 and M18 components (decision-91, decision-92) brought in Ark UI and cmdk names:

- Editable's `onValueCommit`, against `onValueCommitted` in Slider, NumberField, ColorField and AngleSlider;
- Command's `loop`, against `loopFocus` elsewhere;
- Command's `closeOnSelect`, against `closeOnClick`;
- Steps' `data-state="complete|current|incomplete"`, beside boolean state attributes;
- Editable's `onEditChange`, plus an `onEditingChange` alias that exists only for `bind:editing`.

A prop name cannot be guessed from another component, and agents mix the libraries up (doc-13).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30. Amends the names decision-92 approved for Editable and Steps.

- Every component uses Base UI's names and conventions where Base UI has an equivalent: `onValueCommitted`, `loopFocus`, `closeOnClick`, boolean `data-*` state attributes.
- Rename now, while the package is 0.x, with no deprecated aliases. The changelog lists the renames.
- Editable keeps `editing` and `onEditingChange` only.
- `packages/ui/DESIGN.md` states the naming rule, so new components follow it.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A breaking 0.x release of @lumiose/ui.
- Drift not listed above, such as AngleSlider's `data-state`, is inventoried on the task and follows the same rule.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Rename and keep deprecated aliases until 1.0. Rejected.
- Keep both naming styles. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

