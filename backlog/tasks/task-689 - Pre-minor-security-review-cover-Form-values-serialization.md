---
id: TASK-689
title: 'Pre-minor security review: cover Form values serialization'
status: To Do
assignee: []
created_date: '2026-12-30T23:37:25Z'
updated_date: '2026-12-30T23:39:01Z'
field_updated_at:
  content: '2026-12-30T23:39:01.329Z'
labels:
  - ui
  - security
  - review
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-56
priority: low
type: task
ordinal: 682000
workflow_history:
  - at: '2026-12-30T23:37:27Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Form's `values` accepts a whole FormData, and a page that passes it back from a failed action serializes every submitted text field into the HTML (passwords, files and hidden inputs are skipped). The docs warn about it. decision-56's pre-minor review should check it (doc-13 section 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The next pre-minor security review covers Form `values` and its refill rules
- [ ] #2 Its findings are recorded as tasks
<!-- AC:END -->
