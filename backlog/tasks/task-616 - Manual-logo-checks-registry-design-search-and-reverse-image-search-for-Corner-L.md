---
id: TASK-616
title: >-
  Manual logo checks: registry design search and reverse image search for Corner
  L
status: To Do
assignee: []
created_date: '2026-11-17T12:52:00Z'
updated_date: '2026-12-22T03:57:09Z'
field_updated_at:
  assignee: '2026-12-22T03:57:02.318Z'
  content: '2026-12-22T03:57:09.366Z'
labels:
  - needs-decision
milestone: m-16
dependencies:
  - TASK-603
references:
  - backlog/assets/redesign/logos.html
ordinal: 608000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-603 could only search the open web. Before the Corner L mark is final, a person runs the checks that need a browser session and image uploads, and the user decides whether to keep, adjust or replace the mark.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 USPTO design search (codes 26.01.02, 26.01.08 and 24.17) and text search for Lumiose, Lumios and Lumio in classes 9, 35 and 42
- [ ] #2 EUIPO eSearch plus and WIPO Global Brand Database: text search and image search with the black and the white export of the mark
- [ ] #3 Google Lens and TinEye with the mark rendered large on white
- [ ] #4 Logo galleries (Brandfetch, SVGL, Simple Icons) searched for an L with a quarter circle
- [ ] #5 The user decides: keep, adjust or replace the mark; decision-90 is updated if it changes
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Also for the user (from TASK-613): the default UI theme has no red. --lu-destructive defaults to the text colour, so a destructive button looks like a primary one. Confirm, or ask for a distinct destructive look.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:09Z

> Keep, adjust or replace the Corner L mark once the manual checks are done? Recommendation: keep it if the checks find nothing similar.
>
> Separately, should the default UI theme give destructive and invalid states a red (TASK-613)? Recommendation: no, keep plain black and white with the override documented, as it is now.
<!-- SECTION:QUESTIONS:END -->
