---
id: TASK-710
title: Add Typography for everyday UI text
status: To Do
assignee: []
created_date: '2027-01-01T13:02:03Z'
updated_date: '2027-01-01T13:05:09Z'
field_updated_at:
  content: '2027-01-01T13:05:09.624Z'
labels:
  - ui
  - typography
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/card.css
  - packages/ui/themed/kbd.css
  - packages/ui/docs/themed-components.md
  - apps/web/src/content/ui-gallery.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-106
  - decision-110
type: feature
ordinal: 704000
workflow_history:
  - at: '2027-01-01T13:02:06Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
UI controls inherit some type properties and hard-code others. A developer choosing a font needs a predictable relationship between page text, control labels, titles and code. Follow the scope agreed in TASK-704 Q4. The site’s own typography is separate.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Show concrete authoring examples for the agreed text roles and obtain explicit approval for how developers apply them, including any public names, classes, imports or component props.
- [ ] #2 Demonstrate the approved family, size, weight and line-height defaults on a form, a card and inline code. Heading semantics remain independent of appearance, and links stay identifiable without hue.
- [ ] #3 Confirm app overrides and nested themes, text zoom, wrapping, keyboard focus, light and dark colours and readable fallback fonts. Check that opting out leaves headless markup unchanged.
- [ ] #4 Publish the Typography guide and live examples with the package change. Check package and copy-in coverage where applicable, the gallery, generated docs and CLI docs tests.
<!-- AC:END -->
