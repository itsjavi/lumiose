---
id: TASK-636
title: Add InlineAutocomplete primitive for @, /, and $ inline text triggers
status: Done
assignee: []
created_date: '2026-12-27T03:47:58Z'
updated_date: '2026-12-27T06:57:17Z'
field_updated_at:
  content: '2026-12-27T06:57:17.643Z'
  status: '2026-12-27T06:57:17.643Z'
labels: []
milestone: m-17
dependencies:
  - TASK-627
  - TASK-629
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/inline-autocomplete/inline-autocomplete.tsx
  - packages/ui/src/inline-autocomplete/inline-autocomplete.script.ts
  - packages/ui/src/inline-autocomplete/inline-autocomplete.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/inline-autocomplete.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 628000
workflow_history:
  - at: '2026-12-27T03:48:01Z'
    status: To Do
  - at: '2026-12-27T06:57:17Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Triggering a contextual picker while typing (such as @mentions, /commands or /skills, and $variables) is hard to build accessibly: measuring caret coordinates in a <textarea> or <input>, anchoring a top-layer popup to the caret, arbitrating keyboard navigation only while open, managing aria-activedescendant, and replacing text cleanly without breaking undo history. Per decision-91, InlineAutocomplete uses compound parts matching Autocomplete/Combobox (not a React data-prop API) so it works both in server HTML with zero hydration and in async islands.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 InlineAutocomplete compound primitive (Root, Input, Textarea, Popup, List, Group, GroupLabel, Item, Empty, Status) supports configurable triggers on Root (e.g. @, /, $), optional trigger prop on List/Group for static multi-trigger SSR filtering, and onTriggerChange/onQueryChange + filter="none" for async islands
- [x] #2 Anchors its top-layer popup near the active caret position using @lumiose/ui placement logic, intercepts Arrow/Enter/Tab/Escape only while open, manages aria-expanded/aria-controls/aria-activedescendant, replaces <trigger><query> with item.value plus trailing space (insertSpace default true) with preventDefault()-capable onItemSelect, and keeps bind:value and input events in sync
- [x] #3 Consumes the shared selectable-item and popup styling contract from TASK-627 so items visually match Select, Combobox, and Command
- [x] #4 Exported from @lumiose/ui and @lumiose/ui/inline-autocomplete (<lu-inline-autocomplete>, .lu-inline-autocomplete), with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 089aaaba (cherry-picked from 90441c0b; cleanly resolved index.ts, styles.css, and default.css conflicts, fixed 'myself' -> 'yourself' typo in inline-autocomplete.md:59, and regenerated llms.txt/llms-full.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (116/116 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/inline-autocomplete.e2e.ts (9/9 passed, incl. forced-colors Highlight fill).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added InlineAutocomplete primitive (Root, Input, Textarea, Popup, List, Group, GroupLabel, Item, Empty, Status) with configurable triggers, static multi-trigger SSR filtering, async island trigger/query callbacks with filter=none, caret-rect anchoring via @lumiose/ui placement, open-only keyboard arbitration, aria-expanded/controls/activedescendant, undo-safe insertion with insertSpace and cancelable onItemSelect, TASK-627 shared selectable-item styling, exports, docs, /ui gallery demo, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
