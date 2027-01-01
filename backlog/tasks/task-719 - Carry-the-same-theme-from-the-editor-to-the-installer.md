---
id: TASK-719
title: Carry the same theme from the editor to the installer
status: To Do
assignee: []
created_date: '2027-01-01T13:05:57Z'
labels:
  - web
  - cli
  - ui
milestone: m-20
dependencies:
  - TASK-705
  - TASK-714
references:
  - apps/web/src/playground/share.ts
  - packages/ui/themed/tokens.css
  - packages/create/src/ui-version.ts
  - packages/cli/src/ui/index.ts
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-87
  - decision-106
  - decision-110
type: task
ordinal: 713000
workflow_history:
  - at: '2027-01-01T13:06:00Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor, scaffolder and existing-app command need to agree on a theme even if they ship at different times. A blue preset with a hand-edited dark hover colour and a different heading font is a useful test. Follow the transport and compatibility choices approved in TASK-714.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Round-trip the default, the blue preset and a fully customized example. Preserve both palettes, linked and explicit values as agreed, type roles, corner shape, radius, elevation, backdrop and motion settings. Preserve enough information to reproduce an older supported selection.
- [ ] #2 Check browser and CLI agreement for the same examples. The resulting app CSS follows the system colour scheme and explicit mode changes. Repeated generation from the same input produces the same output.
- [ ] #3 Validate versions, size limits, colour values, family identifiers and bounded effect settings before project writes. Theme data cannot supply executable text, arbitrary imports, package names, network targets or paths.
- [ ] #4 Cover incomplete, oversized, malformed and unsupported input. Document compatibility and error recovery in the affected guides after approval.
<!-- AC:END -->
