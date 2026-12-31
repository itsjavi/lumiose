---
id: TASK-671
title: 'UI component pages: examples first, API last'
status: Done
assignee:
  - '@codex'
created_date: '2026-12-30T23:36:41Z'
updated_date: '2026-12-31T21:22:26Z'
field_updated_at:
  status: '2026-12-31T21:22:26.396Z'
  assignee: '2026-12-31T20:11:41.396Z'
  content: '2026-12-31T21:22:26.396Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-97
  - decision-64
modified_files:
  - apps/web/CONTRIBUTING.md
  - apps/web/e2e/ui.e2e.ts
  - apps/web/src/components/UiComponentPage.stsx
  - apps/web/src/components/UiProse.stsx
  - apps/web/src/content/content.test.ts
  - apps/web/src/content/ui-demos.test.ts
  - apps/web/src/content/ui-gallery.test.ts
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/routes/ui/[[...path]]/page.stsx
  - apps/web/src/ui-demos/dialog-1.tsx
  - apps/web/src/ui-demos/dialog-2.tsx
  - apps/web/src/ui-demos/index.tsx
  - apps/web/src/ui-demos/switch-1.tsx
  - apps/web/src/ui-demos/switch-2.tsx
  - apps/web/src/ui-demos/tabs-1.tsx
  - apps/web/src/ui-demos/tabs-2.tsx
  - apps/web/src/ui-demos/tabs-3.tsx
  - >-
    backlog/decisions/decision-64 -
    lumiose-ui-ships-agent-ready-docs-of-its-own.md
  - packages/cli/src/agents/index.ts
  - packages/cli/src/docs/examples.test.ts
  - packages/cli/src/docs/generate.ts
  - packages/cli/src/docs/ui.test.ts
  - packages/cli/src/docs/ui.ts
  - packages/ui/docs/README.md
  - packages/ui/docs/accordion.md
  - packages/ui/docs/alert.md
  - packages/ui/docs/angle-slider.md
  - packages/ui/docs/autocomplete.md
  - packages/ui/docs/avatar.md
  - packages/ui/docs/breadcrumb.md
  - packages/ui/docs/button.md
  - packages/ui/docs/catalog.json
  - packages/ui/docs/checkbox-group.md
  - packages/ui/docs/checkbox.md
  - packages/ui/docs/clipboard.md
  - packages/ui/docs/collapsible.md
  - packages/ui/docs/color-field.md
  - packages/ui/docs/combobox.md
  - packages/ui/docs/command.md
  - packages/ui/docs/context-menu.md
  - packages/ui/docs/date-field.md
  - packages/ui/docs/dialog.md
  - packages/ui/docs/drawer.md
  - packages/ui/docs/editable.md
  - packages/ui/docs/field.md
  - packages/ui/docs/fieldset.md
  - packages/ui/docs/file-upload.md
  - packages/ui/docs/form.md
  - packages/ui/docs/how-it-works.md
  - packages/ui/docs/inline-autocomplete.md
  - packages/ui/docs/input-group.md
  - packages/ui/docs/input.md
  - packages/ui/docs/llms-full.txt
  - packages/ui/docs/llms.txt
  - packages/ui/docs/marquee.md
  - packages/ui/docs/menu.md
  - packages/ui/docs/menubar.md
  - packages/ui/docs/meter.md
  - packages/ui/docs/navigation-menu.md
  - packages/ui/docs/number-field.md
  - packages/ui/docs/otp-field.md
  - packages/ui/docs/pagination.md
  - packages/ui/docs/password-field.md
  - packages/ui/docs/popover.md
  - packages/ui/docs/preview-card.md
  - packages/ui/docs/progress.md
  - packages/ui/docs/radio-group.md
  - packages/ui/docs/scroll-area.md
  - packages/ui/docs/select.md
  - packages/ui/docs/separator.md
  - packages/ui/docs/slider.md
  - packages/ui/docs/spinner.md
  - packages/ui/docs/splitter.md
  - packages/ui/docs/steps.md
  - packages/ui/docs/switch.md
  - packages/ui/docs/tabs.md
  - packages/ui/docs/textarea.md
  - packages/ui/docs/theming.md
  - packages/ui/docs/toast.md
  - packages/ui/docs/toggle-group.md
  - packages/ui/docs/toggle.md
  - packages/ui/docs/toolbar.md
  - packages/ui/docs/tooltip.md
  - packages/ui/docs/virtual-grid.md
  - packages/ui/docs/virtual-list.md
  - packages/ui/docs/virtual-table.md
  - packages/ui/scripts/browsers.ts
  - packages/ui/scripts/doc-facts.ts
  - packages/ui/src/doc-facts.test.ts
  - packages/ui/src/docs-imports.test.ts
  - backlog/assets/task-671-dialog-dark.png
  - backlog/assets/task-671-dialog-light.png
  - backlog/assets/task-671-dialog-mobile.png
  - backlog/assets/task-671-switch-dark.png
  - backlog/assets/task-671-switch-light.png
  - backlog/assets/task-671-switch-mobile.png
  - backlog/assets/task-671-field-light.png
  - backlog/assets/task-671-field-mobile.png
  - backlog/assets/task-671-radio-group-light.png
  - backlog/assets/task-671-radio-group-mobile.png
  - apps/web/src/ui-demos/accordion-1.tsx
  - apps/web/src/ui-demos/accordion-2.tsx
  - apps/web/src/ui-demos/alert-1.tsx
  - apps/web/src/ui-demos/alert-2.tsx
  - apps/web/src/ui-demos/avatar-1.tsx
  - apps/web/src/ui-demos/avatar-2.tsx
  - apps/web/src/ui-demos/breadcrumb-1.tsx
  - apps/web/src/ui-demos/breadcrumb-2.tsx
  - apps/web/src/ui-demos/button-1.tsx
  - apps/web/src/ui-demos/clipboard-1.tsx
  - apps/web/src/ui-demos/clipboard-2.tsx
  - apps/web/src/ui-demos/collapsible-1.tsx
  - apps/web/src/ui-demos/collapsible-2.tsx
  - apps/web/src/ui-demos/marquee-1.tsx
  - apps/web/src/ui-demos/marquee-2.tsx
  - apps/web/src/ui-demos/marquee-3.tsx
  - apps/web/src/ui-demos/meter-1.tsx
  - apps/web/src/ui-demos/pagination-1.tsx
  - apps/web/src/ui-demos/pagination-2.tsx
  - apps/web/src/ui-demos/progress-1.tsx
  - apps/web/src/ui-demos/progress-2.tsx
  - apps/web/src/ui-demos/scroll-area-1.tsx
  - apps/web/src/ui-demos/scroll-area-2.tsx
  - apps/web/src/ui-demos/separator-1.tsx
  - apps/web/src/ui-demos/separator-2.tsx
  - apps/web/src/ui-demos/spinner-1.tsx
  - apps/web/src/ui-demos/spinner-2.tsx
  - apps/web/src/ui-demos/splitter-1.tsx
  - apps/web/src/ui-demos/splitter-2.tsx
  - apps/web/src/ui-demos/steps-1.tsx
  - apps/web/src/ui-demos/steps-2.tsx
  - apps/web/src/ui-demos/toast-1.tsx
  - apps/web/src/ui-demos/toast-2.tsx
  - apps/web/src/ui-demos/toolbar-1.tsx
  - apps/web/src/ui-demos/virtual-grid-1.tsx
  - apps/web/src/ui-demos/virtual-grid-2.tsx
  - apps/web/src/ui-demos/virtual-list-1.tsx
  - apps/web/src/ui-demos/virtual-table-1.tsx
  - backlog/assets/task-671-accordion-light.png
  - backlog/assets/task-671-accordion-mobile.png
  - backlog/assets/task-671-alert-light.png
  - backlog/assets/task-671-alert-mobile.png
