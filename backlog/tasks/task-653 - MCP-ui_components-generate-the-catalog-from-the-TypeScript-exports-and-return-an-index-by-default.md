---
id: TASK-653
title: >-
  MCP ui_components: generate the catalog from the TypeScript exports and return
  an index by default
status: To Do
assignee: []
created_date: '2026-12-30T23:35:55Z'
updated_date: '2026-12-30T23:38:38Z'
field_updated_at:
  content: '2026-12-30T23:38:38.003Z'
labels:
  - ui
  - agents
  - mcp
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-101
priority: high
type: enhancement
ordinal: 645000
workflow_history:
  - at: '2026-12-30T23:35:57Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The catalog is parsed from the Markdown (packages/cli/src/docs/ui.ts:135-186) and comes out wrong: `Button.Button`, `Tabs.List.value` with type `both`, Combobox placement props filed under Item, Command item props under Popup, NumberField without seven Root props (doc-13 F1 and F2, doc-14 finding 8). Lookups by export name (`RadioGroup`, `OTPField`) fail, and the response without a name is about 258 KB. The docs test checks only that entries exist.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Parts, props, types, requiredness and event signatures come from the TypeScript exports
- [ ] #2 Without a name the tool returns each component's export name, one-line summary and docs topic
- [ ] #3 A name matches the export name, an alias or the page slug
- [ ] #4 A CI test fails when a catalog part or prop disagrees with the types
- [ ] #5 The MCP server's instructions and the lumiose-ui skill describe the two calls
<!-- AC:END -->
