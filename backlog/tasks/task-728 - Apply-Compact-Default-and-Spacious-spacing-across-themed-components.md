---
id: TASK-728
title: Apply Compact, Default and Spacious spacing across themed components
status: To Do
assignee: []
created_date: '2027-01-01T17:04:06Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/tokens.css
  - packages/ui/themed/button.css
  - packages/ui/themed/table.css
  - packages/ui/themed/menu.css
  - packages/ui/themed/card.css
documentation:
  - doc-19
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 727000
workflow_history:
  - at: '2027-01-01T17:04:09Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-712 Q2 approved one spacing choice for a whole theme. Shorter rows let more records fit in a workspace. More space makes it easier to scan a form. Changing the palette or switching to dark mode should leave the layout in place.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Compact, Default and Spacious adjust control heights, menu and table rows, component padding and gaps consistently. Check joined controls, attached menus, forms, cards and alerts. Keep typography and focus indicators independent.
- [ ] #2 Default and an absent setting preserve existing spacing, including for apps with older token files. Verify copied and bundled styles, nested themes and both colour modes. Leave unrelated page layout alone.
- [ ] #3 At every density, preserve at least 24 × 24px pointer targets, visible keyboard focus and space for wrapping labels. Check long text, text zoom, RTL and 320px layouts.
- [ ] #4 Confirm public CSS names and authoring examples before implementation. Update theme guidance, generated styles, docs and tests to cover all three presets.
<!-- AC:END -->
