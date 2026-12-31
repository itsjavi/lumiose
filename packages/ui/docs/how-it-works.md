# How it works

> Components render native elements first, a light-DOM custom element only where the platform falls short, and a small script that a page loads only when it renders the component. This page also lists each element's properties, methods and DOM events, for scripts and other frameworks.

## Native first

A component renders the element the platform already has for the job: a `<dialog>` opened by an
invoker command, a popover, a `<details>`, an `<input>`. Those work in server HTML before any
script loads, with the browser's own keyboard handling, focus management and form submission.
Each component page's "Without JavaScript" section says how far the server HTML goes on its own.

### Native dialogs

[Dialog](dialog.md) uses `showModal()` to put the dialog in the top layer. The HTML `open`
attribute alone would leave the rest of the page interactive. Until the script loads, every
`<dialog>` follows the browser's own rules.

The script handles invoker commands and outside clicks where native support is missing. It
also counts open nested dialogs and makes focus consistent across browsers, as in Base UI.
On open it skips a scroller or `tabindex="-1"` title before the first tab stop. On touch it
focuses the dialog itself unless a part has `autofocus`, so the virtual keyboard stays closed.
It restores focus without scrolling, even in WebKit, where clicking a button need not focus it.
If the opener has gone, another trigger takes focus. Only a main-button press that starts and
ends outside dismisses the top dialog. Selecting text, right-clicking or adding a second finger
doesn't count.

The `lu.core` rule `:root:has(dialog:modal) { overflow: hidden }` locks the page.
Override it or omit the scroll lock to allow scrolling. On an overflowing page,
`scrollbar-gutter: stable` reserves room for classic scrollbars (Windows and Linux) to prevent
a layout shift. On a page that fits, that would leave about 15px empty at the inline end.
The script measures the page before opening. Without it, a scroll timeline
(`animation-timeline: scroll()`) detects overflow.

> **Browser support:** Scroll timelines work in Chrome and Edge 115 and Safari 26.
> In Firefox a fitting page keeps the gutter until the script runs. Only Chromium keeps
> a closing dialog in the top layer during an `overlay` exit animation. Elsewhere it leaves
> the layer as soon as closing starts.

## Light-DOM custom elements

Where a component needs script, such as a menu's arrow keys or a combobox's filtering, its `Root`
renders a custom element around the native parts, with a `lu-` tag (`<lu-menu>`,
`<lu-combobox>`). It has no shadow root: your CSS reaches every part, the forms see the native
inputs, and the browser upgrades the server HTML in place as soon as the element's definition
loads. Some elements have no box of their own (`display: contents`); form-associated ones, such
as Combobox's, take part in forms as native controls do.

The elements are an implementation detail. You never write their tags: the components render
them, and importing `@lumiose/ui` adds no `lu-*` tag to JSX. Style the parts through `class` and
their state attributes, as each component page's Headless section shows, rather than tag
selectors.

## One script per component, per page

A component's behaviour is a small module that a page which renders the component loads once,
without the Lumiose runtime; an island loads the same module. Until it runs, the server HTML
works on its own, and `:not(:defined)` on a `Root` that renders an element matches until its
definition loads. Components with no element of their own, such as Dialog and Popover, load a
script the same way where the native element falls short. Each component page gives its
script's size, in brotli, and what it adds.

## Driving the elements from a script

Import the element type from `@lumiose/ui/elements` to read and set its properties from a
script or another framework. Give `Tabs.Root` the `id` `"settings"` and wait for its definition
before setting `value`. Only user selections fire `valuechange`.

```ts check
import type { TabsElement } from "@lumiose/ui/elements";

await customElements.whenDefined("lu-tabs");
const tabs = document.querySelector<TabsElement>("#settings");
if (tabs) {
  tabs.addEventListener("valuechange", () => {
    console.log(tabs.value);
  });
  tabs.value = "billing";
}
```

> **TypeScript** The package ships TypeScript sources. If your project checks types with
> `noEmit`, enable `allowImportingTsExtensions` in `tsconfig.json` so it can resolve `.ts` imports.

### Event details

Tabs fires a plain `Event`. Navigation Menu fires a `CustomEvent` with the same name, and its
`detail.value` is the open item's value or `null` when the menu closes. TypeScript infers the
event from the element and the event name.

