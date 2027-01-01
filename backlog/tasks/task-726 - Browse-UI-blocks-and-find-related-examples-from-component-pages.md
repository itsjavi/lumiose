---
id: TASK-726
title: Browse UI blocks and find related examples from component pages
status: To Do
assignee: []
created_date: '2027-01-01T16:51:25Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
People looking for an app layout need to browse complete examples. Someone reading about Splitter or Drawer should also be able to see it inside an app, choose a theme and take the same working example into a project.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Expose a dedicated Blocks gallery alongside the existing component gallery. Preserve the existing component pages, their first examples, keyboard navigation and links.
- [ ] #2 Make the workspace and other available blocks discoverable from the components they actually use. Show the live block, its source, copy action and required setup using TASK-725. Keep specialist component pages usable without a related block.
- [ ] #3 Open the chosen block in the theme editor without losing the choice of block. Changing examples inside the editor keeps the draft. Cover a round trip for the workspace and a smaller block.
- [ ] #4 Verify keyboard navigation, narrow layouts, accessibility and links in the static site at the root and under a base path. Check for broken references between the gallery, component pages and editor.
<!-- AC:END -->
