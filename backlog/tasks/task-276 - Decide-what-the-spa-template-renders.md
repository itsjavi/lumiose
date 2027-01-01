---
id: TASK-276
title: Decide what the spa template renders
status: To Do
assignee: []
created_date: '2026-10-14T00:31:00Z'
updated_date: '2027-01-01T12:54:55Z'
field_updated_at:
  assignee: '2026-12-22T03:54:24.024Z'
  content: '2027-01-01T12:54:55.022Z'
labels: []
dependencies: []
ordinal: 278000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by the pre-0.4.0 docs audit (TASK-275). The spa template (packages/create/templates/spa) sets lumiose({ mode: 'spa' }) with ssr and prerender at their defaults (true, false), so its routes render on the server per request and the build has a dist/server, yet the template ships no server.ts or start script, and its descriptions (scaffold.ts, getting-started.md, create-lumiose README) say 'client-rendered' / 'rendered in the browser'. Needs the user's call: prerender the pages (static deploy, prerendered first paint, client routing; recommended), ssr = false (a shell only), or keep server rendering and add the Node server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The user's choice is recorded and the template, its tests and its three descriptions match it
- [ ] #2 The spa template's root layout prerenders its pages, so the build deploys to a static host with client routing after the first page
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:10Z

> What should the spa template render?
>
> - (a) Prerendered pages: a static deploy, a prerendered first paint, client routing.
> - (b) `ssr = false`: a shell only.
> - (c) Server rendering as now, plus the Node server.
>
> Recommendation: (a), as the TASK-275 audit suggested. The template is unchanged meanwhile.

Answered 2027-01-01T12:54:36Z

> (a) Prerendered pages: a static deploy, a prerendered first paint, client routing (user, 2027-01-01).
<!-- SECTION:QUESTIONS:END -->
