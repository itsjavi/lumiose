---
id: TASK-620
title: Decide on a default X-Frame-Options header
status: To Do
assignee: []
created_date: '2026-12-22T03:57:17Z'
updated_date: '2027-01-01T12:54:54Z'
field_updated_at:
  content: '2027-01-01T12:54:54.158Z'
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

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every response carries X-Frame-Options: SAMEORIGIN by default (dev, preview, adapter-node and dist/client/_headers), like the existing nosniff and Referrer-Policy defaults
- [ ] #2 headers: { "x-frame-options": "" } removes it and another value replaces it, with tests
- [ ] #3 The headers reference and the security docs describe the default and how embedded apps opt out; the commit notes the behaviour change for the changelog
- [ ] #4 lumiose.dev, its playground and showcase, and the examples still work (nothing in them is framed from another origin, or they opt out)
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:19Z

> Should Lumiose send `X-Frame-Options: SAMEORIGIN` by default, with an option to turn it off? Recommendation: yes. Meanwhile only the strict CSP protects against framing.

Answered 2027-01-01T12:54:35Z

> Yes: send X-Frame-Options: SAMEORIGIN by default, removable with headers: { "x-frame-options": "" } (user, 2027-01-01).
<!-- SECTION:QUESTIONS:END -->
