---
id: TASK-675
title: Built-in UI labels default to the page's language
status: Done
assignee: []
created_date: '2026-12-30T23:36:50Z'
updated_date: '2026-12-31T13:24:00Z'
field_updated_at:
  status: '2026-12-31T13:24:00.904Z'
  content: '2026-12-31T13:24:00.904Z'
labels:
  - ui
  - i18n
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-104
priority: medium
type: enhancement
ordinal: 668000
workflow_history:
  - at: '2026-12-30T23:36:53Z'
    status: To Do
  - at: '2026-12-31T13:07:43Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:18:50Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T13:24:00Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-104. Built-in labels are localised per instance: `lang` on Spinner, Clipboard, Editable, Steps, Marquee, PasswordField and DateField, and `aria-label` or children on older components. A Spanish app repeats `lang="es"` everywhere (doc-13 F21).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Components with built-in labels use the document's language when no `lang` is given, on the server and in islands
- [x] #2 A `lang` prop on an instance still wins
- [x] #3 The Toast, Combobox, NumberField, Breadcrumb and Pagination strings come from the shared label table
- [x] #4 The README's localisation section describes the default
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Trace document language during rendering and hydration. Share one language resolver across UI labels and translate older defaults. Check explicit labels, language overrides and fallback with server and island fixtures. Update component docs and generated references, then record verification.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The server renderer provides the route locale through internal owner context, including isolated island renders. Without i18n, it reads the opening html tag of a custom document before filling its body slot under the original frame and owner. No new public API. The browser uses document.documentElement.lang. Explicit labels and instance languages take precedence. Shared translations cover all ten existing languages, including Toast, Combobox, NumberField, Breadcrumb, Pagination, FileUpload, ScrollArea and Splitter. Updated the README, component references, llms-full.txt and catalog.json.

Verification: 1,258 UI tests passed, including localisation.test.ts. 61 framework tests passed for document rendering, streaming and locale routing. Chromium dev and production on the localisation, pagination, spinner and password-field specs had 60 passes and two expected dev-only skips. All eight localisation cases passed with JavaScript off and after hydration, including Spanish, unsupported tags, explicit overrides and no console errors or hydration warnings. Both package type checks, UI docs generation and freshness, lint and changed-file formatting passed.

Separate baseline checks: 12 of 13 CLI docs tests passed. The example type check and the UI fixture type check both report TS18047 and TS2339 on the Dialog close event in existing examples. The example formatting check identified two unrelated routes (command and toolbar/inputs). Left those files unchanged. No full repository check, other browsers or screen reader run. The custom-document language is available to the page tree through props.body. Components directly in a custom document outside its body slot would need an explicit lang unless route i18n already provides it.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Components with built-in labels resolve their language as: the instance `lang` prop, then the document language, then English. On the server the route locale or a custom document's `<html lang>` reaches components through internal context (packages/lumiose/src/server, no new public API); in islands, `document.documentElement.lang`; both sides resolve the same, so hydration matches. Explicit labels (aria-label, removeLabel, children) still win. Toast, Combobox, NumberField, Breadcrumb, Pagination, FileUpload, ScrollArea and Splitter strings moved into the shared label table, in all ten supported languages. README's localisation section and the component pages describe the default. Limit: components rendered directly in a custom document outside `props.body` need an explicit `lang` unless route i18n supplies it. Checked after rebase: 1,259 UI tests, framework server and CLI docs tests (248), type checks of lumiose, @lumiose/ui, the fixture and the site; before rebase, Chromium dev and build e2e incl. eight localisation cases (60 passed). Screenshot: backlog/assets/task-675-pagination-es-390.png.
<!-- SECTION:FINAL_SUMMARY:END -->
