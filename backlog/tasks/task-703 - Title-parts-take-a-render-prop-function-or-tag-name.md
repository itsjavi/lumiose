---
id: TASK-703
title: Title parts take a render prop (function or tag name)
status: To Do
assignee: []
created_date: '2027-01-01T12:54:06Z'
labels:
  - ui
  - dx
  - a11y
dependencies: []
references:
  - https://base-ui.com/react/handbook/composition
decisions:
  - decision-109
priority: medium
type: feature
ordinal: 697000
workflow_history:
  - at: '2027-01-01T12:54:09Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Build decision-109. Every part that renders a heading takes `render`: a function `(props) => JSX.Element` called with the part's merged props (ids, ARIA wiring, class, children), or a tag name (`render="h2"`). Default tags are unchanged.

Parts: Dialog.Title, Drawer.Title, Popover.Title, Toast.Title, Accordion.Header (keeps aria-level working), and the themed copy-in Card.Title and Empty.Title (TASK-697). Check the other components for heading parts this list misses.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each title part renders its default tag, a tag given by render="hN", or what render's function returns, with the part's ids, ARIA and class applied in all three cases
- [ ] #2 Server HTML, hydration and the no-JS output match for each form, with tests per part
- [ ] #3 Passing an element (render={<h2 />}) is a type error, covered by a types test
- [ ] #4 Each component page documents render, and the themed Card and Empty examples show changing the heading level
<!-- AC:END -->
