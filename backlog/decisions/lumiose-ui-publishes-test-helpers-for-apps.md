---
id: decision-105
title: '@lumiose/ui publishes test helpers for apps'
date: '2026-12-30T23:31:43Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Apps get no testing help for @lumiose/ui. The internal e2e helpers (TASK-361: axe tag sets, focus and geometry checks) aren't published, so app authors and agents work out on their own how to open a menu, pick an option or check names and focus (doc-13, doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30. Publish helpers: a test entry or package with locators and actions (such as `openMenu` and `chooseOption`) and the accessibility checks. Its name, shape and test-runner dependency are proposed on the task and approved before they are built.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The helpers get their own docs page, and the `lumiose-ui` skill points to it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- A docs recipe only. Rejected.
- Nothing before 1.0. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

