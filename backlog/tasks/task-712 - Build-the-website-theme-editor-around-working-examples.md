---
id: TASK-712
title: Build the website theme editor around working examples
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:02:09Z'
updated_date: '2027-01-01T18:16:18Z'
field_updated_at:
  status: '2027-01-01T18:16:18.319Z'
  assignee: '2027-01-01T13:21:24.937Z'
  content: '2027-01-01T18:16:18.319Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-704
  - TASK-724
references:
  - apps/web/src/routes/ui/[[...path]]/page.stsx
  - apps/web/src/components/UiPreview.stsx
  - apps/web/src/components/ThemePalette.stsx
  - https://ui.shadcn.com/create
  - https://www.radix-ui.com/themes/docs/theme/overview
  - apps/web/src/components/theme-editor-prototype/Editor.tsx
  - backlog/assets/m20-editor-sidebar.png
  - backlog/assets/m20-editor-compare.png
  - backlog/assets/m20-editor-inspector.png
  - backlog/assets/m20-editor-type.png
  - backlog/assets/m20-editor-dialog.png
  - backlog/assets/m20-editor-mobile-dark.png
  - backlog/assets/m20-theme-editor.png
  - backlog/assets/m20-theme-comparison.png
  - backlog/assets/m20-theme-phone.png
  - backlog/assets/m20-theme-focus.png
  - apps/web/src/routes/ui/theme-editor/page.stsx
  - apps/web/e2e/theme-editor.e2e.ts
documentation:
  - packages/ui/DESIGN.md
  - doc-19
decisions:
  - decision-90
  - decision-107
  - decision-110
  - decision-112
  - decision-113
