---
id: TASK-704
title: Agree on the theme editor experience and what an app receives
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T12:58:15Z'
updated_date: '2027-01-01T13:11:11Z'
field_updated_at:
  status: '2027-01-01T13:11:11.351Z'
  assignee: '2027-01-01T13:05:13.103Z'
  content: '2027-01-01T13:11:11.351Z'
  labels: '2027-01-01T13:11:11.351Z'
labels:
  - ui
  - web
milestone: m-20
dependencies: []
references:
  - https://ui.shadcn.com/create
  - https://www.radix-ui.com/themes/playground
  - packages/ui/themed/tokens.css
  - apps/web/src/content/ui-theme.ts
documentation:
  - packages/ui/DESIGN.md
  - GLOSSARY.md
decisions:
  - decision-90
  - decision-106
  - decision-110
  - decision-111
modified_files:
  - GLOSSARY.md
type: task
ordinal: 698000
workflow_history:
  - at: '2027-01-01T12:58:17Z'
    status: To Do
  - at: '2027-01-01T13:05:13Z'
    from: To Do
    status: In Progress
    checked: {ac: [2]}
  - at: '2027-01-01T13:11:11Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A person choosing a palette needs to know what changes in the preview, what will change in their app and what an upgrade leaves alone. The website has a gallery and a theming guide. The UI package has an opt-in monochrome theme and editable copies of themed components. Resolve the product choices for M20 here before implementation. This is a planning task. Examples in the questions are proposals.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Record the answers for the default look, the relationship between light and dark colours, and how much control the editor offers over states and effects.
- [x] #2 Confirm what developers get for UI text and long-form content and how they apply a theme in new and existing apps.
- [x] #3 Map each agreed choice to its delivery tasks. Leave exact public tokens, components, variant names, editor controls and installation syntax for explicit approval on the relevant task before building them.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Compare the current UI, website and setup paths with the requested editor. Resolve product questions in short rounds, record the confirmed scope and map it to focused tasks. Leave implementation for a separate request.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
## M20 delivery map

The product questions live here. Decision-110 records what carries across the UI package and website. Exact public names and examples still need approval on the task that introduces them.

| Work | What to verify |
| --- | --- |
| [TASK-705](./task-705%20-%20Map-theme-controls-to-CSS-tokens-and-component-states.md) | Map each setting to real components, states, contrast pairs and compatible defaults. |
| [TASK-706](./task-706%20-%20Theme-primary-and-secondary-actions-and-their-interaction-states.md) and [TASK-707](./task-707%20-%20Give-status-messages-independent-text-surface-and-border-colours.md) | A secondary action and a warning panel can each change independently of primary and destructive actions. |
| [TASK-708](./task-708%20-%20Make-corner-shape-radius-elevation-and-overlay-blur-themeable.md) and [TASK-709](./task-709%20-%20Apply-theme-motion-presets-without-changing-interaction-behaviour.md) | Shape, radius, elevation, backdrop blur and motion work on real popups, fields and overlays. |
| [TASK-710](./task-710%20-%20Add-Typography-for-everyday-UI-text.md) and [TASK-711](./task-711%20-%20Style-long-form-HTML-and-Markdown-with-the-UI-theme.md) | UI text and a complete article share typography without changing neighbouring content. |
| [TASK-712](./task-712%20-%20Build-the-website-theme-editor-around-working-examples.md) and [TASK-713](./task-713%20-%20Edit-the-palette-and-interaction-colours-in-both-modes.md) | Edit both modes while using a real form and dialog. An unreadable draft leaves the editor itself usable. |
| [TASK-715](./task-715%20-%20Explain-low-contrast-where-the-colour-is-edited.md) and [TASK-716](./task-716%20-%20Preview-corner-shadow-backdrop-and-motion-settings-on-working-controls.md) | See which pair fails contrast and try effects directly, including off and reduced motion. |
| [TASK-717](./task-717%20-%20Preview-29-font-families-on-controls-headings-code-and-prose.md) and [TASK-718](./task-718%20-%20Start-from-the-blue-preset-or-randomize-a-complete-theme.md) | Choose among 29 families, try the blue preset and randomize an editable theme. |
| [TASK-714](./task-714%20-%20Agree-on-one-command-theme-installation-for-new-and-existing-apps.md) and [TASK-719](./task-719%20-%20Carry-the-same-theme-from-the-editor-to-the-installer.md) | Agree how to install the selection, then verify the same choices reach the app. |
| [TASK-720](./task-720%20-%20Create-a-themed-Lumiose-project-in-one-command.md) and [TASK-721](./task-721%20-%20Apply-a-theme-to-an-existing-Lumiose-app-in-one-command.md) | Cover a new project and an existing one, including an app with edited component files. |
| [TASK-722](./task-722%20-%20Show-one-command-setup-and-the-Fontsource-steps-in-the-editor.md) and [TASK-723](./task-723%20-%20Verify-that-installed-themes-match-the-live-examples.md) | Show the command and Fontsource instructions. Compare installed examples with the editor in both modes. |

