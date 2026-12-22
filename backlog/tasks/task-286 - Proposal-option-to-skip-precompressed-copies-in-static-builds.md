---
id: TASK-286
title: 'Proposal: option to skip precompressed copies in static builds'
status: To Do
assignee: []
created_date: '2026-10-14T03:30:00Z'
updated_date: '2026-12-22T03:57:14Z'
field_updated_at:
  assignee: '2026-12-22T03:54:48.880Z'
  content: '2026-12-22T03:57:14.408Z'
labels:
  - proposal
  - build
  - deploy
dependencies: []
priority: low
ordinal: 288000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the itsjavi.com port to Lumiose 0.4.0 (the port's FINDINGS.md), gap 9. lumiose build always writes .br and .gz copies; GitHub Pages and most CDNs ignore them, and deploy/static.md tells users to delete them in CI (the port's workflow does). Options: a precompress option, a GitHub Pages adapter, or keep the CI step. A new option name needs the user's approval.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A decision is recorded; any new option is approved by the user, implemented and documented
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:14Z

> Do you approve this proposal? Nothing is built until you do.
<!-- SECTION:QUESTIONS:END -->
