---
superseded_by: decision-112
updated_date: '2027-01-01T13:19:29Z'
id: decision-109
title: 'Title parts take a render prop: a function or a tag name'
date: '2027-01-01T12:54:01Z'
status: superseded
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Every @lumiose/ui part that renders a heading hardcodes its tag: Dialog, Drawer, Popover and Toast titles are <h2>; the themed Card.Title and Accordion.Header are <h3> (Accordion documents aria-level as a workaround). Authors can't fit a title into their page's heading outline, or render it as a non-heading, without editing source. The user asked for Base UI's render prop (https://base-ui.com/react/handbook/composition). Base UI's element form, render={<h2 />}, clones a React element; Lumiose JSX creates the DOM node or server HTML when it is written, so there is no element object to clone.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Every title part takes a `render` prop, approved by the user on 2027-01-01:

- a function, `render={(props) => <h2 {...props} />}` (or a component such as a router Link), called with the part's props (ids, ARIA, class, children) merged with the author's;
- or a tag name, `render="h2"`, the shorthand for changing the tag.

An element (`render={<h2 />}`) is a type error. The default tags stay as they are (Dialog, Drawer, Popover and Toast titles `<h2>`, Card.Title, Empty.Title and Accordion.Header `<h3>`). Applies to the headless title parts and the themed copy-in ones. Accordion keeps honouring `aria-level`.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
One convention for choosing a part's element, built on <Dynamic> for tag names and a plain call for functions, with no cost when render is unset. Extending it to other parts (TASK-544, Tooltip.Trigger as a link) is a later API decision that can reuse the same shape. Base UI users must use the function form instead of an element.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
An as prop (as="h2"): shorter, but not Base UI's name. A level prop: headings only, no way to render a div. aria-level as Accordion does: no new API, but the DOM tag and the announced level disagree. Base UI's element form: not implementable without compiler special-casing.
<!-- SECTION:ALTERNATIVES:END -->

