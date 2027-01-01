---
id: TASK-725
title: Let developers view and copy the working source of a UI block
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T16:50:59Z'
updated_date: '2027-01-01T18:16:29Z'
field_updated_at:
  status: '2027-01-01T18:16:29.814Z'
  assignee: '2027-01-01T17:40:23.177Z'
  content: '2027-01-01T18:16:29.814Z'
labels:
  - ui
  - web
  - blocks
milestone: m-20
dependencies: []
references:
  - apps/web/src/content/ui-demos.ts
  - apps/web/src/components/UiExample.stsx
  - packages/ui/docs/themed-components.md
  - apps/web/src/content/ui-demos.test.ts
  - backlog/assets/m20-theme-drawer.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
  - decision-113
  - decision-106
  - decision-97
type: feature
ordinal: 724000
workflow_history:
  - at: '2027-01-01T16:51:03Z'
    status: To Do
  - at: '2027-01-01T17:40:23Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:29Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A block is useful outside the preview only if the shown code includes its behaviour, layout, data and setup. The current website already uses the checked examples from UI documentation as the source of individual demos. Carry that guarantee through to complete workflows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Use one maintained example for the rendered block, displayed source and clipboard content. Include the layout styles, required imports, local sample data and any interactive setup. Verify the displayed example stays in sync when the source changes.
- [x] #2 Show required themed components and setup using existing Lumiose commands. The copied example must have no worktree paths, website dependencies, editor state, or hidden data service. Keep any hosting or Compare logic outside the reusable source.
- [x] #3 Test the complete copy flow including clipboard failure and keyboard access. In a clean Lumiose app follow only the shown instructions and verify the same interaction and styling with the default and a customised theme.
- [x] #4 Keep the existing component snippets working. Check the standalone example and the website build. Record the approved developer-facing example before introducing any new public authoring conventions.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build independent local workflows, expose their running source and setup in Blocks, and reuse the same components in Compare. Check the interaction paths, coverage, responsive layout and an app outside the site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
A source test compares every file to the running implementation. Extracted all eight displayed examples into a packed starter and verified type checking and production rendering. Each block includes Vite types for raw script imports. Verified workspace actions and drawer focus in the installed app and keyboard copy fallback on the website.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The gallery displays and copies the files used by each live block, with local component imports, setup and a page example.
<!-- SECTION:FINAL_SUMMARY:END -->
