---
id: decision-101
title: The MCP ui_components tool returns an index unless asked for a component
date: '2026-12-30T23:31:33Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Called without a name, `ui_components` returns about 258 KB (about 65k tokens) for 57 pages. Lookups by export name (`RadioGroup`, `OTPField`) fail. Its parts and props are parsed from the Markdown and come out wrong: `Button.Button`, `Tabs.List.value` with type `both`, Combobox placement props on Item (doc-13, doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30, on the response. Amends decision-64's description of the tool.

- Without a name, the tool returns each component's export name, one-line summary and docs topic.
- With a name (export name, alias or page slug), it returns the full entry.
- Technical, from the review: the entries' parts, props, types and event signatures are generated from the TypeScript exports, and CI fails when the catalog and the types disagree.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The MCP server's instructions and the `lumiose-ui` skill describe the two calls.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep the full response and fix only the data and the lookup. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

