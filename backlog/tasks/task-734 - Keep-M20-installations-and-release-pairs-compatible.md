---
id: TASK-734
title: Keep M20 installations and release pairs compatible
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:35Z'
updated_date: '2027-01-01T19:42:33Z'
field_updated_at:
  content: '2027-01-01T19:42:33.991Z'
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

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The runtime peer range can include a framework without the theme commands. Pages now checks both tag trees and keeps the existing site until both releases support themes. The UI tag supplies the complete editor and block files. Actionlint passed. Verified the restore paths against the working revision and tested seven selector cases with local refs and simulated release metadata, including both release orders and the previous stable tags. No deployment.

An uninstalled UI declaration can resolve to an older version through the lockfile. Check the range before invoking a package manager, keep checking actual package support for installed copies, and ask for an install first when the declaration is ambiguous. Seven targeted checkout regressions passed. The CLI rejected an offline fresh app pinned to UI 0.4.0 with Inter and left package.json unchanged, with no lockfile, node_modules or theme stylesheet created.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T19:38:30Z by @codex

> The published UI 0.4.0 lacks theme support. If the framework ships first, its generator would keep asking for ^0.4.0, excluding a later 0.5.x. Should the themed generator and automatic UI install require ^0.5.0 as their first supported line? Recommended for the M20 feature release. The other option is to accept both a 0.4.1 patch and a 0.5.x minor. Ordinary --ui projects keep the existing version policy. This sets the dependency range only and does not publish anything.
<!-- SECTION:QUESTIONS:END -->
