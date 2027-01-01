---
id: TASK-733
title: Keep M20 gallery blocks local and match copied examples
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:32Z'
labels: []
milestone: m-20
dependencies: []
priority: high
ordinal: 732000
workflow_history:
  - at: '2027-01-01T19:36:35Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Workspace can submit drafts without scripts. Block sources, fonts, checkout validation and gallery state cues differ across environments.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Without scripts all sources remain reachable and workspace drafts never submit to a server.
- [ ] #2 Copied examples include required typography, checkout rejects fractions, and registry metadata includes secondary where supported.
- [ ] #3 Gallery selection and copying stay accessible, with recurring coverage for the gallery and editor.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Correct the copy setup and local examples, synchronize registry metadata, and cover accessibility and no-script behavior in app tests.
<!-- SECTION:PLAN:END -->