priority: medium
type: docs
ordinal: 664000
workflow_history:
  - at: '2026-12-30T23:36:43Z'
    status: To Do
  - at: '2026-12-31T20:11:41Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T20:26:23Z'
    checked: {ac: [2, 3, 4, 5]}
  - at: '2026-12-31T21:22:26Z'
    from: In Progress
    status: Done
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-97 amends decision-64's section order. Today the first runnable example sits around line 75, the other examples need long scrolling, the median page is about 1,100 words, and the summaries that also feed llms.txt run about 61 words (doc-13, doc-14 finding 18).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every component page has a summary of at most three sentences, then its examples, then Anatomy, the other sections, and the full API and props at the end
- [x] #2 Script sizes and browser notes are callouts
- [x] #3 Element internals link to the How it works page
- [x] #4 The docs test checks the new order, and llms.txt summaries are one sentence
- [x] #5 apps/web/CONTRIBUTING.md describes the component-page order
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Phase A follows decisions 97, 96 and 106. Move all component sections and generated callouts together, align the site and catalog readers and docs checks, then convert Dialog, Switch and Tabs and verify the site and package outputs. Phase B handles the remaining summaries and themed examples.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Also finishes TASK-673 AC #1: component pages and examples show the one `@lumiose/ui/styles.css` setup, with per-component CSS entries as a documented option (decision-96).

