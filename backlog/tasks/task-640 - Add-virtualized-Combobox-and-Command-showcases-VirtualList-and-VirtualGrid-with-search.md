---
id: TASK-640
title: >-
  Add virtualized Combobox and Command showcases (VirtualList and VirtualGrid
  with search)
status: To Do
assignee: []
created_date: '2026-12-27T03:48:46Z'
updated_date: '2026-12-27T04:18:41Z'
field_updated_at:
  content: '2026-12-27T04:18:41.929Z'
labels: []
milestone: m-17
dependencies:
  - TASK-639
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-84
  - decision-90
  - decision-91
priority: medium
type: docs
ordinal: 632000
workflow_history:
  - at: '2026-12-27T03:48:48Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Showcasing Combobox and Command operating smoothly over thousands of items with both VirtualList and VirtualGrid demonstrates @lumiose/ui performance and accessibility in real-world scenarios and acts as a regression harness for catching bottlenecks in the underlying primitives.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Interactive live examples showcase: (1) a 10,000-item searchable Combobox backed by VirtualList, (2) a searchable Command palette (inline and dialog) backed by VirtualList, and (3) a searchable Combobox or Command picker backed by VirtualGrid (e.g. icons, symbols, or swatches)
- [ ] #2 Examples are integrated into @lumiose/ui docs and the /ui site (with llms.txt and live demos regenerated via docs:gen and ui:demos) without layout jump or horizontal overflow at 320px
- [ ] #3 Playwright e2e tests verify keyboard navigation, live search filtering, selection, light/dark/forced-colors contrast, RTL, and WCAG 2.2 AA axe compliance across all virtualized showcases
<!-- AC:END -->
