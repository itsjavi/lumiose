---
id: TASK-644
title: Add Clipboard primitive with value and target element copy support
status: To Do
assignee: []
created_date: '2026-12-29T08:03:23Z'
labels: []
milestone: m-18
dependencies:
  - TASK-642
documentation:
  - packages/ui/DESIGN.md
  - doc-9
decisions:
  - decision-62
  - decision-90
  - decision-92
priority: high
type: feature
ordinal: 636000
workflow_history:
  - at: '2026-12-29T08:03:26Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Copy-to-clipboard flows for API keys, share links, and code blocks frequently break accessibility by putting live regions inside buttons, disabling triggers during feedback, skipping failure states, or failing VoiceOver repeat announcements. A dedicated Clipboard primitive handles both explicit value copying and target element copying cleanly on server pages and islands.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Implement Clipboard (Root, Label, Control, Input, Value, Trigger, Indicator, Status) on <lu-clipboard>, supporting both value/defaultValue (bind:value) and optional target element ID copy via Invoker Commands (command="--copy") with click fallback
- [ ] #2 Expose data-copied and data-failed states, onStatusChange ({ copied, failed }), configurable timeout (default 2000ms), never disable Trigger while showing feedback, and announce localized Copied/Copy failed via an external role="status" live region with VoiceOver repeat-announcement handling
- [ ] #3 Hide Trigger without JS while keeping Clipboard.Input selectable; paint --lu-icon-copy, --lu-icon-check, and --lu-icon-x/--lu-icon-alert on :empty slots in .lu-clipboard with single-frame geometry across light, dark, forced-colors, RTL, and 320px views
- [ ] #4 Export from @lumiose/ui and @lumiose/ui/clipboard, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
