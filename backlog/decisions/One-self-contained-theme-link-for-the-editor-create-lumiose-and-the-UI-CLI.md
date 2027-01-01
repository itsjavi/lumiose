---
id: decision-111
title: One self-contained theme link for the editor, create-lumiose and the UI CLI
date: '2027-01-01T13:09:46Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
A theme designed on the static website needs to work in a new project and in an app with editable components. A short hosted ID would require storage and a service to retrieve the selection. Replacing copied tokens could erase app changes and leave older components looking different from the preview.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User approval in TASK-704 Q5 and TASK-714 Q1–Q3. One self-contained theme link reopens the editor and supplies the same selection to either command.

- New project — `pnpm create lumiose my-app --theme '<link>'`
- Existing project — `npx lumiose ui theme '<link>'`

The theme commands install missing UI and selected Fontsource packages and load one editable `src/ui-theme.css` after the UI styles. This file holds Fontsource imports and CSS overrides for both modes. Keep the existing component copies and their shared tokens intact. The website may preview fonts from Google Fonts and shows how to install the chosen fonts locally.

An identical install makes no changes. A different theme can replace a generated file that remains unedited. Stop before writing if the file has local edits, the layout is ambiguous or versions are incompatible. Identify the problem and give a next step. For local edits, report “src/ui-theme.css has local edits. Move it aside or merge the new theme manually.”
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
A long link is acceptable in return for a theme that travels without an account or storage service. Read the choices locally and validate them against supported options before changing a project. Dependencies may still need a package registry. The existing component commands retain their behaviour under decision-106.

TASK-719 covers the handoff, TASK-720 and TASK-721 implement the commands, TASK-722 shows their usage and TASK-723 compares the installed examples to the editor.
<!-- SECTION:CONSEQUENCES:END -->

