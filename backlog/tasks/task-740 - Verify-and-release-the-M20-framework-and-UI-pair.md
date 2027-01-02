---
id: TASK-740
title: Verify and release the M20 framework and UI pair
status: Done
assignee: []
created_date: '2027-01-01T21:05:08Z'
updated_date: '2027-01-01T22:45:59Z'
field_updated_at:
  content: '2027-01-01T22:45:59.471Z'
  status: '2027-01-01T22:45:59.471Z'
labels: []
milestone: m-20
dependencies: []
ordinal: 739000
workflow_history:
  - at: '2027-01-01T21:05:11Z'
    status: In Progress
  - at: '2027-01-01T21:47:04Z'
    checked: {ac: [1]}
  - at: '2027-01-01T22:35:49Z'
    checked: {ac: [2]}
  - at: '2027-01-01T22:45:59Z'
    from: In Progress
    status: Done
    checked: {ac: [3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Run the local CI checks and pre-minor defensive review, fix failures, push main and wait for CI and UI Browsers. Publish the compatible pair using the project release scripts only once the gates pass.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Run local checks, record the pre-minor review and address release blockers.
- [x] #2 Push main and confirm the hosted workflows are green for the pushed commit.
- [x] #3 Publish the approved framework and UI versions, confirm package metadata and check the site deployment.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Pre-minor defensive review per decision-56 compared the framework with v0.10.0. No production changes in the request handler, server adapter or compiler crates. Checked early request bounds and streamed body limits, Origin checks before middleware, POST-only page actions and own-property lookup, form parsing, HTML and attribute escaping, script payload encoding, URL filtering, SVG and CSS sanitization, and the trusted Markdown contract. The documented behavior for clients without either browser origin header remains unchanged. Checked the new theme path for bounded local parsing, fixed font choices, file and symlink protection, dependency preflight and rechecking before writes. The full check passed including request, rendering, sanitization and CLI tests. No new actionable findings in this scope. Package audit passed with seven low or moderate advisories and Cargo audit with one maintenance warning.

Local checks passed on the pinned toolchains. pnpm check, Cargo formatting and Clippy, both audit gates, all three docs checks, 16 packed tarballs with development and production smoke checks, and 11 example suites completed. Site Playwright had 314 passes and four skips. UI Playwright had 3,595 passes and 292 skips, plus one failure from asserting an unsupported CSS property. Verified the pressed label and highlight visually in Linux WebKit. CSS.supports returned false for forced-color-adjust even though the forced palette was active. In 2fc24911 the property assertion follows support while the state, text and background checks always run. The updated case passed in both Chromium modes, Firefox and WebKit. The fixture type check and lint passed. Separately, npm reproduced ERESOLVE for a plain starter requesting UI ^0.4.0 with the planned framework ^0.11.0 using a local registry fixture and the published UI peer. Awaiting Q2 before changing that generated range.

Plain and themed starters now share the approved UI minimum. The same npm fixture that reproduced ERESOLVE resolved framework 0.11.0 with UI 0.5.0 when offered both UI versions. The packed SSR starter requested the correct range before the smoke test substituted tarballs. All 16 packages passed, including checks, build and Chromium in development and production. All three docs checks and the final pnpm check passed.

Pushed the release candidate 44004d0f after local checks. CI 53204560015, UI browsers 53204560083 and Binaries 53204559939 all passed. The framework scale gate passed all four thresholds. The release scripts made v0.11.0 at 1e436bf3 and @lumiose/ui@0.5.0 at a89b7a0d. Pushed the commits together and the framework tag first. Verified the packed UI peer before publishing. Both npm publish jobs and both GitHub releases succeeded. The public registry served all 23 latest versions and their tarballs, including UI with peer ^0.11.0. Installed plain and themed static starters from npm. Both passed check and built five pages. Generated CSS matched the editor, applying another theme updated it and a repeat made no change. Marketplace succeeded. The Open VSX publisher agreement remains with TASK-595.

Pages first saw an npm 404 during registry propagation. After npm returned the published UI peer, reran only the failed release selection job and its dependents. The build and deployment succeeded on run 53209418461. Checked HTTP 200 on the homepage, UI gallery, theme editor, Angle Slider, Context Menu and Angle Slider registry JSON. The live pages identify framework 0.11.0 and UI 0.5.0. All checks on the final release commit a89b7a0d passed as well, including CI 53208407280, Binaries 53208407386 and UI browsers 53208407300.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Published framework 0.11.0 and UI 0.5.0 and deployed the M20 site. Verified the npm tarballs, compatible starter ranges, theme output and hosted checks. The independent Open VSX extension upload remains blocked on the publisher account in TASK-595.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T21:05:11Z by @codex

> Which release pair should ship after green CI? Recommended framework 0.11.0 and UI 0.5.0. The CLI adds theme commands and the new UI line needs a compatible framework peer. Release the framework first, then pack UI against that minor. The alternative framework patch 0.10.1 would keep the 0.10 peer line.

Answered 2027-01-01T21:07:29Z by @codex

> Release framework 0.11.0 first and UI 0.5.0 against its peer range once all CI gates pass.

### Q2

Asked 2027-01-01T21:09:24Z by @codex

> Should plain --ui starters use the same compatible minimum ^0.5.0 as --theme for this release? Recommended yes. Packing the framework first still sees UI 0.4.0, whose published peer is ^0.10.0. That excludes the approved framework 0.11.0. Use the existing version helper for both starter paths and keep respecting newer bundled UI versions.

Answered 2027-01-01T21:45:07Z by @codex

> Use ^0.5.0 for plain --ui starters too. Keep following newer bundled UI versions.
<!-- SECTION:QUESTIONS:END -->
