---
id: decision-112
title: >-
  Parts take a render prop: tag or function on generic parts, function on button
  and link parts
date: '2027-01-01T13:19:29Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-109 gave only title parts a `render` prop. The user asked for Base UI's composability: Base UI takes `render` on every part that owns an element (doc-18 counts 162 across 21 components). doc-18 maps the 264 @lumiose/ui parts against Lumiose's constraints: JSX is already a DOM node or server HTML when written, so elements can't be cloned; functions can't cross island boundaries; server-rendered parts never re-render; many parts depend on a native element or are `lu-*` hosts their scripts upgrade.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Approved by the user on 2027-01-01, from doc-18's proposal:

- **A, tag or function (117 parts):** generic parts take `render="tag"` (a suitable HTML tag, typed per part) or `render={(props) => JSX.Element}`: titles, descriptions, popups, lists, items, groups, icons, indicators, panels, and Tooltip.Trigger (so a link can have a tooltip, TASK-544).
- **B, function only (55 parts):** button and link parts (Button, Dialog, Popover and Menu triggers, Close, menu items, link items) take `render={(props) => JSX.Element}` returning the native `<button>` or `<a>` with every prop forwarded, such as a design-system Button or a router Link.
- **`nativeButton={false}`** on B button parts lets the function return another element. The part's script then supplies the button role, focus, Enter and Space activation and disabled handling; such a trigger needs JavaScript, since `commandfor` only works on a real `<button>`.
- **C, fixed (118 parts):** `lu-*` upgrade hosts, native controls (`input`, `label`, `output`), `<dialog>`, `<details>`/`<summary>`, the `<select>` subtree and context-only roots keep their element.
- **Props only:** the callback receives the prepared props, with no state argument. State is styled through the `data-*`, ARIA and pseudo-class selectors the parts expose; islands use their own signals.
- **Sharing a trigger:** one action plus a tooltip (a Dialog, Menu or Popover trigger, or a Toggle, that is also a Tooltip.Trigger). Two popup actions on one control are not supported.
- An element value (`render={<h2 />}`) is a type error. Default elements stay as they are; Accordion.Header keeps honouring `aria-level`. Themed copy-in components forward the same contract.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
The UI package needs a shared merge for render (defaults, then author props, then required wiring; class arrays and style merged; handlers chained; refs and attachments combined; content props such as innerHTML stripped), tag-literal typing, and script and CSS lookups that no longer assume a tag. Before shared triggers ship, Tooltip and Menu must combine anchor-name values and Tooltip and hover Popover must stop sharing delay attributes; the slider script must not look for a div. Server pages pay no client JS for render; islands pay roughly 0.5-1.5 kB of shared merge code plus a little per used part (doc-18 estimates, to be measured).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Title parts only (decision-109): too narrow. Function-only render on native controls too: closer to Base UI, but a callback that drops a prop silently breaks submission, reset or validity. A state argument: a stale snapshot on server pages. Deferring nativeButton: keeps every trigger working without JS, but no div or link triggers. The full Tooltip + Dialog + Menu chain: needs script-only opening.
<!-- SECTION:ALTERNATIVES:END -->

