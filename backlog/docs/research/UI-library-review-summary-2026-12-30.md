---
id: doc-15
title: UI library review summary (2026-12-30)
created_date: '2026-12-30T13:20:52Z'
labels:
  - research
  - ui
---
Both reviewers say **don't drop the custom elements**. They agree the cognitive load you're feeling is real, but it comes from elsewhere. Both also found accessibility bugs that the current tests miss, and both found the agent tooling gives wrong information.

Full reports:
- [doc-13: UI library review by Claude Opus 5.5](UI-library-review-by-Claude-Opus-5.5-2026-12-30.md)
- [doc-14: UI library review by gpt-6.3-astra](UI-library-review-by-gpt-6.3-astra-2026-12-30.md)

| Area | Opus 5.5 | gpt-6.3-astra |
|---|---:|---:|
| Developer experience | 6 | 7 |
| AI agent readiness | 5 | 5 |
| Accessibility and ARIA | 7 | 6 |
| Documentation | 6 | 6 |

Both judged the engineering solid. Native-first rendering, typed parts, `bind:` and form refill without JavaScript all worked well, and every documented prop exists in the types. What lets it down is everything between the components and the people or agents using them.

## Custom elements

Neither reviewer found an app author writing a `<lu-*>` tag: Codex checked 109 demo files and Opus built 3 screens, with zero hits. `<Tabs.Root>` renders `<lu-tabs>` for you. Removing the elements would cost real things and simplify nothing you write:
- form participation (Combobox uses the browser's custom form-control API for its value, validity and reset);
- the property bridge islands use to drive the element;
- the browser's connect/disconnect lifecycle, which you'd rebuild by hand.

Making everything an island instead adds about 11 kB of loader plus hydration, and gives up working before JavaScript loads.

What actually makes it hard to keep in your head:
1. **Theme classes added by hand, on a different part each time.** One settings form with four fields needed 14 `class="lu-…"` attributes. The class goes on the Root for Tabs and Select, on the Popup for Dialog, Menu and Popover, or on every child for Radio, Toggle and Toast. Forget one and the widget silently looks unstyled.
2. **Styles that exist only as classes**: `lu-card`, `lu-badge`, `lu-kbd`, `lu-table`, `lu-skeleton`. They aren't in the README, the MCP tool or `lumiose docs`, and `lu-table` needs ARIA you copy in by hand.
3. **The same name meaning different things.** `<lu-menu>` is a tag on the Root, while `.lu-menu` is a class on the Popup. `lu-field` and `lu-input-group` look like elements but aren't registered.
4. **The tags leak.** Each component adds its `lu-*` tag to `JSX.IntrinsicElements`, so autocomplete offers tags you should never write (e.g. `packages/ui/src/menu/menu.tsx:27`). Docs also describe styling through tag selectors.

Changes they propose, all of which change public API and so need your yes:
- Importing the theme styles each part automatically, so there are no hand-applied classes. This reopens decision-62, which rejected a part attribute.
- Typed `variant` props instead of `data-variant`, which currently accepts typos silently.
- Thin components for the class-only styles (`Card`, `Badge`, `Kbd`, `Table`, …), or at least a "Patterns" page.
- Hiding the tags from autocomplete and the docs, with one "How it works" page for the element API.
- `lumiose check` catching parts passed into an island and missing core CSS.

## Findings

### Accessibility
The ui-e2e test pages pass axe, but the bugs show up when components are combined. Codex found most of these by probing combinations instead of the test pages.
- **Setting an `id` on a Field's control disconnects its label** (Codex). I confirmed this: the label always points at `${field.id}-control` (`packages/ui/src/field/field.tsx:456`), but the control uses your `id` first (`packages/ui/src/field/context.ts:160`). It affects Input, Select, DateField and ColorField.
- A required field in an inactive tab blocks submit, with the error hidden in that tab (Codex).
- In a Toolbar, the arrow keys stay stuck inside an email input, so the buttons next to it can't be reached by arrow keys (Codex).
- Marquee can pause with the focused link scrolled out of view, and it has no lasting pause control (Codex).
- Splitter can only be dragged to an arbitrary size, with no tap alternative, which WCAG 2.5.7 requires (Codex).
- **Editable's preview is a focusable `<span>` with no role** (Opus). I confirmed this at `packages/ui/src/editable/editable.tsx:384`.
- A `<textarea role="combobox">` in InlineAutocomplete breaks multi-line semantics (both).
- A disabled Toolbar checkbox still toggles (Codex).
- Disabled Command links navigate without JavaScript (Codex).
- AngleSlider can produce an invalid value for some steps (Codex).
- **The README's "every component meets WCAG 2.2 AA" claim isn't backed by evidence** (both). The screen-reader pass in TASK-361 has been parked since before 0.1.0.

### Developer experience
- **Your own `on:input` handlers are silently replaced by the component's** (Codex). I confirmed it in Input (`packages/ui/src/input/input.tsx:66`); Codex found the same pattern in Switch, Select and Dialog.
- **Two naming systems** (Opus). I confirmed `onValueCommitted` on four components against `onValueCommit` on Editable, and `loopFocus` against `loop`. Opus also found `closeOnClick` against `closeOnSelect`. These are cheap to fix now and breaking changes after 1.0.
- A wrong callback type is reported as LUM4002 "island prop is not serializable", even with no `client:` directive (Opus).
- The island-boundary mistake passes `lumiose check` and fails only when the page renders (both).
- In dark mode the theme switches the color scheme but never paints `body` (Opus).
- `FormValues` isn't exported from the root import (Codex).
- `Dialog.Popup` silently replaces your `id` with its own (Opus).

### Agent readiness
- **The MCP `ui_components` tool returns invented APIs** (both). Examples: `Button.Button`, `Tabs.List.value` with type `both`, Combobox placement props filed under Item, and NumberField missing seven props. Its docs test only checks that entries exist, not that they're right.
- Called without a name, the tool returns 258 KB, about 65k tokens. `llms-full.txt` is 673 KB.
- The `lumiose-ui` skill:
  - leaves out the island-boundary rule;
  - says nothing about the class-only styles or forms;
  - triggers only on popup-type components;
  - contradicts the README on setting `id`s;
  - wrongly says every component works on a server page without an island (both).
- Proposed fix: generate the catalog from the TypeScript exports, and fail CI when it disagrees with them.

### Docs
- **Props are accurate.** Opus compared every documented prop on all 57 pages against the types, and they all exist.
- **Some facts have drifted**:
  - Script sizes are 17–87% higher than documented.
  - `select.md` says Safari 26 where it should say Safari 27.
  - The theming class table is missing `lu-splitter`, `lu-file-upload`, `lu-password-field` and `lu-input-group`.
  - The README index leaves out InputGroup, PasswordField and Splitter.
- **Readability falls short of `apps/web/CONTRIBUTING.md`** (both):
  - The first runnable example sits around line 75.
  - The median page is about 1,100 words, against the guide's ~600.
  - Summaries run about 61 words.
  - Implementation detail is everywhere.
  - The component-page template and the writing guide contradict each other, so one has to give way.
- **A merge conflict was committed** (both). I confirmed `<<<<<<<` markers in the header comment of `packages/ui/src/themes/default.css:110-116`. They don't break the CSS but they ship in `dist`.

## What neither checked
Firefox, shipping Safari, touch devices and screen readers. All browser testing was in Chromium.

## Other things worth reviewing
- **A screen-reader pass**, starting with Editable, InlineAutocomplete, Steps, Marquee and Toast.
- **Firefox and shipping Safari**, especially the anchor-positioning and select fallbacks.
- **A naming pass before 1.0.**
- **Generating doc facts** (sizes, the class table, browser versions) instead of writing them by hand.
- **A test kit for app authors.**
- **One app-wide language setting** instead of `lang` on every instance.
- **Splitting the 126 KB theme** into per-component files.
- **`link:` and monorepo installs**, which Opus suspects can build pages with no scripts and only a warning.
- **Form `values`**: refilling from a whole `FormData` serializes every field into the HTML. It belongs in the pre-minor security review.

Both reviewers noticed the uncommitted changes under `examples/ui-e2e/` and left them alone. Neither made any tracked edits.

Should I record these findings as backlog tasks, and put the theme-hooks proposal and the naming pass on their tasks as questions for you?
