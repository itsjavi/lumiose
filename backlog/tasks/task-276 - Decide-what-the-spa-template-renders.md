---
id: TASK-276
title: Decide what the spa template renders
status: Done
assignee:
  - '@codex'
created_date: '2026-10-14T00:31:00Z'
updated_date: '2027-01-02T18:41:17Z'
field_updated_at:
  status: '2027-01-02T18:41:17.459Z'
  assignee: '2027-01-02T18:40:07.003Z'
  content: '2027-01-02T18:41:17.459Z'
labels: []
dependencies: []
modified_files:
  - packages/create/README.md
  - packages/create/templates/spa/src/routes/layout.stsx
  - packages/create/src/create.test.ts
  - packages/create/src/scaffold.ts
  - packages/lumiose/docs/getting-started.md
  - packages/lumiose/docs/llms-full.txt
ordinal: 278000
workflow_history:
  - at: '2027-01-02T18:40:07Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T18:41:17Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by the pre-0.4.0 docs audit (TASK-275). The spa template (packages/create/templates/spa) sets lumiose({ mode: 'spa' }) with ssr and prerender at their defaults (true, false), so its routes render on the server per request and the build has a dist/server, yet the template ships no server.ts or start script, and its descriptions (scaffold.ts, getting-started.md, create-lumiose README) say 'client-rendered' / 'rendered in the browser'. Needs the user's call: prerender the pages (static deploy, prerendered first paint, client routing; recommended), ssr = false (a shell only), or keep server rendering and add the Node server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The user's choice is recorded and the template, its tests and its three descriptions match it
- [x] #2 The spa template's root layout prerenders its pages, so the build deploys to a static host with client routing after the first page
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Prerender both pages from the root layout, update the template descriptions and check a static deployment with and without JavaScript.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Enabled root layout prerendering and aligned all three descriptions. Five SPA template tests passed. Served only dist/client in Chromium with JavaScript on and off, checked both headings, the counter and persistent navigation with no console errors. The build wrote both pages and a 404 with no server entry.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The SPA starter deploys as static files and keeps its layout during client navigation.
<!-- SECTION:FINAL_SUMMARY:END -->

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
