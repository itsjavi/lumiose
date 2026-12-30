---
id: TASK-657
title: >-
  Reveal an invalid control inside a hidden Tabs, Accordion, Collapsible or
  Steps panel
status: To Do
assignee: []
created_date: '2026-12-30T23:36:04Z'
updated_date: '2026-12-30T23:38:40Z'
field_updated_at:
  content: '2026-12-30T23:38:40.564Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 649000
workflow_history:
  - at: '2026-12-30T23:36:07Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A required field in an inactive tab blocks submission: the browser rejects the form, Field's script tries to focus the hidden control, and the error shows in a hidden panel, so Save looks broken (doc-14 finding 2, reproduced). Without the tab script there is no way to reveal it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Submitting a form with an invalid control in a hidden panel selects or opens that panel and focuses the control
- [ ] #2 This works for Tabs, Accordion, Collapsible and Steps
- [ ] #3 The error text is visible and linked after the reveal
- [ ] #4 The pages describe the behaviour and its no-JS limit
<!-- AC:END -->