```ts check
import type * as UI from "@lumiose/ui/elements";

type Nav = UI.NavigationMenuElement;

const nav = document.querySelector<Nav>("lu-navigation-menu");
nav?.addEventListener("valuechange", (event) => {
  console.log(event.detail.value);
});
```

### Typing the tags

For markup that writes the tags itself, `@lumiose/ui/elements` types them in Lumiose's JSX:
their properties and attributes. It is types only, and opt-in.

```ts
import type {} from "@lumiose/ui/elements";
```

Or, for every file of the project, in `tsconfig.json`:

```json
{ "compilerOptions": { "types": ["lumiose/env", "@lumiose/ui/elements"] } }
```

## Elements

Scripts can read and set an element's state without firing its change events. Its properties,
methods and DOM events are available once its definition loads, even before an island
hydrates. Events do not bubble unless the table says so. For an event on a child that does not
bubble, listen on the child or use capture on the root.

Each element type has a matching event map in `@lumiose/ui/elements`. For example,
`MenuElementEventMap["openchange"]` is the type of the event that carries `detail.open`.

### lu-accordion

`AccordionElement` and `AccordionElementEventMap`.

Rendered by [`Accordion.Root`](accordion.md). No properties or events of its own: each item is a
native `<details>`, whose `toggle` event and `open` property report and set it. The element sets
the panels' animation hooks and keeps disabled triggers from toggling.

Accordion and [Collapsible](collapsible.md) share the panel and animation modules. They
set `data-starting-style` for the first frame of an opening and `data-ending-style` throughout
a close, whether triggered by a click, a key, find-in-page, a link, a prop or another group member.
The browser hides closed content immediately. Transition `content-visibility` on
`::details-content` to let the panel finish closing.

```css
@media (prefers-reduced-motion: no-preference) {
  .accordion > details > .panel,
  .collapsible > .panel {
    overflow: hidden;
    block-size: var(--lu-accordion-panel-height, var(--lu-collapsible-panel-height, auto));
    transition: block-size 200ms ease-out;
  }
  :is(.accordion > details, .collapsible) > .panel:is([data-starting-style], [data-ending-style]) {
    block-size: 0;
  }
  .accordion > details::details-content,
  .collapsible::details-content {
    transition: content-visibility 200ms allow-discrete;
  }
}
```

### lu-angle-slider

`AngleSliderElement` and `AngleSliderElementEventMap`.

Rendered by [`AngleSlider.Root`](angle-slider.md).

| Member  | Kind     |                                                                    |
| ------- | -------- | ------------------------------------------------------------------ |
| `value` | property | The angle in degrees, from 0 up to 360. Setting it fires no event. |

Before `:defined` the control ignores pointers (`pointer-events: none`). The thumb uses
`visibility: hidden` but its children and pseudo-elements stay visible. The server sets
`--lu-angle` and each marker's `data-state`. The script captures the pointer for drags
and synchronizes the input, output, angle and markers, including on reset.

### lu-avatar

`AvatarElement` and `AvatarElementEventMap`.

Rendered by [`Avatar.Root`](avatar.md).

| Member                | Kind                |                                                                                         |
| --------------------- | ------------------- | --------------------------------------------------------------------------------------- |
| `status`              | read-only property  | The image's state: `"loading"`, `"loaded"`, `"error"`, or `undefined` without an image. |
| `loadingstatuschange` | event, on the image | `detail.status`, when the image's status changes.                                       |

On connection the element reads the image state so cached images show immediately.
It watches `load`, `error` and changes to `src` or `srcset`. For a complete image without
dimensions it calls `decode()` to distinguish a valid SVG from a broken image.
Read `event.detail.status` in `on:loadingstatuschange` on the image.

### lu-clipboard

`ClipboardElement` and `ClipboardElementEventMap`.

Rendered by [`Clipboard.Root`](clipboard.md).

| Member             | Kind               |                                                                        |
| ------------------ | ------------------ | ---------------------------------------------------------------------- |
| `value`            | property           | The text it copies: its own, or its `Clipboard.Input`'s.               |
| `target`           | property           | The `id` of an element whose text it copies instead.                   |
| `timeout`          | property           | How long the feedback lasts, in milliseconds. Default `2000`.          |
| `copied`, `failed` | read-only property | Whether the copied or the failed feedback shows.                       |
| `copy()`           | method             | Copies the text, as the trigger does.                                  |
| `statuschange`     | event              | `detail.copied` and `detail.failed`, when the feedback starts or ends. |

