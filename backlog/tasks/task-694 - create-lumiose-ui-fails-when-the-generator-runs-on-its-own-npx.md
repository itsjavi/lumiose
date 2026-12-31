---
id: TASK-694
title: 'create-lumiose: --ui fails when the generator runs on its own (npx)'
status: Done
assignee: []
created_date: '2026-12-31T12:54:12Z'
updated_date: '2026-12-31T13:13:08Z'
field_updated_at:
  status: '2026-12-31T13:13:08.271Z'
  content: '2026-12-31T13:13:08.271Z'
labels:
  - create
  - bug
milestone: m-19
dependencies: []
priority: high
type: bug
ordinal: 687000
workflow_history:
  - at: '2026-12-31T12:54:15Z'
    status: To Do
  - at: '2026-12-31T13:07:21Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:10:58Z'
    checked: {ac: [1]}
  - at: '2026-12-31T13:11:46Z'
    checked: {ac: [2]}
  - at: '2026-12-31T13:13:08Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while checking TASK-693: `npx create-lumiose@0.9.1 <dir> --ui` rejects the `--ui` flag, because the published generator discovers the @lumiose/ui version through a development dependency that is not installed with it. Installing @lumiose/ui next to the generator makes the flag work, which hides the bug in the monorepo.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The published generator knows the @lumiose/ui version to install without a development dependency (e.g. written into the package at build or release time)
- [x] #2 A test runs the packed generator in isolation with --ui and checks the scaffolded package.json
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Reproduce --ui with the published and locally packed standalone CLI. Carry the independent UI version in the generator tarball, then check the generated dependency in the isolated pack smoke test and verify the scaffolds.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reproduced with separate npm installs of create-lumiose@0.9.1 and the unchanged workspace tarball. Both exited 2 for create-lumiose ./app -t static --ui --yes, saying UI was not on npm yet. The build now embeds the independently released UI manifest version in dist/ui-version.js at every prepack. This keeps the version in step with UI releases without changing either release script or installing UI at runtime. Removed the obsolete pre-publication gate. The fixed standalone tarball had no installed @lumiose/ui and produced ^0.3.0, both stylesheet imports and the UI skill. Without --ui the dependency was absent. A nonempty target was refused with exit 1. All 27 create tests and the package typecheck passed.

The CI pack smoke test now runs the isolated tarball with --template ssr --ui --yes and checks the generated @lumiose/ui range against the packed UI manifest before substituting tarballs. pnpm pack:check --smoke passed for 16 packages, including the scaffold assertion, app check and build, and the dev and preview Playwright tests. Local test servers ran sequentially on port 5560. All 53 script tests passed. Formatting completed and lint passed with warnings outside the change.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reproduced with the published create-lumiose 0.9.1 and the packed workspace generator, each installed alone in an empty npm project: `create-lumiose ./app -t static --ui --yes` exited 2 with "--ui comes with the first release of @lumiose/ui, which is not on npm yet." The build now embeds the independent @lumiose/ui version into the generator's compiled module at prepack (release scripts unchanged); the fixed tarball exits 0 and writes "@lumiose/ui": "^0.3.0", both stylesheet imports and the UI skill, with no UI package installed next to it. The CI pack smoke test runs the isolated generator with --ui and checks the dependency against the packed UI version. manual-setup.md now lists `--ui` as available. Checked: 27 generator tests, 53 script tests, `pnpm pack:check --smoke` (16 packages, build and both Playwright modes).
<!-- SECTION:FINAL_SUMMARY:END -->
