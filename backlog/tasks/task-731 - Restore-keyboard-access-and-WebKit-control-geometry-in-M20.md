---
id: TASK-731
title: Restore keyboard access and WebKit control geometry in M20
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:27Z'
labels: []
milestone: m-20
dependencies: []
priority: high
ordinal: 730000
workflow_history:
  - at: '2027-01-01T19:36:29Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Hidden analytics toggles lose their tab stop, partly visible artwork can place a menu off screen, and TASK-601 affects dates and selects in the new blocks.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Keyboard users reach periods after reveal and artwork menus stay in view.
- [ ] #2 Date fields show focus and selectedcontent copies cannot distort triggers or duplicate option lookups.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Correct the shared components, generated theme and option queries. Verify focused cases across engines without upgrading Playwright.
<!-- SECTION:PLAN:END -->
