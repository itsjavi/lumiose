---
id: TASK-693
title: >-
  Check: lumiose build of a create-lumiose static --ui app fails with ENOENT for
  the loader asset
status: Done
assignee: []
created_date: '2026-12-31T11:43:59Z'
updated_date: '2026-12-31T12:54:10Z'
field_updated_at:
  status: '2026-12-31T12:54:10.064Z'
  content: '2026-12-31T12:54:10.064Z'
labels:
  - build
  - bug
milestone: m-19
dependencies: []
priority: high
type: spike
ordinal: 686000
workflow_history:
  - at: '2026-12-31T11:44:02Z'
    status: To Do
  - at: '2026-12-31T11:46:57Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:50:05Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T12:54:10Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
While spiking TASK-663, a `create-lumiose -t static --ui` app using the published lumiose 0.9.1 and @lumiose/ui 0.3.0 ran `lumiose build`, prerendered every route, then exited 1 with ENOENT for `dist/client/assets/loader-*.js`, with or without the themed page. Not yet checked on main. If it reproduces, new apps from the scaffold cannot build.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The failure is reproduced (or ruled out) on main with a freshly scaffolded static --ui app, and on the published version
- [x] #2 If it reproduces, the cause is fixed with a test, or a bug task with the cause is filed
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build fresh static --ui scaffolds with published and workspace packages, trace the missing loader, then cover any fix with a regression test and verify a clean build.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reproduced with Node 26.15.1 and Vite 8.4.6. In an empty npm project, npm install create-lumiose@0.9.1 @lumiose/ui@0.3.0 then node_modules/.bin/create-lumiose ../published -t static --ui --yes, cd ../published, npm install --save-exact lumiose@0.9.1 @lumiose/ui@0.3.0, npm run build. Standalone npx create-lumiose@0.9.1 rejects --ui unless it can resolve @lumiose/ui (separate packaging bug: UI is a dev dependency and readUiPackage checks it at runtime, so ship the UI version in the generator and test the isolated CLI).
Main 837490cf: node packages/create/src/bin.ts <app> -t static --ui --yes, pnpm pack for lumiose, @lumiose/{vite,cli,adapter-node,ui}, set those dependencies and overrides to the file tarballs, npm install --offline, link the workspace compiler, npm run build. Both builds emitted an 18.13 kB loader, reported “✓ 5 files prerendered.” then exited 1 with ENOENT opening dist/client/assets/loader-BO9_EjbY.js. Linking source alone masked it.
The runtime transform skipped published .js files, so an island-free app built the full loader. Background precompression could stat it before unused entries were removed and open it afterwards. Match both JS and TS and prune before compressing. The regression test failed before the fix. All 45 build, client-runtime and precompress tests and the Vite type check passed afterwards. A fresh fixed packed app exited 0 with 5 files prerendered, 8 precompressed and no loader or SPA files left.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reproduced on published packages (create-lumiose/lumiose 0.9.1, @lumiose/ui 0.3.0) and on packed main at 837490cf: `lumiose build` of a `create-lumiose -t static --ui` app prerendered every route, then exited 1 with ENOENT for dist/client/assets/loader-*.js. Cause: the runtime transform matched only `.ts` files, so published `.js` files were skipped and an unused loader stayed large enough for precompression, which raced its deletion. Fix (packages/vite/src/app/production/build.ts, client-runtime.ts): match both extensions and prune unused client entries before compression starts. A regression test failed before the fix; a freshly packed scaffold now exits 0 (5 files prerendered, 8 precompressed, no leftover loader). Follow-up filed: standalone `npx create-lumiose --ui` rejects the flag.
<!-- SECTION:FINAL_SUMMARY:END -->
