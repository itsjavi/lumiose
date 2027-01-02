---
id: TASK-703.5
title: Render in themed copies, docs and gallery
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:20:04Z'
updated_date: '2027-01-02T20:01:35Z'
field_updated_at:
  status: '2027-01-02T19:14:03.223Z'
  assignee: '2027-01-02T19:06:14.323Z'
  content: '2027-01-02T20:01:35.094Z'
labels:
  - ui
  - dx
dependencies:
  - TASK-703.3
  - TASK-703.4
documentation:
  - doc-18
decisions:
  - decision-112
modified_files:
  - packages/ui/docs/composition.md
  - packages/ui/src/themed.ts
  - apps/web/e2e/ui.e2e.ts
  - packages/ui/scripts/gen-catalog.ts
parent_task_id: TASK-703
type: feature
ordinal: 722000
workflow_history:
  - at: '2027-01-01T13:20:06Z'
    status: To Do
  - at: '2027-01-02T19:06:14Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T19:14:03Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Themed copy-in components forward render and nativeButton to their headless parts and keep their classes; each component page documents render in its API table; a Composition page in packages/ui/docs explains the forms, the merge rules, islands (functions stay inside the island; tag names cross) and styling state without a state argument; the /ui gallery shows a heading level change, a tooltip on a link and a router-link trigger.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Themed wrappers pass render and nativeButton through, with tests
- [x] #2 Component pages, the Composition page and llms output are regenerated and docs:check passes
- [x] #3 Gallery examples for a heading level, a tooltip on a link and a router-link trigger work with and without JavaScript where decision-112 says they should
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Forward render through the themed copies, document the forms and verify the generated registry and live gallery with and without scripts in both themes.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Forwarded the renderer through the themed components and the twelve stand-alone parts in the appendix. Added a Composition guide, API tables and live examples. Regenerated the catalog, llms files and gallery. All three docs checks passed. The themed tests passed (81). Checked the workspace registry against the shadcn schemas and used shadcn 4.24.1 to install Tooltip, Card and Button into a packed app, then type-checked and built it. The published registry snapshot stays with release:ui. Linux Chromium measured the same initial sizes with and without JavaScript in both themes. The heading toggled and both links navigated, the scripts showed the tooltip and card, and the gallery fit 390px. The existing Avatar fallback demo requests a missing image by design.

[Heading light](../assets/task-703-accordion-light.png) · [Heading dark](../assets/task-703-accordion-dark.png) · [Tooltip light](../assets/task-703-tooltip-light.png) · [Tooltip dark](../assets/task-703-tooltip-dark.png) · [Router link light](../assets/task-703-preview-card-light.png) · [Router link dark](../assets/task-703-preview-card-dark.png)

Windows CI timed out while checking the deliberately stale Number Field table. Validate all API rows before formatting the catalog and batch TypeScript requests per page. All 13 docs contract tests passed with the original timeouts. Type checking and docs:check passed. Regeneration left the catalog and docs byte-for-byte unchanged.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Documented composition, shipped the copy-in changes and checked the gallery and a shadcn installation.
<!-- SECTION:FINAL_SUMMARY:END -->
