---
id: TASK-688
title: Check that linked @lumiose/ui installs ship their client scripts
status: Done
assignee: []
created_date: '2026-12-30T23:37:22Z'
updated_date: '2026-12-31T14:01:06Z'
field_updated_at:
  status: '2026-12-31T14:01:06.387Z'
  content: '2026-12-31T14:01:06.387Z'
labels:
  - ui
  - build
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: low
type: spike
ordinal: 681000
workflow_history:
  - at: '2026-12-30T23:37:25Z'
    status: To Do
  - at: '2026-12-31T13:51:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:54:04Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T14:01:06Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In a scratch app where @lumiose/ui resolved outside the project through a symlink, `lumiose build` emitted missingClientScript stubs for every server-page script and only warned, so components shipped without behaviour (doc-13 S1). Monorepos that link the package, or wrap it in a design-system package, may hit this.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A linked install and a wrapping workspace package are tested
- [x] #2 Both ship their scripts, or a proposal to fail the build with a clear message is approved on this task
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build static pages with a source link, a link to the published package layout, and a workspace wrapper. Compare scanned files against resolved client script entries. Test a narrow scanner fix if the package boundary is unambiguous.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built create-lumiose static --ui pages rendering Tabs, with pnpm link: to workspace sources (working control), link: to an unpacked @lumiose/ui tarball and workspace:* to a design system declaring lumiose and wrapping that tarball. Both packaged links exited 0 with 40 outside-project warnings and no script on the rendered page. Package discovery resolved the symlinks, then scan.ts excluded dist because the real directory was linked. Now the linked scan admits top-level dist or build named by runtime exports (module/main without exports), still skipping nested projects and unrelated output. No change to missing-script warnings. The production regression failed before the fix. Both builds now prerender five files with a Tabs entry and zero outside-project warnings. In Chromium, ArrowRight then Enter selected the second panel in dev and preview in both apps with no console errors. All 53 targeted Vite tests, Vite typecheck and framework docs check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reproduced: a `link:` to an unpacked @lumiose/ui tarball and a `workspace:*` design-system package wrapping it both built with 40 missing-script warnings and no Tabs script (a source link worked). The Vite plugin's scanner excluded the package's dist/ after resolving the symlink; it now includes the declared runtime entry directories of linked Lumiose packages and still excludes unrelated output and nested projects. Both apps now prerender with zero missing-script warnings and Tabs works by keyboard in dev and preview. The warning behaviour itself is unchanged. Checked: 270 Vite tests after rebase.
<!-- SECTION:FINAL_SUMMARY:END -->