type: feature
ordinal: 706000
workflow_history:
  - at: '2027-01-01T13:02:12Z'
    status: To Do
  - at: '2027-01-01T13:21:24Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T13:48:27Z'
    checked: {ac: [2, 3, 4]}
  - at: '2027-01-01T16:45:56Z'
    checked: {ac: [1]}
  - at: '2027-01-01T18:16:18Z'
    from: In Progress
    status: Done
    checked: {ac: [5, 6, 7, 8]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The existing gallery shows components in isolation and the theming guide shows swatches. The editor needs to show what a change does to a complete task. Draw on shadcn’s quick start and Radix’s compact controls next to real examples. Keep the site navigation and editor readable even if the draft has white text on white.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Review a disposable layout and the proposed entry point, control grouping and reset behaviour before committing to the developer experience. The gallery and theming guide stay accessible.
- [x] #2 Use real Lumiose components for a complete interaction such as editing a profile, opening a confirmation dialog and seeing feedback. Include a text-heavy example for Typography as it lands.
- [x] #3 Prove one live colour edit end to end. Changes and mode switches reach the preview and open overlays without styling the surrounding site, losing input or focus, or changing the site’s own mode.
- [x] #4 Verify the initial server preview, usable keyboard navigation, focus after dismissing overlays, narrow layouts at 320 and 390 px, RTL and no unintended layout jumps. Test and document how to reach the editor.
- [x] #5 Deliver the approved editor on the website. Open on Blue with the sidebar and Light, Dark and Compare previews. Keep the sidebar collapsible in Compare. Link the editor from the UI navigation and theming guide and keep the existing component gallery reachable.
- [x] #6 Include the reusable workspace from TASK-724 and let people switch blocks without resetting the theme. The preview responds to its own width, and app panel controls operate independently of the editor sidebar.
- [x] #7 Show the same sample data, current record, filters and edits in both Compare previews. Theme changes and sidebar toggles preserve the work. Test unique IDs, keyboard focus, opening a single dialog or drawer and returning focus to the correct control.
- [x] #8 Offer Compact, Default and Spacious independently of colour. Use the same setting in Light, Dark and both Compare panes. Show it on the workspace sidebar, table rows and form controls using the component styles from TASK-728. Switching palettes keeps the chosen spacing and editing a preview leaves the editor controls unchanged.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Compare three disposable editor layouts with one shared live theme and working examples. Exercise the palette, modes, typography, effects and a dialog at desktop and mobile widths. Keep the prototype isolated and record the proposed entry point, reset behaviour, screenshots and review questions here.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Disposable study on branch wt/m20-theme-tokens-editor-design, commit d48596cd. Run `pnpm demo web` and open `/ui/theme-editor-prototype/?variant=A` on its development origin. Use the bottom arrows or Left and Right outside fields to switch between A (sidebar), B (compare both schemes) and C (inspector). The draft follows you. On a phone use Edit colors for exact values. Try Release settings → Save changes, switch scheme inside the dialog, then save or cancel. Try a target on Feedback in C or switch fonts in Prose. Reset beside a field restores its generated value. Reset theme asks first. Undo also covers shuffles.

Use this branch for review only. The gallery and theming guide stay at their existing URLs. The prerendered site contains neither the editor nor its stylesheet. The study uses existing Lumiose components, with provisional styling for new roles and prose. The in-browser draft bookmark, CSS and Fontsource examples illustrate the flow. There is no installer, new package API or permanent link format in this study. Recheck the component parts as decision-112, Empty and Listbox land.

Chromium checks covered a saved release, invalid input, dialog focus return and switching the open overlay without changing the site, independence of colour overrides by mode, blocked and successful shuffles, undo, reset, draft restore and malformed data. Checked SSR with scripting off, keyboard controls, RTL and 320/390 px layouts, motion off and reduced motion. All 29 Google Fonts stylesheets registered the requested family. The initial four scenes had no automated Axe WCAG A/AA findings in the editor. The 116 contrast pairs in the study are a subset of the eventual component checks.

Four existing static Playwright checks passed for the gallery, theming, site toggle and style isolation. The standard runner stopped during playground setup because the Rust WebAssembly target was absent. Used the optional assets step with the root static build and the same UI tests. Final static build verified separately. Full playground and cross-browser suites were outside this study.

pnpm check passed. After moving the draft validation helpers to module scope to clear the study’s lint warnings, the focused lint and syntax checks passed. An additional browser check rejected five invalid drafts and restored a valid one with the directly overridden contrast conflict shown first.

The layout review is complete. Keep the task open for the website implementation. The disposable comparison view replaces the sidebar with a toolbar. The approved version keeps the sidebar available and lets people collapse it.

## Reusable blocks

Decision-113 records the agreed direction. Start with the workspace in TASK-724. Use the same source in the editor and the copy flow (TASK-725), with the gallery and related examples in TASK-726. TASK-727 measures actual coverage. A block should be useful in an app even when the editor is absent.

These are candidate journeys, not a required component checklist. The names in the last column are gallery identifiers, each listed once to show the potential reach. Counting 49 candidates gives some room above the current target of 46. Adopt a component only when its behaviour belongs in the workflow.

| Example | What someone can do | Candidate primitives |
| --- | --- | --- |
| Application workspace | Switch projects, find a release by name or keyboard command, and edit its details with the navigation collapsed. | breadcrumb, button, collapsible, command, drawer, menu, scroll-area, separator, splitter, tooltip, avatar |
| Analytics dashboard | Change the reporting period, compare releases and inspect a metric. | date-field, tabs, select, toggle-group, popover |
| Team members | Search for a teammate, invite a fictional member, change a role and confirm removal. | input-group, input, combobox, pagination, dialog, toast, alert, checkbox, preview-card |
| Account and notifications | Edit a profile, change delivery preferences and resolve a validation error. | field, form, fieldset, editable, switch, checkbox-group, textarea, accordion, radio-group |
| File manager | Organise artwork, preview a local file and see how much storage remains. | context-menu, file-upload, progress, meter, toolbar, spinner, toggle |
| Content editor and article | Write a release note, mention a teammate, preview the article and copy a code sample. | inline-autocomplete, clipboard, navigation-menu |
| Checkout | Choose a shipping address, adjust quantities and review the total without placing an order. | steps, number-field, autocomplete |
| Sign in | Use sample credentials and a demo code. Keep the example local and clearly identified as a demo. | otp-field, password-field |

Use real table, badge, card and loading patterns where useful. Check the current Empty and Listbox work when implementing empty search results and multi-selection. Keep the preview compatible with the render changes in decision-112. Local example data stays outside theme links and CSS.

Built the static site at the root and a subpath. The server preview, Compare synchronisation, keyboard workflows and independent overlays passed. Checked all 12 examples at 320, 390, 980 and 1360px. Lumiose Select supplies the shell pickers and preview focus comes from component CSS, including a single outer input group ring.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped the website theme editor with a collapsible control panel, a Blue starting theme, mode switching, Compare and live block selection.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T13:48:27Z by @codex

> The sidebar gives the form more space, Compare shows both schemes, and the inspector adds targets to each example. I recommend opening A on Blue, offering B as Compare, and leaving C out of the first release. Link the editor from the UI navigation and theming guide, keep the gallery where it is, and reset individual overrides separately from the whole draft. Does that fit after trying the layouts?

Answered 2027-01-01T16:45:55Z by @codex

> User approved A + B. Open the sidebar on the Blue preset, with Light, Dark and Compare preview modes. Keep the sidebar available and collapsible in Compare so people can edit while seeing both schemes. Link a dedicated editor page from the UI navigation and the theming guide. Keep the existing gallery. Defer the inspector.

### Q2

Asked 2027-01-01T16:58:07Z by @codex

> A dense sidebar or results table benefits from shorter rows, while a form may need more breathing room. Should the editor offer Compact, Default and Spacious independently of the colour preset? I recommend one density shared across light and dark. Default keeps current spacing. Adjust control and row heights, component padding and gaps together, keeping type size, focus rings and minimum pointer targets intact.

Answered 2027-01-01T17:04:05Z by @codex

> Approved Compact, Default and Spacious independently of the colour preset. Use one spacing choice for both modes. Default keeps current spacing. Adjust control heights, sidebar and table rows, component padding and gaps together. Keep text size, focus indicators and minimum pointer targets intact.
<!-- SECTION:QUESTIONS:END -->
