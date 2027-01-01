---
id: TASK-739
title: Give the Context Menu examples named trigger areas
status: Done
assignee: []
created_date: '2027-01-01T21:03:52Z'
updated_date: '2027-01-01T21:13:13Z'
field_updated_at:
  status: '2027-01-01T21:13:13.542Z'
  content: '2027-01-01T21:13:13.542Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-739-keyboard.png
  - backlog/assets/task-739-mobile-dark.png
ordinal: 738000
workflow_history:
  - at: '2027-01-01T21:03:54Z'
    status: In Progress
  - at: '2027-01-01T21:13:13Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Axe flagged the gallery and docs trigger as a labelled generic div. The docs also recommend labelling a plain div. Use a named group for the standalone focusable examples and keep the primitive role-neutral for other content.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Show a valid role and accessible name for both areas in the docs and the shared gallery demo. Align the fixtures and usage guidance.
- [x] #2 Check keyboard opening, focus return, right-click and the original axe review finding across the supported engines.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified both focusable named groups in the docs and the shared gallery demo. Chromium dev and production checked Shift+F10, focus return on Escape, right-click, toggling the grid and the native fallback with JavaScript off. All 12 targeted Firefox and WebKit checks passed, including light, dark and open axe scans. The prohibited attribute finding is gone.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Use named groups for the two focusable example areas and show that pattern in the headless fixtures and docs. Keep the trigger primitive role-neutral for other content. Added keyboard and pointer regression coverage.
<!-- SECTION:FINAL_SUMMARY:END -->
