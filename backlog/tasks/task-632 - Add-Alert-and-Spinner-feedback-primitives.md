---
id: TASK-632
title: Add Alert and Spinner feedback primitives
status: To Do
assignee: []
created_date: '2026-12-27T03:47:19Z'
updated_date: '2026-12-27T04:18:40Z'
field_updated_at:
  content: '2026-12-27T04:18:40.888Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: medium
type: feature
ordinal: 624000
workflow_history:
  - at: '2026-12-27T03:47:22Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Apps need persistent inline status banners (distinct from ephemeral Toasts) and accessible inline loading indicators (distinct from determinate Progress bars). Both carry small but important ARIA, localization, reduced-motion, and high-contrast contracts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Alert (Root, Title, Description) renders semantic live-region/callout roles (configurable polite status vs assertive alert) with monochrome-accessible variants differentiated by shape/border/mark in default.css
- [ ] #2 Spinner renders an accessible loading indicator (role="status", localized default label overridable by prop, prefers-reduced-motion fallback, forced-colors visibility) usable standalone or inside buttons and fields
- [ ] #3 Both components are exported from @lumiose/ui (and dedicated entrypoints), registered in the /ui gallery, documented with live demos and llms.txt, and pass unit and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
