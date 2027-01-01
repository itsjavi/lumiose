---
id: TASK-737
title: Use the installed component imports in Anatomy
status: Done
assignee: []
created_date: '2027-01-01T20:14:15Z'
updated_date: '2027-01-01T20:25:55Z'
field_updated_at:
  status: '2027-01-01T20:25:55.330Z'
  content: '2027-01-01T20:25:55.330Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-737-anatomy.png
ordinal: 736000
workflow_history:
  - at: '2027-01-01T20:14:18Z'
    status: In Progress
  - at: '2027-01-01T20:25:55Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The site borrows the primitive import from Headless. Copying Anatomy then skips the themed files and their variant props. The approved change uses the installed import wherever a themed file exists and keeps package imports in Headless and on headless-only pages.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Anatomy uses the themed file for components installed by ui add.
- [x] #2 Keep the original imports in Headless and on pages without a themed file.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Integrated as da9817da, one commit on main. The 53 themed pages use imports from their first checked example. The four headless-only pages retain package imports. Checked shared files and multi-component imports in the gallery tests. Verified the production component layout and imports across all 57 pages in Chromium, Firefox and WebKit after the navigation fix in TASK-738. Checked the Angle Slider and Form pages in development. pnpm check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Anatomy shows the installed component imports. Headless keeps the package imports.
<!-- SECTION:FINAL_SUMMARY:END -->
