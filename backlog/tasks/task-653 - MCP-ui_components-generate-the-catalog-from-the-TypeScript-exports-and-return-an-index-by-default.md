---
id: TASK-653
title: >-
  MCP ui_components: generate the catalog from the TypeScript exports and return
  an index by default
status: Done
assignee: []
created_date: '2026-12-30T23:35:55Z'
updated_date: '2026-12-31T00:30:33Z'
field_updated_at:
  status: '2026-12-31T00:30:33.605Z'
  content: '2026-12-31T00:30:33.605Z'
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
  - at: '2026-12-31T00:18:17Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:28:04Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:30:33Z'
    from: In Progress
    status: Done
    checked: {ac: [5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The catalog is parsed from the Markdown (packages/cli/src/docs/ui.ts:135-186) and comes out wrong: `Button.Button`, `Tabs.List.value` with type `both`, Combobox placement props filed under Item, Command item props under Popup, NumberField without seven Root props (doc-13 F1 and F2, doc-14 finding 8). Lookups by export name (`RadioGroup`, `OTPField`) fail, and the response without a name is about 258 KB. The docs test checks only that entries exist.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Parts, props, types, requiredness and event signatures come from the TypeScript exports
- [x] #2 Without a name the tool returns each component's export name, one-line summary and docs topic
- [x] #3 A name matches the export name, an alias or the page slug
- [x] #4 A CI test fails when a catalog part or prop disagrees with the types
- [x] #5 The MCP server's instructions and the lumiose-ui skill describe the two calls
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Generate and check a versioned catalog from UI exports and page metadata. Read it in the CLI with a Markdown fallback for older installs. Implement the index and named MCP calls, document them and verify type and page contracts plus real CLI responses.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented in 21fbb02e and d24c31fe. The workspace TypeScript 7.1.2 typescript/sync API exposes the checker, so generation needs no new dependency. It reads src/index.ts under the UI tsconfig and resolves callable exports, namespace parts, own declarations, signatures, JSDoc and the element type of ref. API tables are checked against the part types, including inherited attributes and bind: pairs. Corrected Radio Group headings, Toolbar row ownership and native event context in Avatar and Drawer. The CLI loads the installed catalog lazily with a Markdown fallback. AC5 is pending integration of the lumiose-ui skill from TASK-654. The MCP instructions and description already describe both calls.

Verified 57 entries, 290 parts and 642 own props. The packed UI archive includes docs/catalog.json (319737 bytes). The real CLI in the UI example returned a 14846-byte index, resolved Radio, Radio Group, radio-group, OTPField and AngleSlider, showed required Tabs.Tab.value: string and suggested Dialog for Dailog. A stale catalog failed docs:check as expected. UI and Lumiose docs generation and checks, package type checks, CLI build, formatting and lint passed (unrelated lint warnings). 11 focused contract tests, 1128 UI tests and 135 CLI tests passed, including four CLI tests run with local port access after sandbox failures. Two focused Tabs Playwright checks passed in dev and production. Regenerate the catalog after integrating parallel UI source and page edits.

Integrated on main (09032d2a, bae31a68, a08b1a7f), rebased over 8c0276f4; after the rebase docs:check passed for @lumiose/ui and lumiose, and the 36 catalog and MCP tests passed. Stays In Progress until TASK-654 adds the two-call description to the lumiose-ui skill (AC #5).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: `packages/ui/scripts/gen-catalog.ts` builds `packages/ui/docs/catalog.json` from the TypeScript exports with TypeScript 7.1's `typescript/sync` checker (no new dependency): 57 components, 290 parts, 642 props. `docs:gen` writes it and `docs:check` fails when it is stale. A contract test fails when a page's API tables disagree with the types; it found and fixed drift in Radio Group, Toolbar, Avatar and Drawer. The CLI reads the installed catalog and falls back to the Markdown parser for older @lumiose/ui versions. `ui_components` without a name returns a 14.8 KB index; with an export name, alias or slug it returns the full entry, and a typo gets suggestions. The server instructions (this task) and the lumiose-ui skill (TASK-654) describe the two calls. Checked: 135 CLI tests, 1,128 UI tests, the docs checks of both packages, real MCP calls, and the packed tarball includes the catalog.
<!-- SECTION:FINAL_SUMMARY:END -->
