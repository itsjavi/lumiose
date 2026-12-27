---
id: TASK-636
title: Add InlineAutocomplete primitive for @, /, and $ inline text triggers
status: To Do
assignee: []
created_date: '2026-12-27T03:47:58Z'
updated_date: '2026-12-27T04:18:45Z'
field_updated_at:
  content: '2026-12-27T04:18:45.218Z'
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
priority: high
type: feature
ordinal: 628000
workflow_history:
  - at: '2026-12-27T03:48:01Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Triggering a contextual picker while typing (such as @mentions, /commands or /skills, and $variables) is hard to build accessibly: measuring caret coordinates in a <textarea> or <input>, anchoring a top-layer popup to the caret, arbitrating keyboard navigation only while open, managing aria-activedescendant, and replacing text cleanly without breaking undo history. Per decision-91, InlineAutocomplete uses compound parts matching Autocomplete/Combobox (not a React data-prop API) so it works both in server HTML with zero hydration and in async islands.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 InlineAutocomplete compound primitive (Root, Input, Textarea, Popup, List, Group, GroupLabel, Item, Empty, Status) supports configurable triggers on Root (e.g. @, /, $), optional trigger prop on List/Group for static multi-trigger SSR filtering, and onTriggerChange/onQueryChange + filter="none" for async islands
- [ ] #2 Anchors its top-layer popup near the active caret position using @lumiose/ui placement logic, intercepts Arrow/Enter/Tab/Escape only while open, manages aria-expanded/aria-controls/aria-activedescendant, replaces <trigger><query> with item.value plus trailing space (insertSpace default true) with preventDefault()-capable onItemSelect, and keeps bind:value and input events in sync
- [ ] #3 Consumes the shared selectable-item and popup styling contract from TASK-627 so items visually match Select, Combobox, and Command
- [ ] #4 Exported from @lumiose/ui and @lumiose/ui/inline-autocomplete (<lu-inline-autocomplete>, .lu-inline-autocomplete), with docs page, /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
