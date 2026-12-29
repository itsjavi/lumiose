---
id: TASK-644
title: Add Clipboard primitive with value and target element copy support
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:23Z'
updated_date: '2026-12-29T09:03:41Z'
field_updated_at:
  status: '2026-12-29T08:54:50.428Z'
  assignee: '2026-12-29T08:37:17.688Z'
  content: '2026-12-29T09:03:41.918Z'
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
modified_files:
  - packages/ui/src/clipboard/clipboard.tsx
  - packages/ui/src/clipboard/clipboard.script.ts
  - packages/ui/src/clipboard/clipboard.css
  - packages/ui/src/clipboard/clipboard.test.tsx
  - packages/ui/src/clipboard/clipboard.script.dom.test.ts
  - packages/ui/src/clipboard/clipboard.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/clipboard.md
  - apps/web/src/content/ui-gallery.ts
  - examples/ui-e2e/e2e/clipboard.e2e.ts
priority: high
type: feature
ordinal: 636000
workflow_history:
  - at: '2026-12-29T08:03:26Z'
    status: To Do
  - at: '2026-12-29T08:37:17Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T08:54:50Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Copy-to-clipboard flows for API keys, share links, and code blocks frequently break accessibility by putting live regions inside buttons, disabling triggers during feedback, skipping failure states, or failing VoiceOver repeat announcements. A dedicated Clipboard primitive handles both explicit value copying and target element copying cleanly on server pages and islands.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Implement Clipboard (Root, Label, Control, Input, Value, Trigger, Indicator, Status) on <lu-clipboard>, supporting both value/defaultValue (bind:value) and optional target element ID copy via Invoker Commands (command="--copy") with click fallback
- [x] #2 Expose data-copied and data-failed states, onStatusChange ({ copied, failed }), configurable timeout (default 2000ms), never disable Trigger while showing feedback, and announce localized Copied/Copy failed via an external role="status" live region with VoiceOver repeat-announcement handling
- [x] #3 Hide Trigger without JS while keeping Clipboard.Input selectable; paint --lu-icon-copy, --lu-icon-check, and --lu-icon-x/--lu-icon-alert on :empty slots in .lu-clipboard with single-frame geometry across light, dark, forced-colors, RTL, and 320px views
- [x] #4 Export from @lumiose/ui and @lumiose/ui/clipboard, add docs page, /ui gallery category and live demo, regenerate llms.txt, and cover with unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implement Clipboard (Root, Label, Control, Input, Value, Trigger, Indicator, Status) on <lu-clipboard> with value/defaultValue (bind:value) and target element ID copy (Invoker Commands --copy + click fallback)
2. Handle data-copied/data-failed states, configurable timeout (2000ms), non-disabled Trigger during feedback, external role=status live region with localized labels and VoiceOver repeat-announcement handling, and zero-JS selectable Input fallback
3. Add clipboard.css (@layer lu.core), .lu-clipboard single-frame styles in default.css with :empty --lu-icon-copy/check/x masks, exports, size.ts entry, docs page, and ui-gallery category
4. Add unit, SSR, DOM script, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main via cherry-pick from a18dd681 (cleanly resolved additive conflicts in README.md, theming.md, default.css, and regenerated llms.txt/llms-full.txt and ui:demos). Verified clipboard unit/dom/types + cli ui.test.ts + ui-demos.test.ts + docs:check on main, plus full @lumiose/ui test (129 files, 973 tests), typecheck, lint, oxfmt, and Playwright e2e/clipboard.e2e.ts (11/11 passed).

Visual verification in /ui/clipboard (light, dark, 390px, 0 console errors, 0 horizontal overflow): backlog/assets/task-644-clipboard-light.png, backlog/assets/task-644-clipboard-dark.png, backlog/assets/task-644-clipboard-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Clipboard primitive (Root, Label, Control, Input, Value, Trigger, Indicator, Status) on <lu-clipboard> supporting both value/bind:value and target element copy via Invoker Commands (--copy + click fallback), data-copied and data-failed states without disabling Trigger, external role=status live region with localized labels and VoiceOver repeat-announcement handling, zero-JS selectable Input fallback, single-frame and standalone .lu-clipboard styling with :empty --lu-icon-copy/check/x masks, docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
