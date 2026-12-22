---
id: TASK-620
title: Decide on a default X-Frame-Options header
status: To Do
assignee: []
created_date: '2026-12-22T03:57:17Z'
updated_date: '2026-12-22T03:57:19Z'
field_updated_at:
  content: '2026-12-22T03:57:19.738Z'
labels:
  - needs-decision
dependencies: []
ordinal: 612000
workflow_history:
  - at: '2026-12-22T03:57:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the pre-release security review of 2026-10-17 (L6, TASK-472). The opt-in strict CSP already sends `frame-ancestors 'self'`. A default `X-Frame-Options: SAMEORIGIN` would also protect apps without the strict CSP, but it breaks apps that are meant to be embedded until they opt out.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:19Z

> Should Lumiose send `X-Frame-Options: SAMEORIGIN` by default, with an option to turn it off? Recommendation: yes. Meanwhile only the strict CSP protects against framing.
<!-- SECTION:QUESTIONS:END -->
