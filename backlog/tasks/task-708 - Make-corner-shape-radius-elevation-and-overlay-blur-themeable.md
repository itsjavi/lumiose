---
id: TASK-708
title: Make corner shape, radius, elevation and overlay blur themeable
status: To Do
assignee: []
created_date: '2027-01-01T13:01:17Z'
updated_date: '2027-01-01T13:05:09Z'
field_updated_at:
  content: '2027-01-01T13:05:09.183Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/tokens.css
  - packages/ui/themed/card.css
  - packages/ui/themed/items.css
  - packages/ui/themed/dialog.css
  - packages/ui/themed/drawer.css
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-91
  - decision-106
  - decision-108
  - decision-110
type: feature
ordinal: 702000
workflow_history:
  - at: '2027-01-01T13:01:20Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The existing radius defaults to zero. A popup, its active row and an attached picker use different offsets from it. Dialog and Drawer darken the backdrop with a fixed fill. Some shadows draw a validation mark or a selected tab, so turning off decorative shadows must preserve those cues.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Exercise the approved shape and radius choices separately on grouped controls, cards and attached and floating popups. Check zero and large radii, focus outlines, clipped content, RTL and controls with an intrinsic shape.
- [ ] #2 Apply the chosen elevation to agreed surfaces. With shadows off, invalid fields, selected tabs and focus indicators remain visible.
- [ ] #3 Use a real modal dialog and drawer over detailed content to verify adjustable full-screen backdrop blur, including zero. The foreground stays sharp and ordinary popovers do not blur the page.
- [ ] #4 Verify a usable fallback without enhanced corner or blur support. Cover both schemes, forced colours and old custom tokens in the bundled theme and copies. Regenerate and document the theme and test representative examples.
<!-- AC:END -->
