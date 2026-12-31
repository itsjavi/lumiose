---
id: TASK-654
title: 'lumiose-ui skill and AGENTS section: cover the mistakes agents make'
status: In Progress
assignee: []
created_date: '2026-12-30T23:35:57Z'
updated_date: '2026-12-31T00:30:35Z'
field_updated_at:
  status: '2026-12-31T00:19:13.404Z'
  content: '2026-12-31T00:30:35.384Z'
labels:
  - ui
  - agents
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-96
priority: high
type: docs
ordinal: 646000
workflow_history:
  - at: '2026-12-30T23:35:59Z'
    status: To Do
  - at: '2026-12-31T00:19:13Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:22:37Z'
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The skill (packages/cli/src/agents/index.ts:204-288) loads only for popup-style components. It leaves out the rule that a Root and its parts render on the same side of an island boundary (parts passed as island children throw at render), and says nothing about theme setup, the class-only patterns or Field and Form. It tells agents not to set ids while the README lists the parts that honour them, and it says every component works on a server page without an island, which is wrong for Toggle, Pagination's buttons, Field `validate`, Form `onSubmit` and the virtual components (doc-13 F3, doc-14 finding 13).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The skill's description triggers for forms, fields and every component family, not only popups
- [x] #2 The skill shows a failing and a working island-boundary example
- [x] #3 The skill covers the one-import CSS setup, theme setup, Field and Form wiring, and where each component's no-JS limits are documented
- [x] #4 The id guidance agrees with the README's Ids section
- [x] #5 No statement says every component works without an island
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Read the skill, AGENTS UI section, README (Parts, Ids, Approach), theming.md, field/form pages and each named component's Without JavaScript section.
2. Rewrite the skill: broad description, island-boundary rule with failing/working pair, one-import CSS, theme classes via theming.md's table, class-only patterns, Field/Form wiring, id rule matching README's Ids section (TASK-651), no blanket no-island claim (point at Without JavaScript), MCP index then entry calls.
3. Trim and correct the AGENTS UI section the same way; keep it shorter than the skill.
4. Update agents tests; measure size before/after; run the agents, create and docs tests, lint, oxfmt.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done in a367bb34 (packages/cli/src/agents/index.ts, tests in agents.test.ts, CLI reference updated).
- Size: skill 4,982 -> 7,139 characters (726 -> about 1,065 words); AGENTS UI part 1,473 -> 1,482 characters.
- Description now names forms, fields, inputs, sliders, toolbars, steps, pagination, virtual lists, the CSS setup and lu- classes, and the 'parts must be inside' error.
- Island boundary: failing and working ActionsMenu pair. Checked with a throwaway render test (not committed): Menu.Item passed as an island's children throws 'Menu parts must be inside <Menu.Root>'; the items prop renders two menuitems.
- CSS: one styles.css import in the root layout plus the optional theme (decision-96); no per-component guessing (no switch.css). Theme classes: points at theming.md's class table, notes the part differs per component; class-only patterns listed (lu-card, lu-badge, lu-kbd, lu-button-group, lu-label, lu-table, lu-skeleton). Copy-in themed components (decision-93) not mentioned, as they do not exist yet.
- Field/Form: Field.Root name, Label, control, Description, Error; native constraints; Form errors/values after fail(); what is never refilled.
- Ids: written to TASK-651's rule (a caller's id on a Field's control is kept and the Label, Description and Error follow; popups and panels keep generated ids). It matches README's Ids section once TASK-651 lands; README's Ids section was not edited here.
- No-JS: no blanket claim; names a standalone Toggle, Pagination without href, Field validate, Form onSubmit and the virtual components, each checked against its page's Without JavaScript section.
- MCP: describes ui_components' index call and by-name call (decision-101, TASK-653); the server still returns the full list until TASK-653 lands.
- Tests: pnpm vitest run packages/cli/src/agents/ packages/create/src/create.test.ts (36 passed), packages/cli/src/docs/ (32 passed); lumiose docs:gen/docs:check.

Integrated on main (91235222). Stays In Progress until TASK-651 lands and README's Ids section matches the skill's id rule (AC #4).
<!-- SECTION:NOTES:END -->
