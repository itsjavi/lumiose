---
id: TASK-663.1.1
title: Add Skeleton loading placeholders to the themed components
status: Done
assignee: []
created_date: '2026-12-31T14:38:35Z'
updated_date: '2026-12-31T19:58:09Z'
field_updated_at:
  content: '2026-12-31T19:58:09.413Z'
  status: '2026-12-31T19:58:09.413Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
references:
  - https://ui.shadcn.com/docs/components/skeleton
  - packages/ui/docs/theming.md
documentation:
  - packages/ui/DESIGN.md
  - doc-17
decisions:
  - decision-93
  - decision-106
parent_task_id: TASK-663.1
type: feature
ordinal: 692000
workflow_history:
  - at: '2026-12-31T14:38:38Z'
    status: To Do
  - at: '2026-12-31T19:55:47Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T19:58:09Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This tracks the Skeleton portion of TASK-663.1. The existing lu-skeleton class leaves each app to supply the loading semantics by hand. Follow the approved copy-in design in doc-17 section 6.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The themed Skeleton is available through the component registry and CLI.
- [x] #2 Assistive technology gets one labelled busy region with the decorative placeholders hidden.
- [x] #3 Rectangular and circular placeholders remain visible in forced colors and stay still with reduced motion.
- [x] #4 Package docs, a gallery example and accessibility tests cover a loading layout with multiple placeholders.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified lumiose ui add skeleton with the installed package and the generated registry against the shadcn schemas. Skeleton.Root shares the loading translation and document language lookup with Spinner through an internal helper. It accepts aria-label or aria-labelledby. Three decorative Skeleton.Item placeholders appear as one named busy status in Chromium. The Themed components guide has a live loading layout, checked on the prerendered site.

The patterns fixture passed axe in light, dark and forced colours in development and production. Chromium verified the rectangular and circular outlines, reduced motion and server HTML without JavaScript. No manual screen reader pass.

Fixture screenshots in [light](../assets/task-663-1-light.png), [dark](../assets/task-663-1-dark.png), [forced colours](../assets/task-663-1-forced.png) and [at 390 px](../assets/task-663-1-mobile.png).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Skeleton is a themed copy-in component (lumiose ui add skeleton, and in registry.json): Skeleton.Root renders one labelled busy status in the page's language, sharing Spinner's translations, and Skeleton.Item renders aria-hidden placeholders, rectangular or shape="circle", visible in forced colours and still under reduced motion. themed-components.md has a loading-layout demo, and patterns.e2e.ts and patterns.test.tsx check the semantics. Not checked: manual screen readers, Firefox and WebKit.
<!-- SECTION:FINAL_SUMMARY:END -->
