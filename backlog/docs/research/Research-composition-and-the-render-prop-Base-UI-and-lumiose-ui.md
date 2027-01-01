---
id: doc-18
title: 'Research: composition and the render prop, Base UI and @lumiose/ui'
created_date: '2027-01-01T13:10:17Z'
labels:
  - research
  - ui
---
# Composition and the render prop in Base UI and @lumiose/ui

> **Proposal only.** Let authors choose the element on 117 parts and supply their own button or link on 55 more. Keep 118 parts fixed. [Decision-109](../../decisions/Title-parts-take-a-render-prop-a-function-or-a-tag-name.md) covers titles so far.

## Start with a link that has a tooltip

[Task 544](../../tasks/task-544%20-%20Proposal-a-tooltip-on-a-link-Tooltip.Trigger-render-or-as.md) needs one focusable link. Today the trigger always adds a button. Here is the proposed syntax, which this checkout does not yet support.

```tsx
import { Tooltip } from "@lumiose/ui/tooltip";

export function DocsLink() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render="a" href="/docs">
        Docs
      </Tooltip.Trigger>
      <Tooltip.Popup>Read the guide</Tooltip.Popup>
    </Tooltip.Root>
  );
}
```

The link navigates even before the script loads. Its accessible name is “Docs”. The server already connects the description by id. The [tooltip script](../../../packages/ui/src/tooltip/tooltip.script.ts) follows each token in `aria-describedby` to a tooltip popover. It needs no button click to open the tip.

A router component could take the same place with `render={(p) => <Link {...p} href="/docs" />}`. It must put the props on the anchor. A Toggle or Menu.Trigger could take that place too, keeping its own button. The author gets the existing control with a description, a single focus stop and no nested button.

## Where to offer it

| Proposed scope | Public names | After removing aliases | What the author can do |
| --- | ---: | ---: | --- |
| A · Tag or function | 117 | 104 | Choose suitable HTML or supply a component. Keep the role, relationships, children and interaction. |
| B · Function only | 55 | 46 | Supply a design-system button or router link that forwards to the same native element. |
| C · Fixed | 118 | 114 | Keep the host, native control or required structure. Compose with surrounding parts, children, props and CSS. |
| Total | 290 | 264 | The appendix maps every public name. The counts include titles. |

Start with the approved titles, Tooltip.Trigger, links and buttons. Next cover content, options, groups, icons and indicators. Change tag-dependent CSS and script lookups before offering the remaining A parts. For example, the slider script looks for a div when a pointer lands on its track.

**A.** A flat Combobox.List and its Items could become a `ul` and `li` elements together. Their roles, ids and values drive the script. Keep the list valid when grouping or virtualizing. An icon can render a component, or just take an SVG child where children are supported. Keep decorative indicators hidden from assistive technology. A focusable thumb must still support its role, keys and pointer capture.

**B.** Give Dialog.Trigger a callback that returns the app's Button and spreads the command attributes onto the real button. Use Menu.LinkItem or Command.LinkItem for navigation. Menu.Item relies on button activation, even though the script finds it by role. Menu.LinkItem already handles Space and modified clicks differently. A disabled Pagination.Link must keep its missing `href`. The chosen component must respect that.

**C.** Keep native inputs, labels, outputs and form elements. A wrapper can already pass props to Input, or place a control inside Field.Root. Replacing the control risks breaking submission, reset, validity and focus before upgrade. Keep `dialog`, the disclosure pair and the [select subtree](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element). Keep the actual `lu-*` hosts too. A different tag would lose the definition, lifecycle and properties. A context provider has no element to give away.

## What Base UI offers

