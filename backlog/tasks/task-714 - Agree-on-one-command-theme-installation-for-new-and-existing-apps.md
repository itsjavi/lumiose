---
id: TASK-714
title: Agree on one-command theme installation for new and existing apps
status: In Progress
assignee:
  - '@codex'
created_date: '2027-01-01T13:03:09Z'
updated_date: '2027-01-01T13:06:43Z'
field_updated_at:
  status: '2027-01-01T13:05:15.897Z'
  assignee: '2027-01-01T13:05:15.897Z'
  content: '2027-01-01T13:06:43.878Z'
labels:
  - ui
  - cli
  - web
  - needs-decision
milestone: m-20
dependencies: []
references:
  - packages/create/src/main.ts
  - packages/create/src/scaffold.ts
  - packages/cli/src/ui/index.ts
  - apps/web/src/playground/share.ts
  - packages/ui/docs/themed-components.md
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
type: task
ordinal: 708000
workflow_history:
  - at: '2027-01-01T13:03:11Z'
    status: To Do
  - at: '2027-01-01T13:05:15Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-704 Q5 includes a one-command installer. A theme edited on a static website needs to arrive intact in a project. A fresh app can choose its own entry point, while an existing one may have local CSS, edited component copies or no UI dependency. This task is for the installation design and approval only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Confirm how an editor selection travels to a command, what the new and existing app flows install, and how to handle existing edits, repeat installs and unsupported versions.
- [ ] #2 Get explicit approval for command examples, the public theme representation, the files developers see and the messages for common conflicts before implementation.
- [ ] #3 Link the approved choices to the editor, CLI and project creation tasks. Document which steps still require network access, and keep the Fontsource instructions visible.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Trace the current scaffolder, UI command and static site. Review the two installation journeys, the theme handoff and protection of existing work. Record approved examples and identify any outstanding authoring decisions before implementation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The editor and installer share [TASK-719](./task-719%20-%20Carry-the-same-theme-from-the-editor-to-the-installer.md). The two consumers are [TASK-720](./task-720%20-%20Create-a-themed-Lumiose-project-in-one-command.md) for a new app and [TASK-721](./task-721%20-%20Apply-a-theme-to-an-existing-Lumiose-app-in-one-command.md) for an existing app. [TASK-722](./task-722%20-%20Show-one-command-setup-and-the-Fontsource-steps-in-the-editor.md) presents the commands and Fontsource setup, and [TASK-723](./task-723%20-%20Verify-that-installed-themes-match-the-live-examples.md) verifies them using packed packages.

The current scaffolder declares dependencies and prints the install step. The component CLI preserves edited copies and prints the required layout imports. Dependency installation may need network access to a package registry. The website is static and already has a playground that encodes a selection in the URL fragment.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T13:03:40Z by @codex

> Should both commands accept the same shareable editor link? For example, `pnpm create lumiose my-app --theme '<link>'` and `npx lumiose ui theme '<link>'`. I recommend yes. The link carries the theme choices and reopens the editor. It can be long, but the static site needs no storage and the CLI can read the choices locally.

### Q2

Asked 2027-01-01T13:03:41Z by @codex

> Should one command install the UI package if missing, install chosen Fontsource packages and wire up the theme? Currently create lists the next install step, and ui add prints layout imports. I recommend doing the setup automatically for standard projects, with a separate theme stylesheet, keeping local edits and stopping before changes on an ambiguous layout or a conflict.
<!-- SECTION:QUESTIONS:END -->
