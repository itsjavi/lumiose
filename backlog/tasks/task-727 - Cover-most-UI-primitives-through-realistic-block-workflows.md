---
id: TASK-727
title: Cover most UI primitives through realistic block workflows
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T16:51:28Z'
updated_date: '2027-01-01T18:16:31Z'
field_updated_at:
  status: '2027-01-01T18:16:31.494Z'
  assignee: '2027-01-01T17:40:28.769Z'
  content: '2027-01-01T18:16:31.494Z'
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
  - packages/ui/docs/llms.txt
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/content/ui-gallery.test.ts
  - apps/web/e2e/ui.e2e.ts
  - apps/web/e2e/a11y.e2e.ts
  - backlog/assets/m20-theme-comparison.png
  - apps/web/src/content/blocks.test.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
  - decision-113
  - decision-107
  - decision-112
type: task
ordinal: 726000
workflow_history:
  - at: '2027-01-01T16:51:31Z'
    status: To Do
  - at: '2027-01-01T17:40:28Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:31Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor study imports five of the 57 documented primitives plus Card and Skeleton. A user should be able to tell how a theme works across common tasks. Use the candidate workflows on TASK-712 to find meaningful gaps and keep the coverage count reproducible as the library grows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Track which blocks exercise each distinct primitive in the Components section of the UI docs. Aim for at least 80% of that inventory, currently 46 of 57. Recalculate against the shipped list. Report themed-only patterns such as Card separately.
- [x] #2 Count a component only when it renders or can be reached in the themed example for a real purpose. Exclude unused imports, hand-drawn lookalikes, documentation examples outside the editor and editor controls. Count shared components and Compare copies only once.
- [x] #3 Cover navigation, forms, data, overlays, feedback and reading with local workflows. Test a complete path in each block, including relevant empty, busy, invalid or successful states. Provide sample data and working actions without external writes.
- [x] #4 Check coverage against the component index and the tested workflows. Report the covered and uncovered primitives with reasons. Document a shortfall for review rather than padding a block with unrelated controls.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build independent local workflows, expose their running source and setup in Blocks, and reuse the same components in Compare. Check the interaction paths, coverage, responsive layout and an app outside the site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The catalogue test checks active tags against the gallery. Workflow tests exercise release editing, analytics, invites, profiles, artwork, writing, checkout and sign-in. Covered accordion, alert, autocomplete, avatar, breadcrumb, button, checkbox, checkbox-group, clipboard, collapsible, combobox, command, context-menu, date-field, dialog, drawer, editable, field, fieldset, file-upload, form, inline-autocomplete, input, input-group, menu, meter, navigation-menu, number-field, otp-field, pagination, password-field, popover, preview-card, progress, radio-group, scroll-area, select, separator, spinner, splitter, steps, switch, tabs, textarea, toast, toggle, toggle-group, toolbar and tooltip. The small datasets do not need virtual-grid, virtual-list or virtual-table. The workflows have no angle, colour or continuous value to adjust with angle-slider, color-field or slider, and no desktop menubar or scrolling marquee.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Eight working blocks cover 49 of 57 documented primitives (86%). Themed Card, Table, Badge, Label, Kbd and Typography are separate.
<!-- SECTION:FINAL_SUMMARY:END -->
