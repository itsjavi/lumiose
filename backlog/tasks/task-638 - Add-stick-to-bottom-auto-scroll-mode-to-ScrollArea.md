---
id: TASK-638
title: Add stick-to-bottom auto-scroll mode to ScrollArea
status: Done
assignee: []
created_date: '2026-12-27T03:48:03Z'
updated_date: '2026-12-27T06:54:16Z'
field_updated_at:
  content: '2026-12-27T06:54:16.413Z'
  status: '2026-12-27T06:54:16.413Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/scroll-area/scroll-area.tsx
  - packages/ui/src/scroll-area/scroll-area.script.ts
  - packages/ui/src/scroll-area/scroll-area.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/index.ts
  - packages/ui/docs/scroll-area.md
priority: medium
type: enhancement
ordinal: 630000
workflow_history:
  - at: '2026-12-27T03:48:06Z'
    status: To Do
  - at: '2026-12-27T06:54:16Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Streaming AI chats, live logs, and activity feeds all need the same subtle scroll behavior: stay pinned to the bottom as content grows, immediately yield control when the user scrolls up, expose state to render a "Jump to latest" button, and re-engage once back at the bottom. Adding this as an opt-in ScrollArea capability solves the hardest behavioral piece of chat boxes without shipping opinionated chat UI.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 ScrollArea.Root supports opt-in stickToBottom, stickThreshold, and onAtBottomChange: follows appended or resized content automatically, pauses immediately when the user scrolls up, and resumes when scrolled back within threshold or via ScrollArea.JumpToBottom (or invoker command="--scroll-to-bottom")
- [x] #2 Exposes sticky state via data-at-bottom on <lu-scroll-area> so apps can show or hide ScrollArea.JumpToBottom cleanly without layout jump
- [x] #3 Respects prefers-reduced-motion, works with dynamically streaming content and ResizeObserver without fighting manual wheel/touch/keyboard scrolling
- [x] #4 Documented in packages/ui/docs/scroll-area.md with a live streaming demo, llms.txt regenerated, and covered by unit and e2e tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commits 2ded9352 + 4dec540f (cherry-picked from 54c8c068 + 9390fd65) + 136af56b (regenerated llms-full.txt and scroll-area-2.tsx demo). Verified with pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (111/111 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/scroll-area.e2e.ts (15/15 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Extended ScrollArea with opt-in stickToBottom, stickThreshold, and onAtBottomChange, MutationObserver/ResizeObserver following that pauses immediately on manual wheel/touch/keyboard/scrollbar scroll up, data-at-bottom attribute on <lu-scroll-area>, ScrollArea.JumpToBottom button with invoker command=--scroll-to-bottom and disabled click fallback guard, prefers-reduced-motion compliance, flat decision-90 default.css styling without shadows, live StreamingFeed doc demo, llms.txt, unit tests, and Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
