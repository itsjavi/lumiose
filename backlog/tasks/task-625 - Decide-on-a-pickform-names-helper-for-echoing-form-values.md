---
id: TASK-625
title: Decide on a pick(form, names) helper for echoing form values
status: Done
assignee: []
created_date: '2026-12-26T00:54:32Z'
updated_date: '2027-01-01T12:54:35Z'
field_updated_at:
  content: '2027-01-01T12:54:35.167Z'
  status: '2027-01-01T12:54:35.167Z'
labels: []
dependencies: []
priority: low
ordinal: 617000
workflow_history:
  - at: '2026-12-26T00:54:35Z'
    status: To Do
  - at: '2027-01-01T12:54:35Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Restored from archived doc-10 (P13 / M3, TASK-472). Docs currently teach an explicit record with no helper API. Decide whether to keep that or add a pick(form, names) helper.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-26T00:55:15Z

> Keep the explicit record idiom in docs for echoing form values, or add a pick(form, names) helper?

Answered 2027-01-01T12:54:34Z

> Keep the explicit record idiom; no pick() helper (user, 2027-01-01).
<!-- SECTION:QUESTIONS:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2027-01-01: the user chose no helper. Docs keep the explicit record (fail(400, { errors, values: { username } })), which makes the author pick which submitted fields go back into the HTML.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Decided: no pick(form, names) helper. The docs keep the explicit record for echoing submitted values, so each action names the fields it sends back into the HTML; @lumiose/ui's Form still accepts a record, FormData or URLSearchParams as values.
<!-- SECTION:FINAL_SUMMARY:END -->
