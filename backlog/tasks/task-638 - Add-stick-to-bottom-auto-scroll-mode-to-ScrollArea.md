---
id: TASK-638
title: Add stick-to-bottom auto-scroll mode to ScrollArea
status: To Do
assignee: []
created_date: '2026-12-27T03:48:03Z'
updated_date: '2026-12-27T04:18:45Z'
field_updated_at:
  content: '2026-12-27T04:18:45.756Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: medium
type: enhancement
ordinal: 630000
workflow_history:
  - at: '2026-12-27T03:48:06Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Streaming AI chats, live logs, and activity feeds all need the same subtle scroll behavior: stay pinned to the bottom as content grows, immediately yield control when the user scrolls up, expose state to render a "Jump to latest" button, and re-engage once back at the bottom. Adding this as an opt-in ScrollArea capability solves the hardest behavioral piece of chat boxes without shipping opinionated chat UI.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 ScrollArea.Root supports opt-in stickToBottom, stickThreshold, and onAtBottomChange: follows appended or resized content automatically, pauses immediately when the user scrolls up, and resumes when scrolled back within threshold or via ScrollArea.JumpToBottom (or invoker command="--scroll-to-bottom")
- [ ] #2 Exposes sticky state via data-at-bottom on <lu-scroll-area> so apps can show or hide ScrollArea.JumpToBottom cleanly without layout jump
- [ ] #3 Respects prefers-reduced-motion, works with dynamically streaming content and ResizeObserver without fighting manual wheel/touch/keyboard scrolling
- [ ] #4 Documented in packages/ui/docs/scroll-area.md with a live streaming demo, llms.txt regenerated, and covered by unit and e2e tests
<!-- AC:END -->
