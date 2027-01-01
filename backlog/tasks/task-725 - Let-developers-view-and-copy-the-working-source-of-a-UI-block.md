---
id: TASK-725
title: Let developers view and copy the working source of a UI block
status: To Do
assignee: []
created_date: '2027-01-01T16:50:59Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A block is useful outside the preview only if the shown code includes its behaviour, layout, data and setup. The current website already uses the checked examples from UI documentation as the source of individual demos. Carry that guarantee through to complete workflows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Use one maintained example for the rendered block, displayed source and clipboard content. Include the layout styles, required imports, local sample data and any interactive setup. Verify the displayed example stays in sync when the source changes.
- [ ] #2 Show required themed components and setup using existing Lumiose commands. The copied example must have no worktree paths, website dependencies, editor state, or hidden data service. Keep any hosting or Compare logic outside the reusable source.
- [ ] #3 Test the complete copy flow including clipboard failure and keyboard access. In a clean Lumiose app follow only the shown instructions and verify the same interaction and styling with the default and a customised theme.
- [ ] #4 Keep the existing component snippets working. Check the standalone example and the website build. Record the approved developer-facing example before introducing any new public authoring conventions.
<!-- AC:END -->
