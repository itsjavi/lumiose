---
id: TASK-621
title: Release 0.9.0
status: In Progress
assignee: []
created_date: '2026-12-22T15:18:47Z'
labels: []
dependencies: []
priority: high
ordinal: 613000
workflow_history:
  - at: '2026-12-22T15:18:49Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Release the fixes and the hardening since 0.8.1 as 0.9.0, a minor, then rerun the published benchmarks on it: the committed results are from 2026-10-12 and measured Lumiose 0.1.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The delta security review since v0.8.1 ran and its findings are fixed or tasks
- [ ] #2 The checks and pnpm pack:check pass
- [ ] #3 pnpm release:version 0.9.0 ran with the scale gate and 0.9.0 is on npm
- [ ] #4 The fullstack, js-framework-benchmark and SSR results are rerun on 0.9.0 and committed
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Delta security review (decision-56), v0.8.1..HEAD. The full review of the handler, actions, Origin check, body parsing, sanitizers and SSR escaping ran on 2026-12-22 (docs/maintenance/cve-review.md); this one read the changes since v0.8.1 in lumiose, @lumiose/vite, the language server and the CSS crate, and the main changes in the compiler crate. Findings, both dev only, in 0.8.1 too, reproduced and fixed in e7265e97 with tests: (1) @lumiose/vite: a request for a file with ?client let the browser load the file outside server.fs.allow, and one that fs.deny covers; (2) @lumiose/stsx: ?import&raw did the same for .stsx files outside server.fs.allow. No new sink in SSR. Not reviewed again: the scanner's changes in depth.
<!-- SECTION:NOTES:END -->
