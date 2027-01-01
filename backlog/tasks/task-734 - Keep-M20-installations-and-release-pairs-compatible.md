---
id: TASK-734
title: Keep M20 installations and release pairs compatible
status: Done
assignee: []
created_date: '2027-01-01T19:36:35Z'
updated_date: '2027-01-01T19:58:50Z'
field_updated_at:
  content: '2027-01-01T19:58:50.227Z'
  status: '2027-01-01T19:58:50.227Z'
labels: []
milestone: m-20
dependencies: []
priority: high
ordinal: 733000
workflow_history:
  - at: '2027-01-01T19:36:37Z'
    status: In Progress
  - at: '2027-01-01T19:53:22Z'
    checked: {ac: [1, 2]}
  - at: '2027-01-01T19:58:50Z'
    from: In Progress
    status: Done
    checked: {ac: [3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An incompatible UI install can mutate the manifest and lockfile. Pages and create-lumiose can combine pre-M20 and M20 sources.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Reject incompatible UI without leaving dependency or source changes, including in an uninstalled project.
- [x] #2 Pages assembles compatible releases and carries the complete UI site dependencies.
- [x] #3 The packed themed starter resolves a compatible UI version and can accept another theme.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Validate compatibility before dependency changes. Exercise mixed release inputs, the packed generator, and reapplication without publishing.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The runtime peer range can include a framework without the theme commands. Pages now checks both tag trees and keeps the existing site until both releases support themes. The UI tag supplies the complete editor and block files. Actionlint passed. Verified the restore paths against the working revision and tested seven selector cases with local refs and simulated release metadata, including both release orders and the previous stable tags. No deployment.

An uninstalled UI declaration can resolve to an older version through the lockfile. Check the range before invoking a package manager, keep checking actual package support for installed copies, and ask for an install first when the declaration is ambiguous. Seven targeted checkout regressions passed. The CLI rejected an offline fresh app pinned to UI 0.4.0 with Inter and left package.json unchanged, with no lockfile, node_modules or theme stylesheet created.

The CLI also checks whether a hoisted copy could be replaced by an incompatible app dependency when adding fonts. Verified the regression with a nested app, an older UI declaration and an Inter theme. The CLI exited with code 2 and left the manifest, lockfile and sources intact. The full repository check passed. The package smoke test packed 16 packages and built and exercised an SSR app in development and production. A second fixture installed the packed generator and local UI through a loopback registry, applied a second theme, kept a repeat unchanged and built five pages. This fixture used the unreleased local UI carrying version 0.4.0. The generated ^0.4.0 still excludes 0.5.0. The minimum for themed projects awaits Q1.

The approved minimum is 0.5.0. The CLI asks for ^0.5.0 when adding UI and keeps existing declarations. The generator uses that minimum for editor themes and follows newer component copies when packed later. Plain --ui keeps its existing policy. Checked both release orders and a rejected ^0.4.1 checkout. All 27 focused tests, the three docs checks and pnpm check passed. The package smoke test packed 16 packages and exercised development and production. A local registry simulated UI 0.5.0 with the default tag still at 0.4.0. The packed themed starter resolved 0.5.0, applied a second theme, left a repeat unchanged and built five pages. Existing npm and pnpm apps also installed 0.5.0. The npm fixture with ^0.4.1 kept its manifest and lockfile. No published versions, tags or deployments changed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Themed installs request a compatible UI range, check existing dependencies before installation, and preserve local edits. Pages waits for support in both releases.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T19:38:30Z by @codex

> The published UI 0.4.0 lacks theme support. If the framework ships first, its generator would keep asking for ^0.4.0, excluding a later 0.5.x. Should the themed generator and automatic UI install require ^0.5.0 as their first supported line? Recommended for the M20 feature release. The other option is to accept both a 0.4.1 patch and a 0.5.x minor. Ordinary --ui projects keep the existing version policy. This sets the dependency range only and does not publish anything.

Answered 2027-01-01T19:54:53Z by @codex

> Use ^0.5.0 for the first M20-compatible line in themed starters and automatic UI installs. Keep ordinary --ui projects on their existing version policy. This sets the dependency range only.
<!-- SECTION:QUESTIONS:END -->