[Composition](https://base-ui.com/react/handbook/composition) starts with a custom button. The button spreads the supplied props and forwards the ref to one node. The same mechanism lets Tooltip, Dialog and Menu triggers share a button, changes Accordion.Header to match a heading outline, or picks a Switch.Thumb icon from its checked state.

The [Navigation Menu](https://base-ui.com/react/components/navigation-menu) example uses a framework link for routing. [Tabs](https://base-ui.com/react/components/tabs) shows a link as a tab. Other practical uses include a router link in a menu, a branded trigger throughout an app, a list item in place of a generic option, and a custom selection mark.

### Which parts

I checked the API tables on 21 React reference pages, including Button. The site identified the release as 1.10.0. Across them **162 parts expose all three of `render`, `className` and `style`**. The 14 exceptions below have no replaceable element of their own. Counts exclude hooks, types, managers and handles.

| Reference | With render | Parts without render |
| --- | ---: | --- |
| [Accordion](https://base-ui.com/react/components/accordion) | 5 | None |
| [Dialog](https://base-ui.com/react/components/dialog) | 8 | Root |
| [Popover](https://base-ui.com/react/components/popover) | 10 | Root |
| [Menu](https://base-ui.com/react/components/menu) | 22 | Root, SubmenuRoot, FilterProvider |
| [Tooltip](https://base-ui.com/react/components/tooltip) | 6 | Root, Provider |
| [Select](https://base-ui.com/react/components/select) | 21 | Root, FilterProvider |
| [Combobox](https://base-ui.com/react/components/combobox) | 23 | Root, Value, Collection |
| [Tabs](https://base-ui.com/react/components/tabs) | 5 | None |
| [Checkbox](https://base-ui.com/react/components/checkbox), [Switch](https://base-ui.com/react/components/switch) | 2 each | None |
| [Slider](https://base-ui.com/react/components/slider) | 7 | None |
| [Field](https://base-ui.com/react/components/field) | 6 | Validity |
| [Form](https://base-ui.com/react/components/form), [Button](https://base-ui.com/react/components/button), [Separator](https://base-ui.com/react/components/separator) | 1 each | None |
| [Toolbar](https://base-ui.com/react/components/toolbar) | 6 | None |
| [Navigation Menu](https://base-ui.com/react/components/navigation-menu) | 13 | None |
| [Toast](https://base-ui.com/react/components/toast) | 10 | Provider |
| [Avatar](https://base-ui.com/react/components/avatar) | 3 | None |
| [Progress](https://base-ui.com/react/components/progress), [Meter](https://base-ui.com/react/components/meter) | 5 each | None |

Portal renders a container and accepts `render`. Backdrop accepts it wherever present. So do positioners, arrows, icons and indicators. Select.Value owns a span. Combobox.Value just produces content. A function child on a provider, collection or validity reader serves a different purpose.

### What gets merged

[useRender](https://base-ui.com/react/utils/use-render) gives custom components the same mechanism. It takes a default tag, props, refs and optional state, with a mapping to data attributes. The author supplies a React element such as `render={<h2 />}` or a function such as `render={(props, state) => <span {...props} />}`. Base UI has no tag-string shorthand.

| Input | Result |
| --- | --- |
| React element | Base UI clones it. The element wins ordinary collisions such as id and title. Each part still reads its own component options such as disabled. |
| Function `(props, state) => element` | Receives prepared element props including ref. The author controls where they go and must merge any additions. It can replace children. |
| [mergeProps](https://base-ui.com/react/utils/merge-props) | Later objects win. Class strings concatenate rightmost first. Style objects merge by key, rightmost wins. A function source receives the accumulated props and returns their replacement. |
| Handlers | Rightmost first. On synthetic events, `preventBaseUIHandler()` skips later handlers independently of browser default and bubbling. Ordinary callback values lack that mechanism. |
| Refs | The utility alone keeps the last ref. Element composition combines refs, and useRender can take an array of refs. |

The state is specific to the part and changes with React renders. Dialog.Trigger has `open` for that trigger and `disabled`. Tooltip.Trigger has only `open`. Tooltip.Popup adds side, alignment, transition status and timing information. Combobox.Item has selected, highlighted and disabled flags. Checkbox adds indeterminate and field state. Slider exposes values, bounds, drag state and active thumb index. Dialog.Portal has an empty state. [Styling](https://base-ui.com/react/handbook/styling) also accepts functions from this state to a class string or style object. Data attributes and CSS variables work without callbacks.

### When the element matters

[Button](https://base-ui.com/react/components/button) and most action triggers assume a native button. `nativeButton={false}` tells Base UI before hydration to omit the button type and supply button semantics, focus and disabled handling. The [button hook](https://unpkg.com/@base-ui/react@1.10.0/internals/use-button/useButton.mjs) handles Enter on keydown and Space on keyup for a standalone non-native control. Composite items handle Space on keydown. An anchor with a destination retains browser Enter activation. The widget may set a more specific role. A plain navigation link should keep link semantics.

Menu.Item, Select.Item, Combobox.Item and the Checkbox and Switch roots default this flag to false. Tooltip.Trigger has no such flag. Field.Label has a similar `nativeLabel` switch to avoid label activation on button controls. Rendering a different tag does not automatically implement the original element's browser behaviour.

| Base UI part | What the override actually reaches |
| --- | --- |
| Checkbox.Root, Switch.Root | The visible span. A sibling hidden input still participates in forms. The docs show wrapping the visible button in a label via a callback to keep the hidden input outside. |
| Slider.Thumb | The outer div. Its nested range input needs its place in the children. |
| Select, Combobox | Root provides no replaceable wrapper. Internal form inputs have separate refs. The public text Input, Trigger and option parts can compose. |
| Field.Control, Form, Avatar.Image | An input, form or image by default. Keep the relevant value, focus, submit or loading APIs. |
| Dialog.Popup, Progress.Track, Meter.Track | These default to divs. Lumiose depends on a real modal dialog, progress and meter respectively. |

## How Lumiose changes the design

### Rendering and types

The [client compiler](../../../crates/lumiose_compiler/src/codegen/client/element.rs) emits DOM templates and bindings. The [server compiler](../../../crates/lumiose_compiler/src/codegen/client/ssr.rs) emits HTML and insertions. Evaluation can be lazy, but once evaluated the result is renderable output. There is no reusable React element description. Cloning a DOM node would miss bindings, listeners and ownership, and the server has no node.

A compiler could lower a literal `render={<h2 />}` to a callback before JSX lowering. It would have to recognize aliases and wrappers, distinguish unrelated props called render, define spread precedence and evaluation order, and align server, client, type checking and editor diagnostics. A stored JSX value would still fail. Keep the [approved forms](../../decisions/Title-parts-take-a-render-prop-a-function-or-a-tag-name.md) and reject element values. In particular, keep `render="h2"` and `render={(p) => <h2 {...p} />}` equivalent. Preserve Accordion.Header’s `aria-level` override.

Use [Dynamic](../../../packages/lumiose/docs/reference/components.md#dynamic) for known HTML tag names. Keep the existing compiled path when omitted. Call the callback with prepared props. Scope tag choices by what each part can contain. Infer attributes, event targets and ref types from a tag literal. For a callback on a flexible trigger, expose only safe shared props and let the returned component supply its own tag-specific attributes. Keep the native types for B. Strip button-only defaults on a tooltip link. Never pass `render` down as a DOM attribute.

[JSX.Element](../../../packages/lumiose/src/contract/client.ts) also admits arrays, text and empty results. TypeScript cannot prove that a callback returns one button or forwards every prop. Document that obligation and test the resulting elements. A development ref check can catch a wrong tag in an island when forwarded. It cannot catch a missing ref on a server page.

> **Trust boundary.** [Dynamic](../../../packages/lumiose/docs/concepts/security.md) treats content props as written. Limit the tag set, remove `component`, `innerHTML`, `textContent` and `srcdoc` from forwarded bags, and keep Toast.Action's payload allowlist. Only trusted author code should choose a tag or function.

### One element needs one set of props

The compiler uses [client mergeProps](../../../packages/lumiose/src/dom/component.ts) and its [server counterpart](../../../packages/lumiose/src/server/ssr.ts). They copy descriptors so getters stay live. The key set is fixed at creation. The last source containing a key wins, even with `undefined`. Ordinary object spread reads getters immediately. The helper has no special merge for events, refs, class or style.

| Concern | Proposed rule for the part and the forwarding component |
| --- | --- |
| Defaults and wiring | Start with defaults, then author props, then required wiring. Resolve supported custom ids before deriving references. Combine description id tokens. Keep roles, command targets, scope markers and state attributes. Consume component-only options once. |
| Children | Preserve lazy children and evaluate them once. [JSX spreads](../../../packages/lumiose/docs/reference/jsx.md) supply children to an empty element. Written children win. Dialog.Popup pre-renders children for title registration. Combobox.Item reads the rendered selection label. Preserve both orders. |
| Class and style | Use Lumiose `class` arrays, including nested arrays or flag records. Merge kebab-case style objects by property. For strings preserve declaration order as [withStyle](../../../packages/ui/src/placement/placement.ts) does. Author visual styles win. Reserve required placement values. |
| Events | A [spread](../../../packages/lumiose/src/dom/spread.ts) installs batched native listeners for `onX` and `on:x`. A duplicate key overwrites. Compose collisions with [chained](../../../packages/ui/src/batched.ts), keeping the latest caller first, then internal synchronization even on error. Keep existing cancelable events and their defaultPrevented checks. Avoid registering both spellings twice. |
| Ref and attach | Call both internal and forwarded refs on the same node. Combine attachment lists and keep cleanup. A written attach beside a spread already runs independently. Server refs and attachments do no DOM work. |

Keep this logic inside UI. The callback still has to forward the result. A plain `<button {...p} onClick={save} />` can overwrite an incoming handler. A wrapper that consumes its own `disabled`, `class` or `data-variant` must preserve the part's wiring too.

### Sharing a trigger

Tooltip with Toggle or Dialog.Trigger has one activation owner. Tooltip with Menu.Trigger has an extra problem. Both set `anchor-name`, and [withStyle](../../../packages/ui/src/placement/placement.ts) currently lets one overwrite the other. Combine generated names into one [comma-separated declaration](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/anchor-name). Update [anchorOf](../../../packages/ui/src/placement/place.ts) too. It compares the whole declaration with a single name. Test fallback placement, strict CSP and scroll hiding. Tooltip and hover Popover also share delay attributes. Separate those hooks before supporting that pair.

Do not promise the handbook's full Tooltip + Dialog + Menu chain. Dialog and Menu both need the same click and different popup semantics. A [native invoker](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) cannot express two independent opening actions with one target. Prefer one action plus a description. Open a dialog from a menu item when that is the intended sequence.

### Server pages, islands and state

[UI parts](../../../packages/ui/docs/how-it-works.md) run during server rendering and can also run within an island. None of these components creates an island just to run its script. A `?client` module upgrades existing HTML once per page. It never evaluates an author's server callback.

- A callback works within a server tree or inside an island module. [Island props](../../../packages/lumiose/docs/concepts/islands.md) must serialize. A tag string can cross. A function cannot (LUM4002). Define it inside the island or pass already rendered server children through a slot.
- [Virtual rows](../../../packages/ui/src/virtualizer/virtual.tsx) start on the server and update in an island. So do managed toast lists when used interactively. A static Toast.Root needs no manager. Standalone Toggle interaction needs an island. ToggleGroup supplies its own script.
- Scripts create Combobox chips, FileUpload auto-list rows, private live/status nodes and Marquee copies. They cannot rerun a renderer for those nodes. Offer custom file rows through explicit Item children in an island. Keep internally generated markup private.
- A server state argument would be a snapshot. The browser or a script can change `aria-expanded`, `data-highlighted`, `:checked` or `:popover-open` without executing a component again. Prefer these selectors and measured CSS variables. In islands use existing signals, bindings and change events in JSX expressions. A second argument of live getters would need subscriptions and a distinct server contract.

### Cost estimate

These are planning estimates from the shape of the proposed code. No implementation, benchmark or build comparison was run.

| Path | Increment |
| --- | --- |
| Server, default | Aim for one optional-prop test per eligible instance and no new props bag on the common path. Destructuring and generated code may still cost something. No extra wrapper. |
| Server, override | One prepared prop bag, work proportional to prop count, plus a callback or Dynamic dispatch. Any new part markers add HTML per instance. A bare boolean data marker costs roughly 10–25 bytes. |
| Server page in the browser | Render dispatch adds zero client JS and zero hydration work. Script fixes for anchor lists, delay attributes or slider lookup ship separately with affected components. Allow a few hundred minified bytes for such changes pending measurement. |
| Island JS | Budget roughly 40–120 minified bytes per distinct branch and call site, plus 0.5–1.5 kB once for shared merge logic. Across 150 distinct eligible implementations that is about 6.5–19.5 kB minified if all ship together. Extra compiled JSX branches, Dynamic dependencies and user callbacks are outside this estimate. |
| Hydration | Same initial tag, valid nesting, id order and children on each side. A compiled callback can claim matching nodes. [Dynamic's string path](../../../packages/lumiose/src/dom/public.ts) calls document.createElement and spread. Verify node identity, focus and pre-upgrade state before assuming reuse. A [mismatch](../../../packages/lumiose/src/dom/hydrate.ts) can remount the island. |

[Root check](../../../package.json) runs the [runtime size check](../../../packages/lumiose/scripts/size.ts). Its hard Brotli limits are 10 KiB for typical islands and 15 KiB for the whole client runtime. [UI size](../../../packages/ui/scripts/size.ts) is a separate report, `pnpm --filter @lumiose/ui size`. It splits scripts, island component JS and CSS, excludes Lumiose and counts shared code again in standalone rows. Check a representative island with the framework included too. Minified estimates cannot predict Brotli totals.

## Questions for the maintainer

| Question | Suggested answer |
| --- | --- |
| How far should decision-109 extend? | Use A and B below. Keep C fixed. Include the existing non-heading Alert.Title and Steps.Title in A with unchanged defaults. |
| What should authors write? | One name, `render`. A accepts a suitable HTML tag or `(props) => JSX.Element`. B accepts only the callback. Keep JSX element values out. |
| Should Tooltip.Trigger take links? | Yes, including `render="a"` with typed href and a function forwarding to a router link. Give the default button its type only on the button path. |
| Should actions accept `nativeButton={false}`? | Defer it. Preserve native invokers and use link parts for navigation. Consider linked tabs separately with explicit activation, routing, disabled and keyboard rules. |
| How much nesting? | Support one action plus a tooltip. Fix shared placement and attributes first. Avoid multiple popup actions on one control. |
| State and merging API? | Keep the one-argument callback, attribute styling, internal merge logic and existing event cancellation. Defer public helpers and state-based class/style functions. |
| How should themed copies behave? | Forward the same contract. Keep existing classes by default. Let a custom Tooltip.Trigger supply its own appearance unless the author explicitly requests a button variant. |

Before shipping, check server HTML with scripts off, upgrade before hydration, hydration with prior focus, ref and attachment cleanup, keyboard and modified link clicks, form reset and submission, disabled controls, accessible names, nested placement and theme parity. Follow the [UI design checks](../../../packages/ui/DESIGN.md). No API change is accepted here.

## Appendix · Headless inventory

At `c0990d98`, the [barrel](../../../packages/ui/src/index.ts) exports 58 component names. I counted each callable part once per public path, including standalone components. The 282 exported names ending in Props include two shared types (PlacementProps and VirtualProps). Ten ContextMenu aliases lack separate prop names. That gives 290. Removing 11 Autocomplete, 10 ContextMenu, four Drawer and one Field alias leaves 264. Factories, hooks, test helpers and types add no elements.

Tags in parentheses are today's defaults. `none` means no element. Every `lu-*` tag names a fixed upgrade host. A slash marks alternatives except for `svg/circle`, which means nested elements. Each B button needs native keyboard activation and any existing form and disabled behaviour. Each B anchor keeps the link destination or its disabled state. Component links lead to the JSX. The neighbouring `*.script.ts` files supply the lookups, sometimes shared as noted. A means the proposed target after any required selector changes.

### Accordion to ContextMenu

| Component | A · Tag or function | B · Function only | C · Fixed | Behaviour and lookup |
| --- | --- | --- | --- | --- |
| [Accordion](../../../packages/ui/src/accordion/accordion.tsx) | Header (`h3`)<br>Panel (`div`) | — | Root (`lu-accordion`)<br>Item (`details`)<br>Trigger (`summary`) | Item must sit directly in Root. Trigger emits Header inside summary. Its `aria-controls` finds the panel by child id. The browser groups details by name. |
| [Alert](../../../packages/ui/src/alert/alert.tsx) | Root, Title (`div`)<br>Description (`p`) | — | — | No script. Keep the chosen role and `data-title`. |
| [AngleSlider](../../../packages/ui/src/angle-slider/angle-slider.tsx) | Control, Thumb, MarkerGroup, Marker (`div`) | — | Root (`lu-angle-slider`)<br>Input (`input`)<br>Label (`label`)<br>Value (`output`) | Finds `input[data-input]` (`number`), `[data-control]`, `[data-thumb]` or slider role, `[data-marker]` and `output[data-value][for]`. Keep focus, label id and marker geometry. |
| [Autocomplete](../../../packages/ui/src/autocomplete/autocomplete.tsx) | Popup, List, Item, Group, GroupLabel, Empty, Status (`div`) | Trigger, Clear (`button`) | Root (`lu-combobox`)<br>Input (`input`)<br>Label (`label`) | In free mode the form-associated host uses the text input for submission. Eleven aliases share Combobox lookups. No Chips. |
| [Avatar](../../../packages/ui/src/avatar/avatar.tsx) | Fallback (`span`) | — | Root (`lu-avatar`)<br>Image (`img`) | Direct child img supplies load, error and decode. CSS finds `[data-fallback]`. |
| [Breadcrumb](../../../packages/ui/src/breadcrumb/breadcrumb.tsx) | Page, Ellipsis (`span`) | Link (`a`) | Root (`nav`)<br>List (`ol`)<br>Item, Separator (`li`) | No script. Keep the named landmark, trail order and list children. Page has `aria-current`. |
| [Button](../../../packages/ui/src/button/button.tsx) | — | (`button`) | — | Native type, form, keys and disabled. Soft disable uses `button[data-lu-disabled][aria-disabled=true]` without a role. |
| [Checkbox](../../../packages/ui/src/checkbox/checkbox.tsx) | — | — | Root (`input`) | Checkbox script uses `input[type=checkbox]`, parent and indeterminate flags. Keep checked, required, reset and submission. |
| [CheckboxGroup](../../../packages/ui/src/checkbox-group/checkbox-group.tsx) | — | — | (`fieldset`) | Field finds `fieldset[role=group]`. Checkbox script and reset read grouped checkbox inputs. |
| [Clipboard](../../../packages/ui/src/clipboard/clipboard.tsx) | Control (`div`)<br>Value, Indicator, Status (`span`) | Trigger (`button`) | Root (`lu-clipboard`)<br>Label (`label`)<br>Input (`input`) | Finds `label[data-label]`, text input, `button[data-trigger]` with `--copy` and `commandfor` when targeted, `data-value`, indicator states and `data-status` outside buttons. Keep the private live span. |
| [Collapsible](../../../packages/ui/src/collapsible/collapsible.tsx) | Panel (`div`) | — | Root (`details`)<br>Trigger (`summary`) | Same panel lookup as Accordion. Native toggle, open and focus. |
| [ColorField](../../../packages/ui/src/color-field/color-field.tsx) | Swatch (`span`) | — | Root (`lu-color-field`)<br>Trigger (`span`)<br>Value (`output`) | Trigger includes `input[type=color]` over the swatch. Keep label target, optional datalist and `output[data-value][for]`. CSS uses `data-swatch`. |
| [Combobox](../../../packages/ui/src/combobox/combobox.tsx) | Popup, List, Item, Group, GroupLabel, Empty, Status (`div`) | Trigger, Clear (`button`) | Root (`lu-combobox`)<br>Label (`label`)<br>Input (`input`)<br>Chips (`div`) | Form-associated host. Finds `input[role=combobox]`, `--toggle`/`--clear` via `commandfor`, popover, list/chips/empty ids, option/gridcell, group and status roles. Hidden selection inputs submit until ElementInternals takes over. The script replaces chip spans and remove buttons. |
| [Command](../../../packages/ui/src/command/command.tsx) | Popup, List, Item, Group, GroupLabel, Empty, Status, Separator (`div`)<br>Shortcut (`span`) | Trigger (`button`)<br>LinkItem (`a`) | Root (`lu-command`)<br>Input (`input`) | Direct popover by `popovertarget` id, `input[role=combobox]`, listbox/grid, option/gridcell and group roles, empty id, `data-separator` and `data-shortcut`. Link handling tests the anchor tag. |
| [ContextMenu](../../../packages/ui/src/context-menu/context-menu.tsx) | Trigger, Popup, Group, GroupLabel, RadioGroup, Separator (`div`) | Item, CheckboxItem, RadioItem, SubmenuTrigger (`button`)<br>LinkItem (`a`) | Root (`lu-context-menu`)<br>SubmenuRoot (`lu-menu`) | Events target the host area. Popup keeps `lu-menu` within one wrapper and a point anchor span, then renders Menu.Popup. Submenus use Menu directly. Ten aliases use Menu lookups. |

### DateField to Marquee

| Component | A · Tag or function | B · Function only | C · Fixed | Behaviour and lookup |
| --- | --- | --- | --- | --- |
| [DateField](../../../packages/ui/src/date-field/date-field.tsx) | — | Trigger (`button`) | Root (`lu-date-field`)<br>Input (`input`) | Non-hidden date/time input and `button[data-action=picker]`. Keep native picker, form and disabled fieldset behaviour. |
| [Dialog](../../../packages/ui/src/dialog/dialog.tsx) | Title (`h2`)<br>Description (`p`) | Trigger, Close (`button`) | Root (`none`)<br>Popup (`dialog`) | Root supplies context. Commands show-modal and close use `button[commandfor]` and dialog id. Script needs HTMLDialogElement. Title and description ids name it. |
| [Drawer](../../../packages/ui/src/drawer/drawer.tsx) | Title (`h2`)<br>Description (`p`)<br>Content (`div`) | Trigger, Close (`button`) | Root (`none`)<br>Popup (`dialog`) | Dialog wiring plus `dialog[data-swipe-direction]` and `[data-drawer-content]`. Four aliases from Dialog. |
| [Editable](../../../packages/ui/src/editable/editable.tsx) | Area, Control (`div`)<br>Preview (`span`) | EditTrigger, SubmitTrigger, CancelTrigger (`button`) | Root (`lu-editable`)<br>Label (`label`)<br>Input (`input`)<br>Textarea (`textarea`) | Finds `label[data-label]`, `[data-preview]`, text control with `data-input` and `button[data-action]`. Preserve the hidden hint and form control. |
| [Field](../../../packages/ui/src/field/field.tsx) | Description (`p`) | — | Root (`lu-field`)<br>Label (`label`)<br>Control (`input`)<br>Error (`output`)<br>Validity (`none`) | Control aliases Input. Finds input, select, textarea or `lu-combobox` and groups. Uses label id and `for`, description/error id prefixes and `output[for]` for messages. Validity calls children. |
| [Fieldset](../../../packages/ui/src/fieldset/fieldset.tsx) | — | — | Root (`fieldset`)<br>Legend (`legend`) | No script. Native grouping, first legend and disabled descendants. |
| [FileUpload](../../../packages/ui/src/file-upload/file-upload.tsx) | Dropzone (`div`)<br>ItemName, ItemSize (`span`) | Trigger, Clear, ItemRemove (`button`) | Root (`lu-file-upload`)<br>Input (`input`)<br>List (`ul`)<br>Item (`li`) | File input inside `span[data-picker]` plus filename spans and bdi. Script uses `data-dropzone`, trigger, clear, list, item and item-remove markers, button.disabled and FileList. Empty list gets generated rows. |
| [Form](../../../packages/ui/src/form/form.tsx) | — | — | (`form`) | Native submission, validation, reset and form association. Gives fields errors and values. Field handles submit attempts. |
| [InlineAutocomplete](../../../packages/ui/src/inline-autocomplete/inline-autocomplete.tsx) | Popup, List, Group, GroupLabel, Item, Empty, Status (`div`) | — | Root (`lu-inline-autocomplete`)<br>Input (`input`)<br>Textarea (`textarea`) | Finds `data-inline-control` or combobox input, listbox, popover, option/group/status roles and empty id. List alone can be the popover. Keep caret APIs. |
| [Input](../../../packages/ui/src/input/input.tsx) | — | — | (`input`) | Field registration and native type, value, autofill, validity and submission. No separate script. |
| [InputGroup](../../../packages/ui/src/input-group/input-group.tsx) | Addon (`div`) | — | Root (`lu-input-group`) | Finds `[data-align]` and text controls. Interactive descendants keep their clicks. |
| [Marquee](../../../packages/ui/src/marquee/marquee.tsx) | Viewport, Content, Item, Edge (`div`) | Toggle (`button`) | Root (`lu-marquee`) | Measures `data-viewport` and `data-content`, clones content, updates `data-edge` and `button[data-toggle]`. Keep the fallback focus toggle. |

### Menu to RadioGroup

| Component | A · Tag or function | B · Function only | C · Fixed | Behaviour and lookup |
| --- | --- | --- | --- | --- |
| [Menu](../../../packages/ui/src/menu/menu.tsx) | Popup, Group, GroupLabel, RadioGroup, Separator (`div`) | Trigger, SubmenuTrigger, Item, CheckboxItem, RadioItem (`button`)<br>LinkItem (`a`) | Root, SubmenuRoot (`lu-menu`) | Matches `[role=menu][popover]` to both trigger types by `popovertarget`. Items use a menuitem role prefix and nearest group/menu. GroupLabel uses id. Space depends on native button activation or the anchor path. |
| [Menubar](../../../packages/ui/src/menubar/menubar.tsx) | — | — | (`lu-menubar`) | Finds nested `lu-menu`, menu and menuitem roles. Keeps one tab stop across triggers. |
| [Meter](../../../packages/ui/src/meter/meter.tsx) | Root (`div`)<br>Value (`span`) | — | Label (`label`)<br>Track (`meter`) | No script. `label[for]` names the native gauge by track id. Keep range and thresholds. |
| [NavigationMenu](../../../packages/ui/src/navigation-menu/navigation-menu.tsx) | Icon (`span`)<br>Content (`div`) | Trigger (`button`)<br>Link (`a`) | Root (`lu-navigation-menu`)<br>List (`ul`)<br>Item (`li`) | Host wraps nav or nested div. Finds `li[data-value]`, `popovertarget` and panel id, `a[data-close-on-click=true]`. Keep the landmark and list. Icon is decorative. |
| [NumberField](../../../packages/ui/src/number-field/number-field.tsx) | Group (`div`)<br>ScrubArea (`span`) | Increment, Decrement (`button`) | Root (`lu-number-field`)<br>Input (`input`) | Finds number/text input, hidden or `data-value-input` companion, `button[data-action]` and `[data-scrub]`. Stacked layout CSS targets a direct div. |
| [OTPField](../../../packages/ui/src/otp-field/otp-field.tsx) | Slot, Separator (`div`) | — | Root (`lu-otp-field`)<br>Input (`input`) | Finds one text/password input and `[data-slot]`. Script writes the slot content and moves the caret. |
| [Pagination](../../../packages/ui/src/pagination/pagination.tsx) | Ellipsis (`span`) | Link, Previous, Next (`a/button`) | Root (`nav`)<br>List (`ul`)<br>Item (`li`) | No script. Preserve landmark and list. href selects an anchor, otherwise a button. Disabled links lose href. Keep rel and labels. |
| [PasswordField](../../../packages/ui/src/password-field/password-field.tsx) | — | Toggle (`button`) | Root (`lu-password-field`)<br>Input (`input`) | Finds non-hidden input and `button[data-action=toggle]`. Changes type, preserves selection and restores password on submit. |
| [Popover](../../../packages/ui/src/popover/popover.tsx) | Title (`h2`)<br>Description (`p`) | Trigger, Close (`button`) | Root (`none`)<br>Popup (`div/dialog`) | Context chooses `popovertarget` and a popover with dialog role, or invoker commands and a modal dialog. Keep one contract across modes. Script uses `data-side`, target ids and role/tag. |
| [PreviewCard](../../../packages/ui/src/preview-card/preview-card.tsx) | Popup (`div`) | Trigger (`a`) | Root (`none`) | Context only. Matches `a[data-preview-card]` by popup id and `[popover][data-preview-card-popup]`. Preserve navigation. |
| [Progress](../../../packages/ui/src/progress/progress.tsx) | Root (`div`)<br>Value (`span`) | — | Label (`label`)<br>Track (`progress`)<br>Circle (`div`)<br>CircleTrack, CircleRange (`svg/circle`) | No script. `label[for]` points at native progress, visually hidden inside Circle. Each SVG wraps a circle that receives the props. |
| [Radio](../../../packages/ui/src/radio-group/radio-group.tsx) | — | — | Root (`input`) | Native `input[type=radio]` supplies grouping by name, keys, validation and submission. |
| [RadioGroup](../../../packages/ui/src/radio-group/radio-group.tsx) | — | — | (`fieldset`) | Fieldset with radiogroup role and radio inputs. Checkbox script handles read-only behaviour. Keep form reset. |

### ScrollArea to VirtualTable

| Component | A · Tag or function | B · Function only | C · Fixed | Behaviour and lookup |
| --- | --- | --- | --- | --- |
| [ScrollArea](../../../packages/ui/src/scroll-area/scroll-area.tsx) | Viewport, Content, Scrollbar, Thumb, Corner (`div`) | JumpToBottom (`button`) | Root (`lu-scroll-area`) | Finds `data-viewport`, scrollbar by orientation, thumb and corner. Observes viewport children. `--scroll-to-bottom` with `commandfor` targets the host id. |
| [Select](../../../packages/ui/src/select/select.tsx) | — | — | Root (`select`)<br>Trigger (`button`)<br>Value (`selectedcontent`)<br>Item (`option`)<br>Group (`optgroup`)<br>Separator (`hr`) | Native parser, picker, label and form. First button and selectedcontent enhance supported browsers. The optional label script targets `option[label]` > `[data-label]:first-child`. |
| [Separator](../../../packages/ui/src/separator/separator.tsx) | — | — | (`hr`) | No script. Native separator role and orientation. |
| [Slider](../../../packages/ui/src/slider/slider.tsx) | Control, Track, Indicator (`div`) | — | Root (`lu-slider`)<br>Thumb (`input`)<br>Label (`label`)<br>Value (`output`) | Finds `input[type=range]`, `output[for]` and `div:has(> input[type=range])` for pointer input. Change that lookup and nested div CSS before allowing swaps. |
| [Spinner](../../../packages/ui/src/spinner/spinner.tsx) | (`span`) | — | — | No script. Retain the hidden label span under `[data-spinner]` or decorative state. |
| [Splitter](../../../packages/ui/src/splitter/splitter.tsx) | Panel, ResizeTrigger (`div`) | CollapseTrigger (`button`) | Root (`lu-splitter`) | Finds `[data-panel]`, separator role and panel id. Keep keyboard focus, measurements and `commandfor` on the collapse button. |
| [Steps](../../../packages/ui/src/steps/steps.tsx) | Indicator, Title, Description, Separator (`span`)<br>Content, CompletedContent (`div`) | Trigger, PrevTrigger, NextTrigger (`button`)<br>Link (`a`) | Root (`lu-steps`)<br>List (`ol`)<br>Item (`li`) | Uses `data-list`, item, trigger, link, indicator, separator, content and completed-content markers. Tests button vs anchor, `button[data-prev]` and `button[data-next]`. Preserve status span and blocked href handling. |
| [Switch](../../../packages/ui/src/switch/switch.tsx) | — | — | Root (`input`) | Checkbox script and native checkbox with switch role. Keep checked, read-only and form data. |
| [Tabs](../../../packages/ui/src/tabs/tabs.tsx) | List, Panel (`div`)<br>Indicator (`span`) | Tab (`button`) | Root (`lu-tabs`) | Tablist, tab and tabpanel roles, value attribute and `aria-controls` id. Direct `[data-indicator]`. Arrow keys move focus. Button supplies Enter and Space. |
| [Textarea](../../../packages/ui/src/textarea/textarea.tsx) | — | — | (`textarea`) | Native editing and form. Optional resize script targets `textarea[data-auto-resize]`. |
| [Toast](../../../packages/ui/src/toast/toast.tsx) | Root, Content (`div`)<br>Title (`h2`)<br>Description (`p`) | Action, Close (`button`) | Provider (`none`)<br>Viewport (`lu-toast-viewport`) | Provider holds context. Viewport treats direct HTML children as toasts. Keep live role, leaf text, action allowlist and Close’s `commandfor` targeting Root id. Title, Description and Action can be absent. |
| [Toggle](../../../packages/ui/src/toggle/toggle.tsx) | — | (`button`) | — | Standalone island handler or group script. Native `button[aria-pressed]`, value and disabled. |
| [ToggleGroup](../../../packages/ui/src/toggle-group/toggle-group.tsx) | — | — | (`lu-toggle-group`) | Finds `button[aria-pressed]` within the closest group. Roving focus and selection. |
| [Toolbar](../../../packages/ui/src/toolbar/toolbar.tsx) | Group (`div`) | Button (`button`)<br>Link (`a`) | Root (`lu-toolbar`)<br>Input (`input`)<br>Separator (`hr`) | Finds button, `a[href]`, enabled candidates among form controls and `[data-toolbar-item]`. Input type affects arrow keys. Separator delegates to Separator. |
| [Tooltip](../../../packages/ui/src/tooltip/tooltip.tsx) | Trigger (`button`)<br>Popup (`span`) | — | Root (`none`) | Context only. Trigger can be another focusable HTML element. Script follows `aria-describedby` tokens to a `[popover][role=tooltip]` id. Keep delay flags and anchor. |
| [VirtualGrid](../../../packages/ui/src/virtualizer/virtual.tsx) | — | — | (`ul`) | Island refs and keyed li cells or rows. Picker mode adds row and cell wrappers. Preserve measurement and grid hierarchy. |
| [VirtualList](../../../packages/ui/src/virtualizer/virtual.tsx) | — | — | (`ul`) | Island refs and keyed li rows with positions. Keep geometry and picker context. |
| [VirtualTable](../../../packages/ui/src/virtualizer/virtual.tsx) | — | — | (`table`) | Island refs on tbody, keyed tr and spacer rows with td. Keep table parsing and measurement. |

## Appendix · Themed copies

The [copy-in directory](../../../packages/ui/themed/) has 60 TSX files. Of these, 53 forward to headless parts. They expose 286 paths with the same tags, scripts and proposed scope as above. Form and all three virtual components have no copy. Radio and RadioGroup share a file.

| What the wrapper changes | Copies |
| --- | --- |
| Root only, other parts pass through | Accordion, Alert, AngleSlider, Autocomplete, Avatar, Breadcrumb, Checkbox, Clipboard, Collapsible, ColorField, Combobox, DateField, Editable, Fieldset, InputGroup, Marquee, Meter, NavigationMenu, NumberField, OTPField, Pagination, PasswordField, Progress, Radio, ScrollArea, Select, Slider, Splitter, Steps, Switch, Tabs |
| Standalone component | Button, CheckboxGroup, Input, Menubar, RadioGroup, Separator, Spinner, Textarea, Toggle, ToggleGroup |
| Popup, Trigger and Close | Dialog, Drawer, Popover |
| Popup and Trigger | Menu, Tooltip |
| Popup only | ContextMenu, PreviewCard |
| Root and other parts | Command (Trigger), Field (Control), FileUpload (Trigger, Clear), InlineAutocomplete (Input, Textarea), Toast (Viewport, Action), Toolbar (Input, Button) |

[Themed Dialog](../../../packages/ui/themed/dialog.tsx) spreads the base object and wraps parts with a class array and optional variant. Forward the render value through that layer once. [Themed Tooltip](../../../packages/ui/themed/tooltip.tsx) always adds the button class today. A router link or a composed Toggle should be able to keep its own appearance. Preserve [Menu's menubar exception](../../../packages/ui/themed/menu.tsx).

The other seven files define **17 additional parts** with no upgrade script. The proposal adds 12 to A and five to C. Across all themed paths that gives 129 A, 55 B and 119 C. Do not count forwarded parts again when estimating library code.

| Copy | A · Tag or function | C · Fixed | Reason |
| --- | --- | --- | --- |
| [Badge](../../../packages/ui/themed/badge.tsx) | Badge (span) | — | Retain class and variant. |
| [ButtonGroup](../../../packages/ui/themed/button-group.tsx) | ButtonGroup (div) | — | Keep the group role, label and orientation. |
| [Card](../../../packages/ui/themed/card.tsx) | Root (div), Header (header), Title (h3), Description (p), Content (div), Footer (footer) | — | Keep the header and footer from becoming page landmarks. Migrate tag selectors. |
| [Kbd](../../../packages/ui/themed/kbd.tsx) | KbdGroup (span) | Kbd (kbd) | Preserve keyboard input semantics. |
| [Label](../../../packages/ui/themed/label.tsx) | — | Label (label) | Native control association. |
| [Skeleton](../../../packages/ui/themed/skeleton.tsx) | Root, Item (div) | — | Keep the named busy status and empty decorative item. |
| [Table](../../../packages/ui/themed/table.tsx) | Root (div) | Row (tr), Head (th), Cell (td) | Only the named focusable scroll region can change. Keep the inner table and parser structure. |

Decision-109 also names Empty.Title. No Empty copy or headless Empty component exists in this checkout. Empty states inside pickers are separate parts.

[Dialog CSS](../../../packages/ui/themed/dialog.css) targets h2 and p. [Card CSS](../../../packages/ui/themed/card.css) targets header, headings and footer. [Slider core CSS](../../../packages/ui/src/slider/slider.css) relies on nested divs. Move affected rules to stable part attributes before allowing other tags. Keep the one-class-per-component theme and the `:empty` icon fallback. Change the source styles and regenerate the default theme.
