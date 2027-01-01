---
id: TASK-732
title: Preserve accessible theme drafts, contrast and spacing
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:29Z'
labels: []
milestone: m-20
dependencies: []
priority: high
ordinal: 731000
workflow_history:
  - at: '2027-01-01T19:36:32Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Anchor navigation discards edits, presets bypass validation and the contrast audit misses selected rows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Keep drafts on ordinary anchor navigation, preserve spacing and reject failing preset combinations.
- [ ] #2 Audit the ring against secondary and preserve the block focus outline in previews.
- [ ] #3 Make Compare, invalid hex, clipboard results and the Advanced disclosure accessible and tested.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Fix the shared model and editor. Check editing, navigation, forced colors and mobile keyboard paths on the site.
<!-- SECTION:PLAN:END -->
