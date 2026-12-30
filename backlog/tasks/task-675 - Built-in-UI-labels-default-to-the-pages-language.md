---
id: TASK-675
title: Built-in UI labels default to the page's language
status: To Do
assignee: []
created_date: '2026-12-30T23:36:50Z'
updated_date: '2026-12-30T23:38:51Z'
field_updated_at:
  content: '2026-12-30T23:38:51.858Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-104. Built-in labels are localised per instance: `lang` on Spinner, Clipboard, Editable, Steps, Marquee, PasswordField and DateField, and `aria-label` or children on older components. A Spanish app repeats `lang="es"` everywhere (doc-13 F21).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Components with built-in labels use the document's language when no `lang` is given, on the server and in islands
- [ ] #2 A `lang` prop on an instance still wins
- [ ] #3 The Toast, Combobox, NumberField, Breadcrumb and Pagination strings come from the shared label table
- [ ] #4 The README's localisation section describes the default
<!-- AC:END -->