With an explicit `Clipboard.Status`, the root's final `<span role="status" data-live>`
stays empty and loses its role. Otherwise that visually hidden span receives announcements.
`Clipboard.Trigger` uses `command="--copy"` and `commandfor` with a target and falls back
to a click listener where invoker commands are unavailable.

### lu-color-field

`ColorFieldElement` and `ColorFieldElementEventMap`.

Rendered by [`ColorField.Root`](color-field.md).

| Member  | Kind     |                                                                                                    |
| ------- | -------- | -------------------------------------------------------------------------------------------------- |
| `value` | property | The colour. Setting it updates the input, `--lu-color` and `ColorField.Value`, and fires no event. |

The native `<input type="color">` inside it fires `input` and `change` as the user picks.

Before `:defined` the native input has `opacity: 1` and the swatch is hidden.
Afterwards the transparent input covers the trigger, anchoring the native picker
to clicks and taps without `showPicker()`, including in macOS and iOS Safari.
Input, change, property writes and form reset keep `--lu-color` current.

### lu-combobox

`ComboboxElement` and `ComboboxElementEventMap`.

Rendered by [`Combobox.Root`](combobox.md) and [`Autocomplete.Root`](autocomplete.md): a form
control with no box.

| Member                                                                                         | Kind                  |                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                                                                        | property              | The selected option's `data-value` (`""` for none), an array with `multiple`, or the input's text in an Autocomplete. Setting it selects without a `change` event.                                                               |
| `open`                                                                                         | property              | Whether the popup is open; setting it opens or closes it.                                                                                                                                                                        |
| `name`, `required`, `disabled`, `multiple`                                                     | property              | Reflect their attributes. `filter` is an attribute.                                                                                                                                                                              |
| `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()` | as on native controls | It submits under `name`, resets with its form (to the server's selection) and follows a disabled `<fieldset>`. After a back navigation the browser restores the user's choice, and a reset still goes to the server's selection. |
| `change`                                                                                       | event, bubbles        | After the user chooses, removes or clears a value. The inner input's own `change` stays inside.                                                                                                                                  |
| `openchange`                                                                                   | event                 | `detail.open`, after the popup opens or closes, like `toggle`.                                                                                                                                                                   |

Its buttons are hidden until the element is defined, since they would do nothing before. They are
invoker commands: a `<button commandfor="…" command="--toggle">` (or `"--clear"`) naming the
element's `id` works anywhere on the page; where the browser lacks invoker commands, the element
handles the clicks of those inside it.

On upgrade, Combobox removes the hidden inputs, takes over submission and keeps
any text typed before upgrade as the filter. Each selection change fires `change` once.
The manual popover closes on a main-button press outside, Escape, Android’s back
gesture, Tab or focus leaving the field.

In both Combobox and Autocomplete, the input and trigger point to `List` with
`aria-controls`. Their `aria-haspopup` matches its role (`listbox` or `grid` with
[Virtual Grid](virtual-grid.md)). Filtering waits for committed text. Safari’s
composition-ending Enter (key 229) cannot select an option. Browser autofill in an
unfocused field or from a suggestion leaves the popup closed.

With `free`, Autocomplete’s native input owns the name and submits its text.
Choosing a suggestion fires `input` and `change` on that input. The element also
handles inline completion.

### lu-command

`CommandElement` and `CommandElementEventMap`.

Rendered by [`Command.Root`](command.md).

| Member       | Kind                |                                                                                      |
| ------------ | ------------------- | ------------------------------------------------------------------------------------ |
| `value`      | property            | The search text in the input.                                                        |
| `open`       | property            | Whether its popover is open; always `false` inline or in a dialog.                   |
| `disabled`   | property            | Reflects the `disabled` attribute.                                                   |
| `loopFocus`  | property            | Whether the arrows wrap from the last item to the first; reflects `data-loop-focus`. |
| `filterFn`   | property            | A filter function, which `Command.Root`'s `filter` prop sets from an island.         |
| `input`      | event, on the input | Bubbles, when the search text changes.                                               |
| `itemselect` | event, on the item  | Bubbles, `detail.value`. `event.preventDefault()` keeps the popover open.            |
| `openchange` | event               | `detail.open`, after the popover opens or closes.                                    |

The input controls the list. Its `aria-haspopup` matches the list’s role, `listbox`
by default or `grid` with [Virtual Grid](virtual-grid.md).

### lu-context-menu

`ContextMenuElement` and `ContextMenuElementEventMap`.

Rendered by [`ContextMenu.Root`](context-menu.md), an element with no box. It opens its menu on a
right-click, a long press, Shift+F10 or the ContextMenu key; the menu is a `<lu-menu>`.

The element moves a zero-size anchor to the pointer. CSS anchor positioning or the
placement script positions and flips the popup. [Menu](#lu-menu) handles keys,
items, submenus and dismissal.

### lu-date-field

`DateFieldElement` and `DateFieldElementEventMap`.

Rendered by [`DateField.Root`](date-field.md). No properties or events of its own: the native
`<input>` holds the value and fires `input` and `change`.

The script keeps `data-type`, `data-disabled`, `data-readonly`, `data-invalid` and the
localized button label current. Focusing the input before `showPicker()` follows native
indicator behaviour without a hidden shadow DOM tab stop. In Safari a click closing
an open picker grants no activation for `showPicker()`, so the trigger clicks the
input instead. Firefox's own labelled picker button cannot be hidden with CSS.
It remains a tab stop in place of the custom trigger. After `:defined` a custom
trigger hides `::-webkit-calendar-picker-indicator` where available.

### lu-editable

`EditableElement` and `EditableElementEventMap`.

Rendered by [`Editable.Root`](editable.md).

| Member                                                                       | Kind     |                                                                  |
| ---------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------- |
| `value`                                                                      | property | The text.                                                        |
| `editing`                                                                    | property | Whether it is in edit mode.                                      |
| `activationMode`, `submitMode`, `selectOnFocus`, `autoResize`, `placeholder` | property | As `Editable.Root`'s props of the same names.                    |
| `edit()`                                                                     | method   | Enters edit mode and focuses the input.                          |
| `commit()`, `submit()`                                                       | method   | Commits the text and leaves edit mode.                           |
| `revert()`, `cancel()`                                                       | method   | Goes back to the text from before the edit and leaves edit mode. |
| `editingchange`                                                              | event    | `detail.editing`, when it enters or leaves edit mode.            |
| `valuecommitted`, `valuerevert`                                              | event    | `detail.value`, when an edit is committed or cancelled.          |

The editor ignores submit keys during composition (`isComposing` or `keyCode === 229`).
Escape calls `preventDefault()` and `stopPropagation()`, then returns focus to Edit or
the preview button with `preventScroll: true`. The script guards Save and Cancel
against premature blur commits in macOS Safari and Firefox.

### lu-field

`FieldElement` and `FieldElementEventMap`.

Rendered by [`Field.Root`](field.md). Its `validation-mode` attribute says when the field shows
its errors (`onSubmit`, `onBlur` or `onChange`). When a form action's errors arrive in an
island, `Field.Root` fires `validitychange` on it with the messages (`detail.errors`), and the
script shows them as the server's. When an async `validate` settles, `Field.Root` fires
`validitychange` on the control.

The control's `validitychange` does not bubble. The script shows the latest verdict or
action errors, including repeated messages. The server links descriptions even through
wrappers and async components. A group's `aria-labelledby` works with the label on either
side. Invalid controls reference the server error id even if all Error parts have children
or a `match`. The script tracks the visible errors and descriptions as they stream through
`<Suspense>`. When a control replaces a fallback it updates the label and message
to point at the new control's id.

A submit button, Enter, `requestSubmit()` and `reportValidity()` trigger validation.
The script suppresses the browser's `invalid` bubble for matching Error parts, shows the
native or custom message there and prevents later controls outside fields from opening
another bubble. Silent `checkValidity()` fires the same events but leaves focus and errors
alone. The script sees clicks and Enter directly. It wraps `HTMLFormElement.prototype.requestSubmit`
and `reportValidity` once to mark submission during each call, preserving `this`, arguments,
return values and exceptions.

### lu-file-upload

`FileUploadElement` and `FileUploadElementEventMap`.

Rendered by [`FileUpload.Root`](file-upload.md).

| Member         | Kind     |                                                                            |
| -------------- | -------- | -------------------------------------------------------------------------- |
| `files`        | property | The accepted files. Setting it replaces them and updates the native input. |
| `disabled`     | property | Whether it is disabled.                                                    |
| `open()`       | method   | Opens the file picker, unless disabled.                                    |
| `clear()`      | method   | Removes every file.                                                        |
| `removeFile()` | method   | Removes one file, by `File` or index, and restores focus.                  |
| `fileschange`  | event    | `detail.files`, when the accepted files change.                            |
| `fileaccept`   | event    | `detail.files`, the files a drop or pick accepted.                         |
| `filereject`   | event    | `detail.rejections`, the files it refused, each with `{ file, errors }`.   |

It also takes the invoker commands `--open` and `--clear`.

The element upgrades in place and keeps `data-dragging` steady across children.
It checks `accept`, `maxFileSize` and `maxFiles` and copies accepted or remaining files
to `input.files` with `DataTransfer`, including after removal and clearing. It mirrors
Field state, populates empty lists on server pages and follows form reset.

### lu-inline-autocomplete

`InlineAutocompleteElement` and `InlineAutocompleteElementEventMap`.

Rendered by [`InlineAutocomplete.Root`](inline-autocomplete.md).

| Member                                                                                     | Kind               |                                                                                                                         |
| ------------------------------------------------------------------------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `triggers`, `filter`, `insertSpace`, `autoHighlight`, `keepHighlight`, `limit`, `disabled` | property           | As `InlineAutocomplete.Root`'s props of the same names.                                                                 |
| `open`                                                                                     | property           | Whether the suggestions are open.                                                                                       |
| `activeTrigger`, `activeQuery`                                                             | read-only property | The trigger being completed and the text typed after it.                                                                |
| `openchange`                                                                               | event              | `detail.open`, when the suggestions open or close.                                                                      |
| `triggerchange`                                                                            | event              | `detail.trigger`, when the active trigger changes.                                                                      |
| `querychange`                                                                              | event              | `detail.trigger` and `detail.query`, when the text after the trigger changes.                                           |
| `itemselect`                                                                               | event, cancelable  | `detail.value`, `label`, `trigger`, `query` and `item`, before the text goes in. `event.preventDefault()` keeps it out. |

Both controls point to the list with `aria-controls` and to the highlighted option with
`aria-activedescendant`. The input exposes an expanded or collapsed combobox. The textarea
keeps its multiline textbox role with `aria-autocomplete="list"`.

### lu-input-group

`InputGroupElement` and `InputGroupElementEventMap`.

Rendered by [`InputGroup.Root`](input-group.md). No properties or events of its own: it carries
`data-invalid` and `data-disabled` from its Field or its controls, and handles clicks on addons
that are not interactive.

### lu-marquee

`MarqueeElement` and `MarqueeElementEventMap`.

Rendered by [`Marquee.Root`](marquee.md).

| Member                                                                                                         | Kind     |                                                   |
| -------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------- |
| `side`, `speed`, `spacing`, `autoFill`, `reverse`, `paused`, `pauseOnInteraction`, `pauseOnClick`, `loopCount` | property | As `Marquee.Root`'s props of the same names.      |
| `pause()`, `play()`, `toggle()`                                                                                | method   | Pause, resume, or switch between the two.         |
| `pausedchange`                                                                                                 | event    | `detail.paused`, when the user pauses or resumes. |
| `loopcomplete`                                                                                                 | event    | When a finite `loopCount` completes.              |

`ResizeObserver` measures the track for constant speed. `IntersectionObserver` pauses
motion off screen. Copies are `inert` and `aria-hidden` with ids removed, so Tab and
screen readers skip duplicates. A copied link cannot be clicked.

A strip click ignores links, buttons, fields, labels, `[tabindex]`, widget roles, drags and
the second click of a double-click. Resuming under the pointer suppresses hover pausing until
the pointer leaves. With `pauseOnClick` the first button stays clipped until focused,
then takes a grid column before the viewport. An explicit `Toggle` hides that button.
Reduced motion hides or removes the copies.

### lu-menu

`MenuElement` and `MenuElementEventMap`.

Rendered by [`Menu.Root`](menu.md) and `Menu.SubmenuRoot`, and inside
[Context Menu](context-menu.md) and [Menubar](menubar.md): an element with no box.

| Member          | Kind                        |                                                                                             |
| --------------- | --------------------------- | ------------------------------------------------------------------------------------------- |
| `open`          | property                    | Whether the menu is open; setting it to `true` or `false` opens or closes it.               |
| `openchange`    | event                       | `detail.open`, after the menu opens or closes, like `toggle`.                               |
| `checkedchange` | event, on the item, bubbles | `detail.checked`, when a click, Enter or Space checks or unchecks a checkbox or radio item. |

The script upgrades every menu in place. It handles submenus, disabled items, checkbox
and radio state, `data-highlighted`, typeahead and focus return. As in Popover and Combobox,
the script opens a manual popover. A main-button press outside, Escape, another popup
opening outside or a close request such as Android’s back gesture dismisses it.

Menu shares CSS anchor placement with Popover and Tooltip. A submenu tries the opposite
side, the opposite alignment, then below and above its trigger. A popup that fits nowhere
shrinks to the available space and scrolls to keep focus visible. Scrolling its trigger
out of view hides it (`data-anchor-hidden` with script).

### lu-menubar

`MenubarElement` and `MenubarElementEventMap`.

Rendered by [`Menubar`](menubar.md): a `role="menubar"` that moves focus between its menus'
triggers. No properties or events of its own.

Each `Menu.Root` has `role="none"` and adds no box. On upgrade the bar becomes one
tab stop. Arrow keys move between items and open menus, and hovering can switch menus.
[Menu](#lu-menu) handles each popup’s keys, items, submenus and dismissal.

### lu-navigation-menu

`NavigationMenuElement` and `NavigationMenuElementEventMap`.

Rendered by [`NavigationMenu.Root`](navigation-menu.md), around its `<nav>`: an element with no
box.

| Member        | Kind     |                                                                                       |
| ------------- | -------- | ------------------------------------------------------------------------------------- |
| `value`       | property | The `value` of the item whose content is open, or `null`; setting it opens or closes. |
| `valuechange` | event    | `detail.value`, when the open item changes.                                           |

The element handles clicks to pin a panel opened by hover. It updates `aria-expanded`
and `data-activation-direction` and shares dismissal and fallback placement with Menu
and Popover.

### lu-number-field

`NumberFieldElement` and `NumberFieldElementEventMap`.

Rendered by [`NumberField.Root`](number-field.md).

| Member  | Kind     |                                                                                      |
| ------- | -------- | ------------------------------------------------------------------------------------ |
| `value` | property | The number, `null` when the field is empty. Setting it shows it, and fires no event. |

The input people type in fires `input` and `change`, for the keys and the buttons too.

The script moves the name of a formatted input to the hidden control and keeps its
number, `aria-valuenow` and `aria-valuetext` current. It sets `step="any"` on the native
number input so Alt steps, Home, End and clamped values can submit. The visually
hidden validator for `format` with `allowOutOfRange` also uses `step="any"` and keeps
`min` and `max`.

### lu-otp-field

`OTPFieldElement` and `OTPFieldElementEventMap`.

Rendered by [`OTPField.Root`](otp-field.md).

| Member          | Kind     |                                                                                    |
| --------------- | -------- | ---------------------------------------------------------------------------------- |
| `value`         | property | The code. Setting it shows it, kept to the allowed characters, and fires no event. |
| `valuecomplete` | event    | `detail.value`, when every slot is filled.                                         |
| `valueinvalid`  | event    | `detail.value`, the input it refused.                                              |

The element reads text entered before upgrade and keeps the slots in sync with
the single input. Pressing a slot moves the caret there.

### lu-password-field

`PasswordFieldElement` and `PasswordFieldElementEventMap`.

Rendered by [`PasswordField.Root`](password-field.md).

| Member          | Kind     |                                                      |
| --------------- | -------- | ---------------------------------------------------- |
| `visible`       | property | Whether the password shows as text.                  |
| `visiblechange` | event    | `detail.visible`, when the toggle shows or hides it. |

The script changes the input type while preserving the caret or selection. It updates
`aria-pressed` and the localized Show and Hide labels, and restores `type="password"`
when the form submits.

### lu-scroll-area

`ScrollAreaElement` and `ScrollAreaElementEventMap`.

Rendered by [`ScrollArea.Root`](scroll-area.md).

| Member                            | Kind               |                                                                                                                 |
| --------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `stickToBottom`, `stickThreshold` | property           | As `ScrollArea.Root`'s props of the same names.                                                                 |
| `atBottom`                        | read-only property | Whether the viewport is within `stickThreshold` of the bottom.                                                  |
| `scrollToBottom({ behavior })`    | method             | Scrolls to the bottom, `"instant"` under `prefers-reduced-motion: reduce`, and sticks to it again when enabled. |
| `atbottomchange`                  | event              | `detail.atBottom`, when `data-at-bottom` changes.                                                               |

It also takes the invoker command `--scroll-to-bottom`, which `ScrollArea.JumpToBottom` sends.

For an external button set `command="--scroll-to-bottom"` and `commandfor` to the root's
`id`. On scroll and resize the element updates thumb sizes and positions, the corner and
overflow measurements. A horizontal thumb starts on the right in RTL. Pressing the track
centres its thumb under the pointer. The wheel over a scrollbar scrolls the viewport,
then the page at the limit.

`MutationObserver` and `ResizeObserver` follow new and growing content. Scrolling upward
with the wheel, touch, keys, track or thumb pauses following immediately. Returning within
`stickThreshold` of the bottom resumes it.

### lu-slider

`SliderElement` and `SliderElementEventMap`.

Rendered by [`Slider.Root`](slider.md).

| Member  | Kind     |                                                                                                    |
| ------- | -------- | -------------------------------------------------------------------------------------------------- |
| `value` | property | The value, or the values with two thumbs or more. Setting it moves the thumbs, and fires no event. |

A thumb the user moves fires `input` and `change`, which bubble.

After upgrade `aria-valuemin` and `aria-valuemax` report keyboard limits. They follow
neighbours for `none` and `swap`, and allow for every gap with `push`. Native bounds
span the track. A blocked move emits neither event. The script updates `aria-valuetext`,
the indicator and the output even after reset. In swap mode a native drag retains its
original thumb, which stays put as it passes the value on.

With `edge` the track joins the centres of the end thumbs inside the input. With
`center` the track spans the control and the inputs extend half a thumb beyond each
end. The theme insets the control by that amount to keep thumbs inside the slider.

### lu-splitter

`SplitterElement` and `SplitterElementEventMap`.

Rendered by [`Splitter.Root`](splitter.md).

| Member                                              | Kind                |                                                                      |
| --------------------------------------------------- | ------------------- | -------------------------------------------------------------------- |
| `sizes`                                             | property            | The panels' sizes, in percent. Setting it fires no event.            |
| `togglePanel()`, `collapsePanel()`, `expandPanel()` | method              | Collapse or expand a panel, by `id` or element, and fire the events. |
| `sizeschange`                                       | event               | When the user changes the sizes.                                     |
| `collapsedchange`                                   | event, on the panel | When a panel collapses or expands.                                   |

Neither `sizeschange` on the root nor `collapsedchange` on a panel bubbles.
During a drag both the root and the active handle carry `data-dragging`.

### lu-steps

`StepsElement` and `StepsElementEventMap`.

Rendered by [`Steps.Root`](steps.md).

| Member                            | Kind     |                                                                        |
| --------------------------------- | -------- | ---------------------------------------------------------------------- |
| `step`                            | property | The active step, from `0`; `count` once every step is complete.        |
| `count`, `linear`, `orientation`  | property | As `Steps.Root`'s props of the same names.                             |
| `goTo(index)`, `next()`, `prev()` | method   | Move to a step, the next one or the previous one, and fire the events. |
| `stepchange`                      | event    | `detail.step`, when the active step changes.                           |
| `stepcomplete`                    | event    | `detail.step`, when the active step reaches `count`.                   |

### lu-tabs

`TabsElement` and `TabsElementEventMap`.

Rendered by [`Tabs.Root`](tabs.md).

| Member        | Kind     |                                                                                           |
| ------------- | -------- | ----------------------------------------------------------------------------------------- |
| `value`       | property | The selected tab's `value`, or `null` when none is selected; setting it selects that tab. |
| `valuechange` | event    | When the user changes the selection, so `bind:value` works on the element too.            |

The list supplies `data-activate-on-focus` and `data-loop-focus="false"`. Before upgrade
the tab named by `value` or `defaultValue` is the tab stop, even if disabled, otherwise the
first enabled tab. On upgrade and whenever the selection becomes disabled, the first enabled
tab replaces a disabled selection. With all tabs disabled, none is selected and the first
is the tab stop.

The selected tab carries the root's CSS anchor, so the indicator can render
at first paint without shifting. The script measures the tab from the list's padding edge and
writes the [indicator properties](tabs.md#headless) on the root. It updates them on selection, tab or list resize,
and changes to `dir`. These measurements take precedence over the anchor, allow transitions
and work when anchor positioning is unavailable. The list uses `isolation: isolate` and the
indicator uses `z-index: -1` to stay behind the text.

### lu-toast-viewport

`ToastViewportElement` and `ToastViewportElementEventMap`.

Rendered by [`Toast.Viewport`](toast.md): the toasts' region, in the top layer
(`popover="manual"`).

| Member    | Kind                            |                                                                                            |
| --------- | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `toasts`  | read-only property              | Its toasts.                                                                                |
| `close()` | method                          | Closes a toast, as its close button does.                                                  |
| `close`   | event, on the toast, cancelable | When a toast should close; `event.preventDefault()` keeps it open, with its timer stopped. |

The manual popover survives light dismissal of other popovers. Since a modal makes
outside content inert, the viewport moves inside the topmost modal and returns when
it closes or leaves the page. It sets `--lu-toast-stack-block-size` on the document root
to the height of visible toasts. `scroll-padding-block-end` keeps focused controls clear
of them (WCAG 2.4.11).

Safari's VoiceOver can miss text inserted with a live region. Like Base UI, the script
adds an invisible word joiner 250ms after each toast appears, including server-rendered
toasts on upgrade. That change prompts the announcement.

The close button, Escape, a swipe or a timeout dispatches `close` on the toast. Cancelling via
`on:close` leaves it open until the next close. Otherwise the script or manager waits
for exit animations before removal.

For example, animate a toast with `class="toast"` using the swipe offsets.

```css
@media (prefers-reduced-motion: no-preference) {
  .toast {
    translate: var(--lu-toast-swipe-movement-x, 0) var(--lu-toast-swipe-movement-y, 0);
    transition:
      opacity 200ms,
      translate 200ms;
  }
  .toast:is([data-starting-style], [data-ending-style]) {
    opacity: 0;
  }
  .toast[data-swiping] {
    transition: none;
  }
}
```

### lu-toggle-group

`ToggleGroupElement` and `ToggleGroupElementEventMap`.

Rendered by [`ToggleGroup`](toggle-group.md).

| Member          | Kind                                      |                                                                                                        |
| --------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `value`         | property                                  | The pressed toggles' values. Setting it presses those toggles, and fires no event.                     |
| `multiple`      | property                                  | Whether several toggles can be pressed; reflects the `multiple` attribute.                             |
| `valuechange`   | event                                     | After the user presses or releases a toggle.                                                           |
| `pressedchange` | event, on the toggle, bubbles, cancelable | `detail.pressed`, before a press changes the toggle; `event.preventDefault()` cancels the whole press. |

Before any button changes, each affected toggle emits `pressedchange`. In a single-selection
group, cancelling the release of the old toggle also prevents pressing the new one.

When the tab stop disappears or becomes disabled, or the group becomes enabled, the first
pressed button takes focus on entry. If none is pressed, the first enabled one does.

### lu-toolbar

`ToolbarElement` and `ToolbarElementEventMap`.

Rendered by [`Toolbar.Root`](toolbar.md): a `role="toolbar"` that moves focus between its items,
with `data-orientation` and `data-loop-focus`. No properties or events of its own.

The script gives one item `tabindex="0"` and the others `-1`, even when a panel reveals
the toolbar just before focus enters. If the current item disappears, becomes hidden or
is natively disabled, the first available item takes over. After Tab leaves an input without
a readable caret position, focus returns to the last command or the first available one.
Keys already handled by an item, such as a menu trigger, stay with it.

## Related

- [UI components](README.md): the approach, styling and the list of components.
- [Theming](theming.md): the default theme's classes and custom properties.
- [Custom elements](https://lumiose.dev/docs/guides/web-components/): using custom elements in
  Lumiose JSX.
