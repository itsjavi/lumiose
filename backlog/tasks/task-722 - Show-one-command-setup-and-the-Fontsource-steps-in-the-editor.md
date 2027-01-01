---
id: TASK-722
title: Show one-command setup and the Fontsource steps in the editor
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:06:06Z'
updated_date: '2027-01-01T18:16:28Z'
field_updated_at:
  status: '2027-01-01T18:16:28.183Z'
  assignee: '2027-01-01T17:40:45.723Z'
  content: '2027-01-01T18:16:28.183Z'
labels:
  - web
  - ui
  - cli
milestone: m-20
dependencies:
  - TASK-713
  - TASK-716
  - TASK-717
  - TASK-720
  - TASK-721
  - TASK-715
references:
  - packages/ui/docs/installation.md
  - packages/ui/docs/themed-components.md
  - https://fontsource.org/docs/getting-started/install
  - https://fontsource.org/docs/getting-started/variable
  - backlog/assets/m20-theme-typography.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
  - decision-110
  - decision-111
type: feature
ordinal: 716000
workflow_history:
  - at: '2027-01-01T13:06:09Z'
    status: To Do
  - at: '2027-01-01T17:40:45Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:28Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Developers should be able to take the exact preview into either kind of app and see which packages provide their fonts. A preview may use a Google Fonts link, while the app needs locally installed faces with the correct family names, styles and weights.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Offer one self-contained link to reopen the selection and copyable new and existing project commands using that same link. Include both modes and manual overrides. Show file and dependency changes before the command is used.
- [x] #2 Show the exact @fontsource-variable or @fontsource install and import lines, matching CSS family names and required weights for the current selection. Deduplicate shared faces and omit dependencies for system-only choices.
- [x] #3 Check a variable font, a static family such as Instrument Serif, inherited headings, a separate code font and a mixed selection. The resulting app works without remote Google Fonts stylesheets.
- [x] #4 Test keyboard copying, manual selection if clipboard access fails, shell quoting, long selections and stale links after edits. Manual contrast warnings leave both commands available. Use the same verified instructions in the UI docs.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Tested variable and static families, deduplication, follow-body headings and separate code fonts. Verified copy fallback, keyboard selection, quoted URLs, refreshed output after changes and exact installed styles in fresh and edited apps.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added copyable commands and a share link backed by the same selection, plus manual Fontsource setup and CSS.
<!-- SECTION:FINAL_SUMMARY:END -->
