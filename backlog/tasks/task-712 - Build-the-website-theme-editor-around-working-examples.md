---
id: TASK-712
title: Build the website theme editor around working examples
status: To Do
assignee: []
created_date: '2027-01-01T13:02:09Z'
updated_date: '2027-01-01T13:05:10Z'
field_updated_at:
  content: '2027-01-01T13:05:10.069Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-704
references:
  - apps/web/src/routes/ui/[[...path]]/page.stsx
  - apps/web/src/components/UiPreview.stsx
  - apps/web/src/components/ThemePalette.stsx
  - https://ui.shadcn.com/create
  - https://www.radix-ui.com/themes/docs/theme/overview
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-90
  - decision-107
  - decision-110
type: feature
ordinal: 706000
workflow_history:
  - at: '2027-01-01T13:02:12Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The existing gallery shows components in isolation and the theming guide shows swatches. The editor needs to show what a change does to a complete task. Draw on shadcn’s quick start and Radix’s compact controls next to real examples. Keep the site navigation and editor readable even if the draft has white text on white.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Review a disposable layout and the proposed entry point, control grouping and reset behaviour before committing to the developer experience. The gallery and theming guide stay accessible.
- [ ] #2 Use real Lumiose components for a complete interaction such as editing a profile, opening a confirmation dialog and seeing feedback. Include a text-heavy example for Typography as it lands.
- [ ] #3 Prove one live colour edit end to end. Changes and mode switches reach the preview and open overlays without styling the surrounding site, losing input or focus, or changing the site’s own mode.
- [ ] #4 Verify the initial server preview, usable keyboard navigation, focus after dismissing overlays, narrow layouts at 320 and 390 px, RTL and no unintended layout jumps. Test and document how to reach the editor.
<!-- AC:END -->
