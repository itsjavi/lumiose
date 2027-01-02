---
id: TASK-620
title: Decide on a default X-Frame-Options header
status: Done
assignee:
  - '@codex'
created_date: '2026-12-22T03:57:17Z'
updated_date: '2027-01-02T19:17:09Z'
field_updated_at:
  status: '2027-01-02T18:42:26.846Z'
  assignee: '2027-01-02T18:37:16.590Z'
  content: '2027-01-02T19:17:09.808Z'
labels:
  - needs-decision
dependencies: []
modified_files:
  - packages/lumiose/src/app/headers.ts
  - packages/lumiose/src/app/headers.test.ts
  - packages/adapter-node/src/request-target.test.ts
  - packages/lumiose/docs/concepts/security.md
  - packages/lumiose/docs/deploy/vps.md
  - packages/lumiose/docs/reference/security.md
  - packages/lumiose/docs/reference/server-entry.md
  - packages/lumiose/docs/reference/vite.md
  - packages/lumiose/docs/llms-full.txt
  - packages/adapter-vercel/src/index.test.ts
ordinal: 612000
workflow_history:
  - at: '2026-12-22T03:57:19Z'
    status: To Do
  - at: '2027-01-02T18:37:16Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T18:40:01Z'
    checked: {ac: [1, 2, 3]}
  - at: '2027-01-02T18:42:26Z'
    from: In Progress
    status: Done
    checked: {ac: [4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From the pre-release security review of 2026-10-17 (L6, TASK-472). The opt-in strict CSP already sends `frame-ancestors 'self'`. A default `X-Frame-Options: SAMEORIGIN` would also protect apps without the strict CSP, but it breaks apps that are meant to be embedded until they opt out.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every response carries X-Frame-Options: SAMEORIGIN by default (dev, preview, adapter-node and dist/client/_headers), like the existing nosniff and Referrer-Policy defaults
- [x] #2 headers: { "x-frame-options": "" } removes it and another value replaces it, with tests
- [x] #3 The headers reference and the security docs describe the default and how embedded apps opt out; the commit notes the behaviour change for the changelog
- [x] #4 lumiose.dev, its playground and showcase, and the examples still work (nothing in them is framed from another origin, or they opt out)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Extend the shared defaults, cover overrides and static rules, update docs and check real servers and embedded pages.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added SAMEORIGIN to the common defaults and documented cross-origin embeds and CSP. All 19 focused tests passed. Checked pages, static assets and 404s under dev, preview and adapter-node, plus the built _headers file. The playground uses srcdoc and the showcase and examples have no cross-origin frames. Browser checks pending the Wasm toolchain.

Chromium passed all nine active playground and showcase checks. The optional screenshot case was skipped.

Updated both Vercel configuration assertions for SAMEORIGIN after the full check found an outdated expectation. Both targeted tests passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
SAMEORIGIN now applies by default. Tested overrides, removal, the static rules, three servers and playground and showcase navigation.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:19Z

> Should Lumiose send `X-Frame-Options: SAMEORIGIN` by default, with an option to turn it off? Recommendation: yes. Meanwhile only the strict CSP protects against framing.

Answered 2027-01-01T12:54:35Z

> Yes: send X-Frame-Options: SAMEORIGIN by default, removable with headers: { "x-frame-options": "" } (user, 2027-01-01).
<!-- SECTION:QUESTIONS:END -->
