---
id: TASK-671
title: 'UI component pages: examples first, API last'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:41Z'
updated_date: '2026-12-31T13:00:43Z'
field_updated_at:
  content: '2026-12-31T13:00:43.707Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-97
  - decision-64
priority: medium
type: docs
ordinal: 664000
workflow_history:
  - at: '2026-12-30T23:36:43Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-97 amends decision-64's section order. Today the first runnable example sits around line 75, the other examples need long scrolling, the median page is about 1,100 words, and the summaries that also feed llms.txt run about 61 words (doc-13, doc-14 finding 18).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every component page has a summary of at most three sentences, then its examples, then Anatomy, the other sections, and the full API and props at the end
- [ ] #2 Script sizes and browser notes are callouts
- [ ] #3 Element internals link to the How it works page
- [ ] #4 The docs test checks the new order, and llms.txt summaries are one sentence
- [ ] #5 apps/web/CONTRIBUTING.md describes the component-page order
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Also finishes TASK-673 AC #1: component pages and examples show the one `@lumiose/ui/styles.css` setup, with per-component CSS entries as a documented option (decision-96).
<!-- SECTION:NOTES:END -->