Phase A (4a84f8ed, 27264add, 790972d1). All 57 pages now use Examples, Anatomy, Headless, Keyboard and focus, Without JavaScript, Related and API. All 57 have browser callouts. The 35 pages quoting script sizes now use Script callouts, including shared costs. Component links cover all 29 element headings in How it works. The site shows the first live demo once at #live, with the usage and props summary in Anatomy. Decision 64's section list, the writing guide, package overview and agent instructions follow decision 97.

Dialog, Switch and Tabs use the copy-in files. Dialog focus and scroll locking and Tabs measurements moved to How it works, with CSS recipes in Theming. The full examples and reference tables keep Dialog and Tabs longer than the writing guide's approximate target. AC 1 stays open. Phase B removes each of the 54 sorted PENDING topics in packages/cli/src/docs/ui.test.ts after shortening its summary, checking every example and giving further examples descriptive headings. Form and the three virtual views have no wrapper. Keep their first examples headless without an add command. TASK-663 AC 5 remains open.

Verified UI and web typechecks, 222 CLI and web tests, all three package docs checks, generated demos and example formatting. The UI suite initially had one failure because its import test counted bare CSS imports. It now checks CSS paths in code and prose against exports. All 229 import tests and the full pnpm check passed (3,882 Vitest cases passed, one expected failure and two skips, 54 script tests passed, size and Rust checks passed). Chromium passed all 17 applicable UI tests, including no JavaScript and all three pilot islands. The redirect case passed separately after mounting the second static build at /lumiose/. The optional TASK-614 screenshot case was skipped. The builds used lumiose build directly because the playground's Wasm target was unavailable. No playground or other browser engine checks. Servers stopped.

Dialog [light](../assets/task-671-dialog-light.png), [dark](../assets/task-671-dialog-dark.png), [390 px](../assets/task-671-dialog-mobile.png).
Switch [light](../assets/task-671-switch-light.png), [dark](../assets/task-671-switch-dark.png), [390 px](../assets/task-671-switch-mobile.png).

Phase A is on main as one commit: all 57 pages follow Examples, Anatomy, Headless, Keyboard and focus, Without JavaScript, Related, API; browser notes and script sizes are callouts; the site shows the first demo with its Preview/Code toggle and pairs the usage sample with Anatomy; Dialog, Switch and Tabs are fully converted with themed examples. The PENDING set in packages/cli/src/docs/ui.test.ts lists the 54 pages phase B converts. Checked after the rebase: UI and web type checks, 1,418 UI tests, 222 apps/web and CLI tests, docs checks for ui, lumiose and stsx, 118 demos regenerated.

Phase B, overlays, menus and pickers. Converted Menu, Combobox, Select, Command, Popover, Autocomplete, Inline Autocomplete, Context Menu, Menubar, Navigation Menu, Preview Card, Tooltip and Drawer. The 13 pages now have 30 checked themed demos, including separate hover and modal Popover examples. The pages total 17,221 words including code and full reference tables, down from 22,098. Moved element details into How it works. Regenerated the UI indexes, catalog and web demos. The catalog retains every previous styling hook and the same parts, props and events.

Checked all 30 examples in Chromium with the default theme. For Menu and Combobox, checked the Preview/Code tabs, keyboard opening, dark mode, forced colours with RTL, 390 px reflow and native fallbacks without JavaScript. The server is stopped. The coordinator handles the web Playwright suite.

Follow-up for Combobox. The async TagPicker with an initially empty selection and Combobox.Chips logged LUM4006 on hydration. It now starts with the ui tag selected to show an existing chip. Adding docs from the async results then worked without a hydration warning. The empty initial selection still needs investigation in the component or runtime.

Menu [light](../assets/task-671-menu-light.png), [390 px](../assets/task-671-menu-mobile.png).
Combobox [light](../assets/task-671-combobox-light.png), [390 px](../assets/task-671-combobox-mobile.png).

