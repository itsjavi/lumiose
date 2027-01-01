---
id: TASK-544
title: 'Proposal: a tooltip on a link (Tooltip.Trigger render or as)'
status: Done
assignee: []
created_date: '2026-10-23T20:56:00Z'
updated_date: '2027-01-01T13:20:07Z'
field_updated_at:
  assignee: '2026-12-22T03:55:44.589Z'
  content: '2027-01-01T13:20:07.577Z'
  status: '2027-01-01T13:20:07.577Z'
labels:
  - ui
  - proposal
dependencies: []
priority: low
ordinal: 537000
workflow_history:
  - at: '2027-01-01T13:20:07Z'
    from: To Do
    status: Done
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From a port's @lumiose/ui pass (2026-10-23). Tooltip.Trigger always renders a <button>, so a link cannot have a tooltip; Base UI has `render`. Public API shape: needs the user's approval before it is decided (AGENTS.md).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The user chose an API (or declined), recorded in a decision
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Another case (2026-10-24, the same port): a Toggle or a Menu.Trigger cannot carry a Tooltip either, since Tooltip.Trigger is its own button.

2027-01-01: decision-109 gives title parts a render prop (a function or a tag name). A Tooltip.Trigger render would reuse that shape; extending it to triggers still needs the user's yes.

2027-01-01: approved by the user as part of decision-112: Tooltip.Trigger takes render="a" or a function returning a router link. Built in TASK-703.3.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Decided in decision-112: Tooltip.Trigger takes render (a tag such as "a" or a function returning a router link), so a link can carry a tooltip. The build is TASK-703.3.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:15Z

> Do you approve this proposal? Nothing is built until you do.
<!-- SECTION:QUESTIONS:END -->
