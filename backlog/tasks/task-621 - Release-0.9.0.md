---
id: TASK-621
title: Release 0.9.0
status: Done
assignee: []
created_date: '2026-12-22T15:18:47Z'
updated_date: '2026-12-22T22:18:28Z'
field_updated_at:
  status: '2026-12-22T17:11:05.086Z'
  content: '2026-12-22T22:18:28.458Z'
labels: []
dependencies: []
priority: high
ordinal: 613000
workflow_history:
  - at: '2026-12-22T15:18:49Z'
    status: In Progress
  - at: '2026-12-22T17:11:05Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Release the fixes and the hardening since 0.8.1 as 0.9.0, a minor, then rerun the published benchmarks on it: the committed results are from 2026-10-12 and measured Lumiose 0.1.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The delta security review since v0.8.1 ran and its findings are fixed or tasks
- [x] #2 The checks and pnpm pack:check pass
- [x] #3 pnpm release:version 0.9.0 ran with the scale gate and 0.9.0 is on npm
- [x] #4 The fullstack, js-framework-benchmark and SSR results are rerun on 0.9.0 and committed
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Delta security review (decision-56), v0.8.1..HEAD. The full review of the handler, actions, Origin check, body parsing, sanitizers and SSR escaping ran on 2026-12-22 (docs/maintenance/cve-review.md); this one read the changes since v0.8.1 in lumiose, @lumiose/vite, the language server and the CSS crate, and the main changes in the compiler crate. Findings, both dev only, in 0.8.1 too, reproduced and fixed in e7265e97 with tests: (1) @lumiose/vite: a request for a file with ?client let the browser load the file outside server.fs.allow, and one that fs.deny covers; (2) @lumiose/stsx: ?import&raw did the same for .stsx files outside server.fs.allow. No new sink in SSR. Not reviewed again: the scanner's changes in depth.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
0.9.0 is released: every package is on npm, with the GitHub release and the VS Code extension. The scale gate against v0.8.1 passed (build 0.950x, dev cold start 1.011x, HMR 1.037x, peak RSS 1.014x). The delta security review found two dev server holes, both fixed in e7265e97.

The fullstack, js-framework-benchmark and SSR results were rerun on 0.9.0 with the upgraded frameworks, and the README numbers regenerated. The published SSR numbers are from a second run, because the first ran on a busy machine; Lumiose and Svelte are tied within the noise there. Astro 7.5.3 and SvelteKit 3.6.0 were too new for pnpm's release age window, so 7.5.2 and 3.5.3 were measured.

The first CI run of the release commit failed on Windows only: the new test expected 403, but the runner's temp directory was on another drive and Vite answered 404. 5755c36f moves the temp directory to the checkout's drive.

Open: the compiler scanner's changes since v0.8.1 were not reviewed in depth.

Update: the security advisory is published as GHSA-rr26-hjjv-937w (@lumiose/vite 0.5.0 to 0.8.1, @lumiose/stsx 0.8.0 to 0.8.1, moderate). No CVE was requested.
<!-- SECTION:FINAL_SUMMARY:END -->
