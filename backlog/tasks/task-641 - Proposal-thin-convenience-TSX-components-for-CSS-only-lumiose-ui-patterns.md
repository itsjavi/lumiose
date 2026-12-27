---
id: TASK-641
title: 'Proposal: thin convenience TSX components for CSS-only @lumiose/ui patterns'
status: To Do
assignee: []
created_date: '2026-12-27T04:18:10Z'
updated_date: '2026-12-27T06:51:15Z'
field_updated_at:
  content: '2026-12-27T06:51:15.257Z'
labels:
  - needs-decision
milestone: m-17
dependencies:
  - TASK-628
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: low
type: spike
ordinal: 633000
workflow_history:
  - at: '2026-12-27T04:18:13Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
CSS-only patterns in default.css (.lu-card, .lu-badge, .lu-kbd, .lu-button-group, .lu-label, .lu-table, .lu-skeleton, plus any existing CSS-only theme patterns) keep the headless primitive surface lean, but require developers to remember .lu-* class names and semantic ARIA attributes by hand. Review all CSS-only patterns in @lumiose/ui and propose whether to offer thin, unopinionated convenience TSX components (semantic elements with proper ARIA defaults and full native prop/class passthrough) — and if so, whether they belong in @lumiose/ui or a companion layer — for explicit user sign-off.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Inventory covers every CSS-only pattern in @lumiose/ui before and after TASK-628, noting its semantic HTML element, any helpful ARIA defaults, and whether a thin TSX wrapper improves ergonomics
- [ ] #2 Proposal evaluates packaging and cascade trade-offs (headless @lumiose/ui core vs opt-in convenience exports vs theme coupling) with concrete JSX examples
- [ ] #3 Decision and exact public API shape are presented for explicit user approval before any convenience component is implemented
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Audit (at 312ad4fd): default.css defines 45 .lu-* classes. Before TASK-628: 0 CSS-only classes (all 37 mapped 1:1 to primitives). After TASK-628: 8 CSS-only classes in @layer lu.theme:
- .lu-card (<article>/<section>/<div> + header/body/footer): low-medium wrapper value (optional ARIA).
- .lu-badge (<span>/<a>/<button>, data-variant): low wrapper value (TS autocomplete for variant).
- .lu-kbd (<kbd>) & .lu-kbd-group (<span>): very low wrapper value.
- .lu-button-group (<div>, role=group, aria-label, data-orientation): medium-high value (enforces role=group and orientation).
- .lu-label (<label>, for, data-disabled): medium value (standalone counterpart to Field.Label).
- .lu-table (<div role=region tabindex=0 aria-label> + <table>, scope=col/row, data-align, data-numeric, data-state=selected): high value (easiest place to miss focusable scroll wrapper or scope attributes).
- .lu-skeleton (<div aria-hidden=true>, data-shape=rect|circle): medium-high value (prevents forgetting aria-hidden=true).

Packaging & cascade trade-offs:
- Core @lumiose/ui stays unstyled (decision-62); thin wrappers emit zero scripts and zero lu.core CSS, passing class through.
- Pre-applying .lu-* inside @lumiose/ui/* would break the unstyled contract; a companion entry (@lumiose/ui/styled or separate package) avoids polluting core at the cost of a second import surface.

Options:
- Option A (status quo, decision-91): keep all 8 CSS-only in default.css with /ui/theming specimens.
- Option B (Suggested): add targeted unstyled a11y wrappers only — @lumiose/ui/table (Table.{Root,Caption,Header,Body,Footer,Row,Head,Cell,RowHeader}), @lumiose/ui/button-group (ButtonGroup), @lumiose/ui/skeleton (Skeleton), @lumiose/ui/label (Label); leave .lu-card/.lu-badge/.lu-kbd/.lu-kbd-group CSS-only.
- Option C: add all 8 unstyled wrappers (adds Card.*, Badge, Kbd, KbdGroup).
- Option D: opt-in pre-styled companion entry (@lumiose/ui/styled or separate package) that pre-applies .lu-* classes and imports default.css.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-27T06:51:15Z

> Should @lumiose/ui stay CSS-only for the TASK-628 patterns (Option A), add targeted unstyled a11y wrappers Table, ButtonGroup, Skeleton, and Label (Option B — suggested), add all 8 unstyled wrappers (Option C), or introduce an opt-in pre-styled companion entry (Option D)?
<!-- SECTION:QUESTIONS:END -->
