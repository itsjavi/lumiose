---
id: TASK-723
title: Verify that installed themes match the live examples
status: To Do
assignee: []
created_date: '2027-01-01T13:06:09Z'
updated_date: '2027-01-01T17:04:38Z'
field_updated_at:
  content: '2027-01-01T17:04:38.862Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The preview is a promise about what a project will render. An editor-only rule, a stale copied stylesheet, an unimported font or a different default in the installed package can break that promise even when each control works in isolation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Use the actual editor commands with packed packages in one fresh app and one existing app with local edits. Compare the same form, action states, feedback, open overlay, typography and article in both schemes against the editor.
- [ ] #2 Exercise the original default, the blue preset, a customized pair of modes and a reproducible random result. Verify the selected fonts actually render, reduced motion wins and disabling shadows preserves state cues.
- [ ] #3 Follow the verify skill and UI design checklist. Cover keyboard, forced colours, RTL, text zoom, 320 and 390 px, system mode changes and initial rendering before JavaScript. Keep final screenshots in backlog/assets and link them with the evidence.
- [ ] #4 Check the generated theme, shipped docs and demos, CLI docs, app creation, installation, relevant Playwright coverage and package checks. Record any unverified cases and keep the task open for unresolved failures.
- [ ] #5 Take the workspace from the Blocks gallery into an app using the shown source and setup. Confirm that sidebar behaviour and the active theme match the editor without website CSS. Check a narrow layout and both modes.
- [ ] #6 Compare control heights, sidebar and table rows, padding and gaps in the workspace and installed examples for Compact, Default and Spacious. Check that a mode change preserves spacing and that Default matches existing spacing.
<!-- AC:END -->
