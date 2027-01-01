---
id: TASK-723
title: Verify that installed themes match the live examples
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:06:09Z'
updated_date: '2027-01-01T18:17:21Z'
field_updated_at:
  status: '2027-01-01T18:17:21.662Z'
  assignee: '2027-01-01T17:40:48.690Z'
  content: '2027-01-01T18:17:21.662Z'
labels:
  - ui
  - web
  - cli
  - accessibility
milestone: m-20
dependencies:
  - TASK-718
  - TASK-722
  - TASK-726
  - TASK-727
  - TASK-728
references:
  - apps/web/e2e/ui.e2e.ts
  - apps/web/e2e/a11y.e2e.ts
  - examples/ui-e2e/e2e/no-js-parity.e2e.ts
  - packages/ui/src/themes/theme.test.ts
  - apps/web/src/content/ui-demos.test.ts
  - backlog/assets/m20-theme-installed-light.png
  - backlog/assets/m20-theme-installed-dark.png
  - backlog/assets/m20-theme-drawer.png
  - backlog/assets/m20-theme-comparison.png
  - backlog/assets/m20-theme-focus.png
  - apps/web/e2e/theme-editor.e2e.ts
  - apps/web/e2e/workspace.e2e.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-107
  - decision-108
  - decision-110
  - decision-111
  - decision-113
type: task
ordinal: 717000
workflow_history:
  - at: '2027-01-01T13:06:11Z'
    status: To Do
  - at: '2027-01-01T17:40:48Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:17:21Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The preview is a promise about what a project will render. An editor-only rule, a stale copied stylesheet, an unimported font or a different default in the installed package can break that promise even when each control works in isolation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Use the actual editor commands with packed packages in one fresh app and one existing app with local edits. Compare the same form, action states, feedback, open overlay, typography and article in both schemes against the editor.
- [x] #2 Exercise the original default, the blue preset, a customized pair of modes and a reproducible random result. Verify the selected fonts actually render, reduced motion wins and disabling shadows preserves state cues.
- [x] #3 Follow the verify skill and UI design checklist. Cover keyboard, forced colours, RTL, text zoom, 320 and 390 px, system mode changes and initial rendering before JavaScript. Keep final screenshots in backlog/assets and link them with the evidence.
- [x] #4 Check the generated theme, shipped docs and demos, CLI docs, app creation, installation, relevant Playwright coverage and package checks. Record any unverified cases and keep the task open for unresolved failures.
- [x] #5 Take the workspace from the Blocks gallery into an app using the shown source and setup. Confirm that sidebar behaviour and the active theme match the editor without website CSS. Check a narrow layout and both modes.
- [x] #6 Compare control heights, sidebar and table rows, padding and gaps in the workspace and installed examples for Compact, Default and Spacious. Check that a mode change preserves spacing and that Default matches existing spacing.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Verify the integrated editor and packaged setup against the same themes, including a copied example, a second install and existing edits. Record coverage and any limitations.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Used the new app command and existing app command with the same editor link. Compared the exact CSS, form and action states, alerts, open dialog and backdrop, headings and article in both schemes. Tested five app setups in development and production, plus default, blue, customized and seeded themes. The seeded shuffle installed Space Grotesk, retained Compact height at 32px, and honoured reduced motion. The displayed source of all eight gallery blocks passed a fresh app check and build. At 390px none scrolled horizontally. Matched sidebar, field, gap and table measurements at all three densities in both modes. The copied drawer retained its draft and returned focus after Escape.

The 169 focused UI Playwright tests passed. Website checks covered 44 distinct cases including all eight workflows, keyboard, touch, RTL, forced colours, text zoom, no-script rendering and prefixed routes. Automated axe checks of all 12 previews in both modes found no remaining violations after labelling the checkout trigger. The root and base builds each prerendered 403 files. Confirmed the docs, generated theme and package checks, including 16 packed packages. The first pnpm check stopped at two website test failures. Added standalone route validation and enabled raw CSS in the source test, then passed both failed cases and completed the remaining script, size and Rust checks. The new strict CSP and workspace regressions passed separately. The unrelated playground compiler was skipped in these website builds because the wasm32 target was unavailable. No manual screen reader review or full cross-browser run.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Matched the editor and both packed installation paths. The working gallery blocks can be copied into a strict-CSP starter. Fixed the nested workspace manager choice and the Splitter initial-size fallback discovered during verification.
<!-- SECTION:FINAL_SUMMARY:END -->
