---
id: TASK-624
title: Review compiler install fallback on non-native platforms (decision-67)
status: To Do
assignee: []
created_date: '2026-12-26T00:54:29Z'
updated_date: '2026-12-26T00:55:14Z'
field_updated_at:
  content: '2026-12-26T00:55:14.586Z'
labels: []
dependencies: []
priority: low
ordinal: 616000
workflow_history:
  - at: '2026-12-26T00:54:32Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Restored from archived doc-10 (P12, TASK-289). The WebAssembly compiler package declares cpu: [wasm32], so platforms without a native binary (Windows on Arm, FreeBSD, WebContainers) must opt in to wasm32. Decide whether to keep decision-67 as is or add a native win32-arm64-msvc CI build.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-26T00:55:14Z

> Keep decision-67 (wasm32 opt-in on non-native platforms), or add a native win32-arm64-msvc CI build?
<!-- SECTION:QUESTIONS:END -->
