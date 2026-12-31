---
id: TASK-668
title: >-
  UI docs: generate sizes, the class table and browser versions, and fix the
  drift
status: Done
assignee: []
created_date: '2026-12-30T23:36:33Z'
updated_date: '2026-12-31T13:57:02Z'
field_updated_at:
  status: '2026-12-31T13:57:02.491Z'
  content: '2026-12-31T13:57:02.491Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: medium
type: docs
ordinal: 661000
workflow_history:
  - at: '2026-12-30T23:36:36Z'
    status: To Do
  - at: '2026-12-31T13:45:30Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:49:31Z'
    checked: {ac: [1, 2, 3, 4, 5]}
  - at: '2026-12-31T13:57:02Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Documented script sizes are 17-87% below the measured ones (Password Field 1.4 kB against 2.62 kB). select.md says Safari 26 where customizable select shipped in 27. theming.md's class table lacks `lu-splitter`, `lu-file-upload`, `lu-password-field` and `lu-input-group`, and the README index lacks InputGroup, PasswordField and Splitter. `PlacementProps`' JSDoc says `align` defaults to center. color-field.md presents `required` as native validation that can't detect a missing colour (doc-13 F13 to F15, doc-14 findings 16 and 17). No test checks these facts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Script sizes on the pages come from scripts/size.ts, and a test fails when they drift
- [x] #2 The theming class table is generated from default.css and lists every class
- [x] #3 Browser-support versions come from one data file
- [x] #4 The README's index lists every component page
- [x] #5 select.md says Safari 27, the `align` JSDoc says start, and color-field.md says what `required` can't check
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Share the size measurement with the docs generator, derive class coverage from the theme, centralize browser versions, and check the README index. Correct the three inaccurate claims and verify generated pages and CLI output.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
docs:gen now measures the quoted Brotli amounts through size.ts, checks class metadata against the generated theme, and renders versioned browser sections from scripts/browsers.ts. Tests cover all 60 selectors and all 57 component links. The browser test caught a second Chrome version in Select keyboard guidance. Kept center for Popover, Tooltip, Preview Card and horizontal Navigation Menu, and start for the other placements. Verified the size report, a stale Password Field quote in memory, theme:check, the CLI and the rendered Theming, Select and Password Field pages. An unknown page returned 404.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Component pages' script sizes come from scripts/size.ts with a drift check (e.g. Password Field 2.73 kB, Combobox 9.12 kB, Number Field 3.39 kB); theming.md's class table is generated from the theme sources and lists all 60 classes; browser-support versions live in one module (browsers.ts) used by every page, with Safari 27 for customizable select; README's index is tested against all 57 component pages; PlacementProps' JSDoc defaults are corrected (start, keeping center where the code uses it); color-field.md says what `required` can't check. Checked: 1,291 UI tests, CLI and site tests (212), typecheck, theme and docs checks.
<!-- SECTION:FINAL_SUMMARY:END -->
