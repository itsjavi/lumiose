---
id: TASK-734
title: Keep M20 installations and release pairs compatible
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:35Z'
labels: []
milestone: m-20
dependencies: []
priority: high
ordinal: 733000
workflow_history:
  - at: '2027-01-01T19:36:37Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An incompatible UI install can mutate the manifest and lockfile. Pages and create-lumiose can combine pre-M20 and M20 sources.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Reject incompatible UI without leaving dependency or source changes, including in an uninstalled project.
- [ ] #2 Pages assembles compatible releases and carries the complete UI site dependencies.
- [ ] #3 The packed themed starter resolves a compatible UI version and can accept another theme.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Validate compatibility before dependency changes. Exercise mixed release inputs, the packed generator, and reapplication without publishing.
<!-- SECTION:PLAN:END -->
