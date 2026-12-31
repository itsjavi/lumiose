---
id: TASK-670
title: 'Default theme: paint the page background and text colour'
status: Done
assignee: []
created_date: '2026-12-30T23:36:38Z'
updated_date: '2026-12-31T12:58:55Z'
field_updated_at:
  status: '2026-12-31T12:58:55.695Z'
  content: '2026-12-31T12:58:55.695Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-102
priority: medium
type: enhancement
ordinal: 663000
workflow_history:
  - at: '2026-12-30T23:36:40Z'
    status: To Do
  - at: '2026-12-31T00:54:54Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T01:03:41Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T12:58:55Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-102. The theme sets `color-scheme` but not the page colours, so dark mode shows the browser canvas behind the theme's surfaces and axe measures muted text against the wrong background (doc-13 F10).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 default.css sets `background` and `color` on `:root` in `lu.theme`
- [x] #2 App CSS outside layers still overrides them
- [x] #3 A fresh `create-lumiose --ui` app in dark mode shows `--lu-background` behind every component
- [x] #4 theming.md describes it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. default.css lu.theme: paint the page (background/color from --lu-background/--lu-foreground) on :where(html), keeping the first :root block (parsed for swatches) untouched; app CSS outside layers wins.
2. Check UiPreview on the website and the ui-e2e fixture; drop the fixture's body paint only if identical.
3. Scaffold create-lumiose --ui under .local/, screenshot light and dark.
4. theming.md: the theme paints the page, and how to opt out; regenerate docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented in c3b659b3.

- default.css, lu.theme layer: a second `:root { background: var(--lu-background); color: var(--lu-foreground); }` block right after the palette. The first `:root` block, which apps/web/src/content/ui-theme.ts parses for the swatches, is unchanged (content tests: 42 passed). It sits on `:root` rather than `body`, per the decision: the browser takes the canvas from the root once it has a background. The theme's header comment now says it also paints the page.
- AC2: a page with unlayered `:root { background: rgb(1,2,3); color: rgb(4,5,6) }` computes those values in light and dark. Checked in the scaffold and covered by the new examples/ui-e2e/e2e/theme-page.e2e.ts (4 passed, dev and build).
- Website: site-kit paints `body` (#fff/#000, text #000/#fff), which equals the theme, and `data-theme` sits on `<html>`. On /ui/editable and / in light and dark, html and body compute the same colours, so nothing changes visually and the previews look as before.
- ui-e2e fixture: its body background and colour were the same as the theme's, so I removed them (margin and font stay). e2e for editable, field and toolbar: 209 passed, 5 skipped.
- AC3: scaffolded with the create package's scaffold() (template static, ui: true) under .local/ui-app, with the workspace packages linked, plus a /components page (Field with a Description, Editable, Tabs, card, Switch, buttons). The html background computes to --lu-background (#fff light, #000 dark) and body is transparent. axe in dark no longer reports Field.Description (the F10 symptom). Screenshots: backlog/assets/task-670-scaffold-light.png, task-670-scaffold-dark.png, and task-670-scaffold-dark-before.png (the same page with the browser canvas forced back, #121212, for comparison).
- AC4: theming.md (The default theme) says the theme paints the page and how to opt out (set background and color on :root outside layers, and paint :root rather than only body). installation.md has one sentence saying the app needs no page colours. llms-full.txt regenerated; docs:check passes.
- Seen in the scaffold, outside this task: the static template's layout styles its footer `color: #666`, which is 3.65:1 on the dark page. It also failed against the old #121212 canvas. `lumiose check` in the linked scaffold warned LUM6001 (tsconfig include does not cover .lumiose/shadow); not investigated, and it may come from the linked setup.
- Not verified: Firefox and WebKit; the published-package path (pnpm pack:check --smoke).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The default theme sets `background` and `color` on `:root` in its lu.theme layer, so unlayered app CSS still wins; the first `:root` block the website reads for swatches is untouched. The ui-e2e fixture's identical body paint was removed; theming.md explains the paint and how to opt out, installation.md says apps need no page colours of their own. Checked: theme-page e2e (both schemes, override by unlayered CSS), a scaffold generated with the workspace packages in dark mode shows the theme background behind every component and axe no longer flags Field.Description; screenshots backlog/assets/task-670-scaffold-*.png. Follow-up noted: the static template's #666 footer text is 3.65:1 on the dark page.
<!-- SECTION:FINAL_SUMMARY:END -->
