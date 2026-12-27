---
id: TASK-631
title: Add Breadcrumb and Pagination navigation primitives
status: Done
assignee: []
created_date: '2026-12-27T03:47:17Z'
updated_date: '2026-12-27T06:51:38Z'
field_updated_at:
  content: '2026-12-27T06:51:38.067Z'
  status: '2026-12-27T06:51:38.067Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/breadcrumb/breadcrumb.tsx
  - packages/ui/src/pagination/pagination.tsx
  - packages/ui/src/themes/default.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/breadcrumb.md
  - packages/ui/docs/pagination.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 623000
workflow_history:
  - at: '2026-12-27T03:47:19Z'
    status: To Do
  - at: '2026-12-27T06:51:38Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Breadcrumb trails and page navigation are among the most common everyday patterns in docs, dashboards, and server-rendered MPA apps. Both follow established WAI-ARIA landmark contracts that are easy to get subtly wrong (aria-current, separator hiding, RTL chevron mirroring, disabled link handling) and work with zero client JavaScript.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Breadcrumb (Root, List, Item, Link, Page, Separator, Ellipsis) renders a <nav aria-label="Breadcrumb"> with ordered list semantics, aria-current="page", aria-hidden separators using RTL-mirrored theme icons, and zero client JS
- [x] #2 Pagination (Root, List, Item, Link, Previous, Next, Ellipsis) renders a <nav aria-label="Pagination"> supporting server-first <a href> links as well as interactive islands, aria-current="page", accessible disabled states, and zero client JS
- [x] #3 Both components are exported from @lumiose/ui (and dedicated entrypoints), styled in default.css, registered in the /ui gallery, documented with live demos and llms.txt, and pass unit and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 5c7e06d5 (cherry-picked from 1ee031f3) + fix(docs) 0a2e67f1 (resolved theming.md conflict markers and regenerated llms.txt/llms-full.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (106/106 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/breadcrumb.e2e.ts e2e/pagination.e2e.ts (15/15 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Breadcrumb (Root, List, Item, Link, Page, Separator, Ellipsis) and Pagination (Root, List, Item, Link, Previous, Next, Ellipsis) zero-JS navigation primitives with WAI-ARIA landmarks, aria-current=page, RTL-mirrored chevron separators, accessible disabled states, exports, default.css theme rules, docs, /ui gallery demos, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
