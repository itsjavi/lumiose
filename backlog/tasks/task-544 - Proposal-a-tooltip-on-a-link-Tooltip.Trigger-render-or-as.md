---
id: TASK-544
title: 'Proposal: a tooltip on a link (Tooltip.Trigger render or as)'
status: To Do
assignee: []
created_date: '2026-10-23T20:56:00Z'
updated_date: '2026-12-22T03:57:15Z'
field_updated_at:
  assignee: '2026-12-22T03:55:44.589Z'
  content: '2026-12-22T03:57:15.482Z'
labels:
  - ui
  - proposal
dependencies: []
priority: low
ordinal: 537000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From a port's @lumiose/ui pass (2026-10-23). Tooltip.Trigger always renders a <button>, so a link cannot have a tooltip; Base UI has `render`. Public API shape: needs the user's approval before it is decided (AGENTS.md).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The user chose an API (or declined), recorded in a decision
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Another case (2026-10-24, the same port): a Toggle or a Menu.Trigger cannot carry a Tooltip either, since Tooltip.Trigger is its own button.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:15Z

> Do you approve this proposal? Nothing is built until you do.
<!-- SECTION:QUESTIONS:END -->