UI and web type checks, UI and framework docs checks, formatting and pnpm check passed. The UI fallback evidence test passed after restoring its phrases. Four CLI tests needed permission to bind to localhost and passed with it. The full run passed 3,857 Vitest cases with one expected failure and two skips, 54 script tests, size and Rust checks.

Phase B, form fields. Converted field, number-field, slider, angle-slider, color-field, date-field, otp-field, password-field, input, textarea, input-group, checkbox, checkbox-group, radio-group, fieldset, form, file-upload, editable, toggle and toggle-group. The 20 pages went from 22,911 to 17,255 words including code and tables. Form stays headless. The other 19 use copy-in components. Removed only these 20 PENDING entries and kept the full API, imports and original styling hooks in the regenerated catalog.

The generated demos, UI and web type checks, 1,388 UI tests, 222 web and CLI tests, all three package docs checks and formatting passed. The full pnpm check passed with 3,852 Vitest cases, one expected failure, two skips, 54 script tests, size and Rust checks. After the final prose and selector edits, regenerated the docs and demos, checked UI docs and formatting, and compared the catalog entries again.

Checked the first live demo on all 20 pages at 390px without horizontal page overflow. Verified invalid email focus and message, checkbox toggling, shipping selection and toggle group selection. Field opens at the top after moving the duplicate server error example to a link to Form. The themed Label gives Checkbox an 8px gap. Checkbox Group and Radio Group get 4px from Fieldset. Switch has 0px because the plain label supplies no gap and the JSX line break leaves no whitespace. The themed Label would address it in the Switch example, outside this group. No theme or component changes. The coordinator runs the web Playwright suite. Server stopped.

Field [light](../assets/task-671-field-light.png) and [390px](../assets/task-671-field-mobile.png).
Radio Group [light](../assets/task-671-radio-group-light.png) and [390px](../assets/task-671-radio-group-mobile.png).

Phase B, display and layout. Converted Accordion, Alert, Avatar, Breadcrumb, Button, Clipboard, Collapsible, Marquee, Meter, Pagination, Progress, Scroll Area, Separator, Spinner, Splitter, Steps, Toast, Toolbar, Virtual Grid, Virtual List and Virtual Table. The 21 pages went from 22,689 to 18,284 words including examples and tables. The three virtual views start headless. Regenerated the UI catalog, indexes and 38 demos. Compared the catalog against the starting commit and retained every part name, prop, event and styling hook. The Toast form-result component takes a prop and its shared manager is a module, so those two snippets are checked as code only.

UI and web type checks passed, along with 1,382 UI tests, 222 CLI and web tests, all three package docs checks and formatting. The full pnpm check passed with 3,846 Vitest cases, one expected failure, two skips, 54 script tests, size and Rust checks. Checked all 38 live previews at 390px. Fixed Virtual List overflowing its preview by 26px and checked the jump to person 500. Verified Accordion exclusivity and disabled state, Alert variants, Avatar failure and recovery, Steps completion and Toast dismissal and retry styling. The dev server stopped. The coordinator handles the web Playwright suite.

Accordion [light](../assets/task-671-accordion-light.png), [390 px](../assets/task-671-accordion-mobile.png).
Alert [light](../assets/task-671-alert-light.png), [390 px](../assets/task-671-alert-mobile.png).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All 57 @lumiose/ui component pages follow decision-97's order: a summary of at most three sentences (the first is the llms.txt line), Examples with the themed example and its ui add line first (Form and the virtual views stay headless), Anatomy, Headless (primitive import, the one styles.css setup, styling hooks), Keyboard and focus, Without JavaScript, Related, and the API last. Script sizes and browser notes are generated callouts, element internals live on How it works, and apps/web/CONTRIBUTING.md describes the order. The docs test checks the order, summaries and themed examples on every page. Pages went from about 71,000 to 55,000 words. Checked: UI and web type checks, UI tests, apps/web and CLI tests, docs checks for ui, lumiose and stsx, the apps/web Playwright suite in Linux Chromium locally (254 passed; the focus-visibility test timed out only through the remote Docker browser and passes in CI's site job) and CI's site job on GitHub; screenshots in backlog/assets/task-671-*.png. Not checked: Firefox and WebKit on the site.
<!-- SECTION:FINAL_SUMMARY:END -->
