---
id: TASK-701
title: Handle equivalent request paths consistently before middleware
status: To Do
assignee: []
created_date: '2027-01-01T00:21:16Z'
labels:
  - server
  - routing
dependencies: []
references:
  - https://github.com/itsjavi/lumiose/issues/8
  - packages/lumiose/src/app/routes/match.ts
  - packages/lumiose/src/app/server/handler.ts
decisions:
  - decision-48
priority: medium
type: enhancement
ordinal: 695000
workflow_history:
  - at: '2027-01-01T00:21:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The matcher ignores empty segments and decodes each segment. Global middleware sees the URL pathname, so it can treat two spellings of a matched route differently. The documentation in #22 already directs access checks to folder middleware or `ctx.route`. Reduce avoidable aliases before 1.0 without adding another context property. Backwards compatibility is not a constraint. The proposed response policy below needs confirmation before implementation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Confirm the response policy for pages, actions and endpoints. The proposal is one same-origin 308 for GET and HEAD and a 400 for other methods on noncanonical matched paths, before application middleware or handlers run. Never replay a submission.
- [ ] #2 Cover repeated slashes and percent-encoded unreserved characters such as `/%61dmin`. Preserve the query, base, locale, matched route, decoded parameters and encoded delimiters such as `%2F`. Do not redirect to a different match or origin.
- [ ] #3 Regression tests cover canonical paths, unmatched paths, generated links, malformed escapes and each trailingSlash setting. Existing Origin checks remain effective and redirects neither loop nor chain.
- [ ] #4 Update middleware and routing documentation with the confirmed behaviour and keep the guidance on folder middleware and `ctx.route` for access rules.
<!-- AC:END -->