The editor and token review can start independently once the scope is agreed. Use `backlog task flow -m m-20` for current dependencies.

Planning checks on 2027-01-01. Verified all 20 tasks in M20 have acceptance criteria and resolvable dependencies, and checked all local source and task links. The glossary formatting check and pnpm check passed. Scope is planning only. No UI, CLI or starter behaviour has changed, so the real-app and screenshot checks are part of the delivery tasks.

The answers to Q2, Q6 and Q7 are now explicit in TASK-713, TASK-715 and TASK-718. TASK-714 Q1–Q3 and decision-111 settle the installer in Q5. TASK-719 through TASK-723 cover the link, application, commands and verification. TASK-705 and the feature tasks retain review of the public CSS and component APIs before any implementation.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @codex
created: 2027-01-01T13:03:39Z

---

Q2 clarification requested. Picking blue could generate readable button text, hover and pressed colours in both modes. If dark hover is then set to navy and the base changes to green, I recommend keeping just that custom navy until it is reset. Q6 asks separately about contrast.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All seven scope questions and the three installer questions are answered. Decisions 110 and 111, the glossary and the delivery map capture the agreed scope. Checked the task links and dependency graph. The public token proposal and editor design are next in TASK-705 and TASK-712. No implementation was requested in this planning session.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T12:58:31Z by @codex

> Should existing apps keep the flat, square, monochrome default, with a colourful preset in the editor that immediately shows distinct info, success, warning and danger messages? This keeps upgrades predictable while making the new roles easy to see.

Answered 2027-01-01T13:03:07Z by @codex

> User confirmed on 2027-01-01. Preserve the flat, square, monochrome default. Offer a colourful editor preset with a conventional blue primary and distinct status colours.

### Q2

Asked 2027-01-01T12:58:32Z by @codex

> Should a few base colours generate both modes and their interaction states, with individual overrides that survive later changes? For example, a hand-picked dark hover colour would stay put when the primary colour changes, until reset. Keep contrast hints advisory for manual edits and check both modes before offering a random theme.

Answered 2027-01-01T13:08:55Z by @codex

> User confirmed. Generate light and dark palettes, including readable text, hover and pressed colours, from a few base choices. Each manual override survives later changes to its base until individually reset. For example, an explicit dark hover value stays in place when the primary colour changes.

### Q3

Asked 2027-01-01T12:58:32Z by @codex

> Should effects use a few presets with small adjustments? For example, choose a shadow style and strength, backdrop blur amount, motion style and speed, plus a corner profile such as round or bevel and a separate radius. Include off settings and honour reduced motion.

Answered 2027-01-01T13:03:08Z by @codex

> User confirmed presets with adjustments, including off settings. Honour the system reduced-motion preference.

### Q4

Asked 2027-01-01T12:58:33Z by @codex

> Should Typography cover both individual headings, text, links and code, and an opt-in prose treatment for plain HTML or rendered Markdown? Use the same theme with separate body, heading and code font choices and let headings follow the body initially.

Answered 2027-01-01T13:03:08Z by @codex

> User confirmed both individual UI text and opt-in prose for HTML or rendered Markdown. Include body, heading and code font roles. Headings follow the body font initially.

### Q5

Asked 2027-01-01T12:58:33Z by @codex

> Should the first version give developers copyable CSS overrides and Fontsource setup for both a new app and an existing one, using the current Lumiose commands? This leaves their copied files intact and avoids requiring a new CLI flag or hosted theme registry.

Answered 2027-01-01T13:03:09Z by @codex

> User requested a one-command theme installer in M20. Include the chosen fonts and show their Fontsource setup in the editor. The command design is still open.

### Q6

Asked 2027-01-01T13:03:39Z by @codex

> Should low contrast stay a warning when a person edits a colour, while presets and the randomizer must pass the checks in both modes? For example, pale yellow text on white would show the failing pair and ratio and stay editable. I recommend yes. Keep manual exports available and offer a way back after randomizing.

Answered 2027-01-01T13:08:56Z by @codex

> User confirmed. Manual combinations that fail a contrast check stay editable and installable. Show a subtle hint with the affected pair and ratio. Presets and random themes must pass the checks in both modes. Allow undo after a shuffle.

### Q7

Asked 2027-01-01T13:08:58Z by @codex

> If someone sets both manual overrides to a failing combination, such as pale yellow text on white, no random palette can fix that pair while keeping both choices. Should a shuffle keep overrides, change only the rest, and leave the current theme untouched if no result passes? I recommend yes. Explain which overrides to reset and keep the previous theme available through undo.

Answered 2027-01-01T13:09:42Z by @codex

> User confirmed. Keep all manual overrides when randomizing. If no passing result is possible, preserve the current theme and identify the overrides to reset. Undo restores the previous theme after a successful shuffle.
<!-- SECTION:QUESTIONS:END -->
