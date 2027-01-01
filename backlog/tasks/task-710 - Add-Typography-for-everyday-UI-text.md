---
id: TASK-710
title: Add Typography for everyday UI text
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:02:03Z'
updated_date: '2027-01-01T18:15:39Z'
field_updated_at:
  status: '2027-01-01T18:15:39.238Z'
  assignee: '2027-01-01T17:40:06.774Z'
  content: '2027-01-01T18:15:39.238Z'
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
  - backlog/assets/m20-theme-typography.png
  - backlog/assets/m20-theme-installed-light.png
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
  - at: '2027-01-01T17:40:06Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:39Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
UI controls inherit some type properties and hard-code others. A developer choosing a font needs a predictable relationship between page text, control labels, titles and code. Follow the scope agreed in TASK-704 Q4. The site’s own typography is separate.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Show concrete authoring examples for the agreed text roles and obtain explicit approval for how developers apply them, including any public names, classes, imports or component props.
- [x] #2 Demonstrate the approved family, size, weight and line-height defaults on a form, a card and inline code. Heading semantics remain independent of appearance, and links stay identifiable without hue.
- [x] #3 Confirm app overrides and nested themes, text zoom, wrapping, keyboard focus, light and dark colours and readable fallback fonts. Check that opting out leaves headless markup unchanged.
- [x] #4 Publish the Typography guide and live examples with the package change. Check package and copy-in coverage where applicable, the gallery, generated docs and CLI docs tests.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Use the native markup and classes approved in TASK-710 Q1. Check packaged and copied typography, live examples, prose boundaries and documentation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
TASK-710 Q1 approves the classes, prose boundary and copy command. Typography browser checks cover themed and unstyled markup, semantic headings, links, code, nested overrides and text zoom. The installed mixed-font sample renders local Inter, Instrument Serif and JetBrains Mono.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the approved native text classes and the Typography guide to the bundle and copy command.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T17:35:43Z by @codex

> For native HTML and Markdown, I recommend theme classes on the existing elements, e.g. <h2 class="lu-h2">, <p class="lu-text">, <a class="lu-link"> and <code class="lu-code">, with lu-h1 through lu-h6 for heading styles. Use <article class="lu-prose"> for long-form content and class="lu-not-prose" on an embedded demo to opt out. Offer these with the bundled theme and via lumiose ui add typography for copies. Approve?

Answered 2027-01-01T17:39:16Z by @codex

> Approved lu-h1 through lu-h6, lu-text, lu-link and lu-code on native elements, lu-prose and lu-not-prose around HTML or rendered Markdown, the bundled theme and lumiose ui add typography for copies. This also covers TASK-711.
<!-- SECTION:QUESTIONS:END -->
