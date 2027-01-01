---
id: TASK-700
title: Deploy the website only from stable release tags
status: Done
assignee: []
created_date: '2027-01-01T00:18:18Z'
updated_date: '2027-01-01T01:36:23Z'
field_updated_at:
  status: '2027-01-01T00:27:25.556Z'
  content: '2027-01-01T01:36:23.843Z'
labels: []
dependencies: []
decisions:
  - decision-54
modified_files:
  - .github/workflows/pages.yml
  - .github/workflows/release.yml
  - .github/CONTRIBUTING.md
  - AGENTS.md
ordinal: 694000
workflow_history:
  - at: '2027-01-01T00:18:21Z'
    status: In Progress
  - at: '2027-01-01T00:27:25Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The live site shows release versions but main can already contain unreleased framework or UI documentation and code. The two packages release independently.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Pushes to main and manual dry runs cannot deploy Pages.
- [x] #2 Only stable releases can deploy, with the framework and UI documentation matching the versions shown.
- [x] #3 Document the deployment rules and verify workflow and version selection.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Run Pages after successful tag pushes through Release. Verify stable published tags against GitHub releases and the triggering commit. Build the released framework workspace with UI source, docs and demos from the independent UI tag. Keep the existing deployment environment and verify using previous releases.

With both tag rules approved, call Pages directly from the successful GitHub release job. Resolve the highest published stable version per package family when Pages runs so completion order cannot roll either one back.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified github-pages allows only framework and UI release tag patterns. Checked the release selector against GitHub and fixtures covering both families, prereleases, drafts, malformed tags and older versions. A mismatched SHA and a mismatched package version failed as expected. The v0.9.1 and UI 0.3.0 production build passed six Playwright cases. A separate v0.10.0 and UI 0.3.0 prerender showed both correct versions on the home, docs, UI and Button pages.

The UI 0.4.0 release finished before v0.10.0. Pages paired it with v0.9.1, whose compiler rejected the new UI event handlers. Pages now checks the published UI peer range before building. An incompatible pair leaves the site alone until the other release calls Pages. The selector passed ten fixtures covering both release orders, compatible versions and invalid metadata, and selected v0.10.0 with UI 0.4.0 against GitHub and npm. Actionlint, formatting and pnpm check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Release calls Pages after npm and GitHub publication. The framework and UI use independently tagged sources, with UI templates and examples kept alongside the UI docs. Actionlint, formatting and pnpm check passed. No tag was pushed or production deployment attempted. Tags created before this change retain the older workflow.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T00:18:31Z

> Should both stable framework and UI releases update the site using the matching released source for each, or should only framework releases update it? May the Pages environment allow the selected tag patterns?

Answered 2027-01-01T00:21:47Z

> Both stable framework and UI releases should update the site. The github-pages environment may allow both tag patterns.
<!-- SECTION:QUESTIONS:END -->
