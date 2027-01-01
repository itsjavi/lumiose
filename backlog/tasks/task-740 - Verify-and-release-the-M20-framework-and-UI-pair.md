---
id: TASK-740
title: Verify and release the M20 framework and UI pair
status: In Progress
assignee: []
created_date: '2027-01-01T21:05:08Z'
updated_date: '2027-01-01T21:47:04Z'
field_updated_at:
  content: '2027-01-01T21:47:04.398Z'
labels: []
milestone: m-20
dependencies: []
ordinal: 739000
workflow_history:
  - at: '2027-01-01T21:05:11Z'
    status: In Progress
  - at: '2027-01-01T21:47:04Z'
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Run the local CI checks and pre-minor defensive review, fix failures, push main and wait for CI and UI Browsers. Publish the compatible pair using the project release scripts only once the gates pass.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Run local checks, record the pre-minor review and address release blockers.
- [ ] #2 Push main and confirm the hosted workflows are green for the pushed commit.
- [ ] #3 Publish the approved framework and UI versions, confirm package metadata and check the site deployment.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Pre-minor defensive review per decision-56 compared the framework with v0.10.0. No production changes in the request handler, server adapter or compiler crates. Checked early request bounds and streamed body limits, Origin checks before middleware, POST-only page actions and own-property lookup, form parsing, HTML and attribute escaping, script payload encoding, URL filtering, SVG and CSS sanitization, and the trusted Markdown contract. The documented behavior for clients without either browser origin header remains unchanged. Checked the new theme path for bounded local parsing, fixed font choices, file and symlink protection, dependency preflight and rechecking before writes. The full check passed including request, rendering, sanitization and CLI tests. No new actionable findings in this scope. Package audit passed with seven low or moderate advisories and Cargo audit with one maintenance warning.

Local checks passed on the pinned toolchains. pnpm check, Cargo formatting and Clippy, both audit gates, all three docs checks, 16 packed tarballs with development and production smoke checks, and 11 example suites completed. Site Playwright had 314 passes and four skips. UI Playwright had 3,595 passes and 292 skips, plus one failure from asserting an unsupported CSS property. Verified the pressed label and highlight visually in Linux WebKit. CSS.supports returned false for forced-color-adjust even though the forced palette was active. In 2fc24911 the property assertion follows support while the state, text and background checks always run. The updated case passed in both Chromium modes, Firefox and WebKit. The fixture type check and lint passed. Separately, npm reproduced ERESOLVE for a plain starter requesting UI ^0.4.0 with the planned framework ^0.11.0 using a local registry fixture and the published UI peer. Awaiting Q2 before changing that generated range.

Plain and themed starters now share the approved UI minimum. The same npm fixture that reproduced ERESOLVE resolved framework 0.11.0 with UI 0.5.0 when offered both UI versions. The packed SSR starter requested the correct range before the smoke test substituted tarballs. All 16 packages passed, including checks, build and Chromium in development and production. All three docs checks and the final pnpm check passed.
<!-- SECTION:NOTES:END -->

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
