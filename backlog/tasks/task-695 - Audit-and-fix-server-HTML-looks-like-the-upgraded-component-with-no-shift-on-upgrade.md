---
id: TASK-695
title: >-
  Audit and fix: server HTML looks like the upgraded component, with no shift on
  upgrade
status: To Do
assignee: []
created_date: '2026-12-31T13:30:40Z'
labels:
  - ui
  - a11y
  - css
  - test
milestone: m-19
dependencies: []
documentation:
  - doc-16
decisions:
  - decision-107
priority: high
type: task
ordinal: 688000
workflow_history:
  - at: '2026-12-31T13:30:43Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-107 (user, 2026-12-31): with JavaScript disabled, a component should look like its initial state with JavaScript enabled, and loading the script must not shift the layout or swap styles. Known cases: AngleSlider (a plain number input without JavaScript, a dial with it), ColorField and DateField (native inputs until defined), parts hidden until defined that appear on upgrade (Steps triggers, Clipboard, the Editable preview), Combobox's label filled in on load (TASK-685). Others are likely.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An e2e check covers every component fixture page in light and dark: the render with JavaScript disabled matches the initial render after upgrade within a stated tolerance, and the upgrade records no layout shift
- [ ] #2 Every mismatch is fixed, or listed on this task with a proposed fix and a question where the fix changes behaviour or public API
- [ ] #3 AngleSlider renders its dial at its value on the server and stays usable without JavaScript
- [ ] #4 packages/ui/DESIGN.md states the rule, and each component page's Without JavaScript section matches
<!-- AC:END -->
