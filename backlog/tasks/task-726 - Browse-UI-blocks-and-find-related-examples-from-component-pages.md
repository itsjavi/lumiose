---
id: TASK-726
title: Browse UI blocks and find related examples from component pages
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T16:51:25Z'
updated_date: '2027-01-01T18:16:30Z'
field_updated_at:
  status: '2027-01-01T18:16:30.634Z'
  assignee: '2027-01-01T17:40:25.986Z'
  content: '2027-01-01T18:16:30.634Z'
labels:
  - ui
  - web
  - blocks
milestone: m-20
dependencies:
  - TASK-712
  - TASK-724
  - TASK-725
references:
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/components/UiComponentPage.stsx
  - apps/web/src/components/UiGallery.stsx
  - apps/web/e2e/ui.e2e.ts
  - backlog/assets/m20-theme-editor.png
  - backlog/assets/m20-theme-phone.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
  - decision-113
  - decision-97
  - decision-107
type: feature
ordinal: 725000
workflow_history:
  - at: '2027-01-01T16:51:28Z'
    status: To Do
  - at: '2027-01-01T17:40:25Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:30Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
People looking for an app layout need to browse complete examples. Someone reading about Splitter or Drawer should also be able to see it inside an app, choose a theme and take the same working example into a project.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Expose a dedicated Blocks gallery alongside the existing component gallery. Preserve the existing component pages, their first examples, keyboard navigation and links.
- [x] #2 Make the workspace and other available blocks discoverable from the components they actually use. Show the live block, its source, copy action and required setup using TASK-725. Keep specialist component pages usable without a related block.
- [x] #3 Open the chosen block in the theme editor without losing the choice of block. Changing examples inside the editor keeps the draft. Cover a round trip for the workspace and a smaller block.
- [x] #4 Verify keyboard navigation, narrow layouts, accessibility and links in the static site at the root and under a base path. Check for broken references between the gallery, component pages and editor.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build independent local workflows, expose their running source and setup in Blocks, and reuse the same components in Compare. Check the interaction paths, coverage, responsive layout and an app outside the site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Tested workspace and team round trips from the component page at a base path. Root and prefixed builds produced 403 files each. Existing gallery, demo, keyboard and component checks passed. The docs link test also verifies the standalone UI routes exist.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Linked the gallery and editor from UI navigation, the theming guide and related component pages. View source opens the chosen block’s setup.
<!-- SECTION:FINAL_SUMMARY:END -->
