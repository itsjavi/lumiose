---
id: TASK-631
title: Add Breadcrumb and Pagination navigation primitives
status: To Do
assignee: []
created_date: '2026-12-27T03:47:17Z'
updated_date: '2026-12-27T04:18:40Z'
field_updated_at:
  content: '2026-12-27T04:18:40.760Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 623000
workflow_history:
  - at: '2026-12-27T03:47:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Breadcrumb trails and page navigation are among the most common everyday patterns in docs, dashboards, and server-rendered MPA apps. Both follow established WAI-ARIA landmark contracts that are easy to get subtly wrong (aria-current, separator hiding, RTL chevron mirroring, disabled link handling) and work with zero client JavaScript.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Breadcrumb (Root, List, Item, Link, Page, Separator, Ellipsis) renders a <nav aria-label="Breadcrumb"> with ordered list semantics, aria-current="page", aria-hidden separators using RTL-mirrored theme icons, and zero client JS
- [ ] #2 Pagination (Root, List, Item, Link, Previous, Next, Ellipsis) renders a <nav aria-label="Pagination"> supporting server-first <a href> links as well as interactive islands, aria-current="page", accessible disabled states, and zero client JS
- [ ] #3 Both components are exported from @lumiose/ui (and dedicated entrypoints), styled in default.css, registered in the /ui gallery, documented with live demos and llms.txt, and pass unit and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
