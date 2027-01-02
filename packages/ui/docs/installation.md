# Installation

> Add `@lumiose/ui` and import `@lumiose/ui/styles.css` once in the root layout. The default theme is optional.

**Status:** in development, on npm with its own 0.x versions, apart from the version the other
Lumiose packages share.

## Add the package

`@lumiose/ui` needs a Lumiose app: it ships its components as TSX, which the app's build compiles
with the app's own code, and `lumiose` is its peer dependency. Install it from npm:

```sh
pnpm add @lumiose/ui
```

For a new app, `create-lumiose --ui` requests `@lumiose/ui` at `^0.5.0` or a newer range
matching its component copies. It imports the stylesheets in the root layout and adds
the UI agent files (the `lumiose-ui` skill and a UI part in `AGENTS.md`).
In an app that already depends on it, `lumiose agents init` adds those agent files.

## Install an editor theme

Copy a link from the [theme editor](https://lumiose.dev/ui/theme-editor/) and replace
`<link>`, keeping the quotes. Pick the command for a new app or an existing one.

```sh
# New app, including Button and Card
pnpm create lumiose my-app --theme '<link>'

# Inside an existing Lumiose app
npx lumiose ui theme '<link>'
```

Editor themes require `@lumiose/ui` 0.5.0 or later. Both commands request `^0.5.0`
when adding UI. A newer starter can request a newer range to match its component copies.
In an existing app, the CLI keeps the UI dependency you already declared.

Both commands read the selection locally. Installing `@lumiose/ui` and the selected
Fontsource packages may need a registry connection. The root layout, or the only page
in a minimal app, imports `src/ui-theme.css` after the UI stylesheets. The same selection
works in light and dark modes.

### Load the fonts locally

For Inter and Instrument Serif, the commands handle the following setup. System fonts
need no package, and roles that share a family use one import.

```sh
pnpm add @fontsource-variable/inter @fontsource/instrument-serif
```

```css
/* src/ui-theme.css */
@import "@fontsource-variable/inter";
@import "@fontsource/instrument-serif";

:root {
  --lu-font-body: "Inter Variable", sans-serif;
  --lu-font-heading: "Instrument Serif", Georgia, serif;
}
```

The Inter import includes variable weights. Instrument Serif supplies weight 400.
The app serves both locally, even if the editor preview used Google Fonts.

### Change an installed theme

```sh
npx lumiose ui theme '<link>'
```

Repeating the command with the same selection leaves the app unchanged. Another link can
replace an unedited `src/ui-theme.css`. If you edited the file, move it aside or merge the
new theme manually. The command keeps [component copies](themed-components.md) and
`tokens.css`. Older copies use the tokens they recognize. Compare their CSS with the
current templates in `node_modules/@lumiose/ui/themed/` to adopt new roles. If your
copies lack the heading and code font rules, run `npx lumiose ui add typography` to
add those styles to `ui.css`.

> **Troubleshooting:** Copy the complete link, including the part after `#`. For an unsupported
> version, update the CLI and UI package or copy a fresh link from the editor.

On a fresh checkout, the command checks the declared UI version before adding fonts.
If the range allows an older UI or refers to a workspace package, install the project's
dependencies first so the command can check the actual package.

## Import the stylesheets

Import the structural CSS once in the root layout (`src/routes/layout.stsx`) so every page
has it. Add the default theme if you want its look.

```ts
import "@lumiose/ui/styles.css";
import "@lumiose/ui/themes/default.css"; // optional: the default theme
```

They sit in cascade layers, so your own CSS overrides them without specificity games
([Theming](theming.md#cascade-layers)). The default theme also paints the page in its colours, light
or dark, so the app needs no page background of its own.

For the theme's look without writing its classes, add [themed components](themed-components.md)
instead: `lumiose ui add button card` copies them into `src/components/ui/`, and the layout
imports their `ui.css` in place of `themes/default.css`.

`lumiose check` warns with [LUM3022](https://lumiose.dev/docs/errors/LUM3022/) when a
page renders UI components without structural CSS. The theme alone leaves popups and
panels without their positioning and hiding rules.

### Load individual stylesheets

You can choose per-component entries instead, such as `@lumiose/ui/dialog.css` for a
page that only uses Dialog. Check the package exports before adding an entry. Some
components have none, and LUM3022 checks only whether any structural CSS reaches the page.

```ts
import "@lumiose/ui/dialog.css";
```

## Use a component

Import a component from `@lumiose/ui` (or its own entry, `@lumiose/ui/popover`) and compose its
parts. A server page sends HTML and loads the small scripts its components need.
The [capability matrix](#component-capabilities) shows which interactions work before those
scripts load. With the default theme, the `lu-` classes give it its look.

```tsx check
import { Popover } from "@lumiose/ui";

export function Help() {
  return (
    <Popover.Root>
      <Popover.Trigger class="lu-button">Help</Popover.Trigger>
      <Popover.Popup class="lu-popover">
        <Popover.Title>Help</Popover.Title>
        <Popover.Description>
          Server HTML: this popover opens without JavaScript.
        </Popover.Description>
      </Popover.Popup>
    </Popover.Root>
  );
}
```

To keep a component's state in a signal (`bind:open`, `bind:value`), render it inside an
[island](https://lumiose.dev/docs/concepts/islands/). Each component's page lists its parts,
props, keyboard contract and what works without JavaScript.

## Component capabilities

Choose [Select](select.md) if people need to change a choice without JavaScript.
[Combobox](combobox.md) shows and submits the initial selection. Its script lets people filter
a long list and choose a different value without an island.

- **Server HTML** includes the initial markup. Dialogs start closed. Virtual views render only
  the first `initial` items, which defaults to zero.
- **Without JavaScript** assumes browser support for the native features in each linked section.
  Dialog buttons need invoker commands, outside clicks on dialogs need `closedby`, and popover triggers
  need popover support. Without CSS anchor positioning, precise placement needs the script.
- **Without an island** includes the component’s own scripts. Put your event handlers, custom
  filters and reactive state in an island.
- The **Signal bindings** column lists two-way props. Use `bind:value` or pair `value` with `onValueChange`
  in an island. A part name identifies where to bind, as in `Input.value` on `DateField.Input`.
  A dash means no two-way prop. You can still pass a signal’s value to a display such as Meter.

| Component                                                                      | Server HTML | Without JavaScript                                    | Without an island                 | Signal bindings                                                        |
| ------------------------------------------------------------------------------ | ----------- | ----------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| [Accordion](accordion.md#without-javascript-and-the-elements-script)           | Yes         | Native disclosures                                    | Yes                               | `value`                                                                |
| [Alert](alert.md#without-javascript)                                           | Yes         | Banner and role                                       | Yes                               | —                                                                      |
| [Angle Slider](angle-slider.md#without-javascript)                             | Yes         | Angle shown. `Input` edits and submits degrees        | Yes                               | `value`                                                                |
| [Autocomplete](autocomplete.md#without-javascript-and-the-elements-script)     | Yes         | Text submits. No suggestions                          | Yes, except virtual views         | `value`, `open`                                                        |
| [Avatar](avatar.md#without-javascript-and-the-client-script)                   | Yes         | Fallback if no image source                           | Yes                               | —                                                                      |
| [Breadcrumb](breadcrumb.md#without-javascript)                                 | Yes         | Links and current page                                | Yes                               | —                                                                      |
| [Button](button.md#without-javascript-and-the-client-script)                   | Yes         | Submit and reset. Focusable disabled buttons can act  | Yes                               | —                                                                      |
| [Checkbox](checkbox.md#without-javascript-and-the-client-script)               | Yes         | Toggles and submits. Read-only needs JS               | Yes                               | `checked`                                                              |
| [Checkbox Group](checkbox-group.md#without-javascript-and-the-client-script)   | Yes         | Boxes submit. Parent cannot toggle them               | Yes                               | `value`                                                                |
| [Clipboard](clipboard.md#without-javascript)                                   | Yes         | Manual copy from Input                                | Copy in a secure context          | `value`                                                                |
| [Collapsible](collapsible.md#without-javascript-and-the-client-script)         | Yes         | Native disclosure                                     | Yes                               | `open`                                                                 |
| [Color Field](color-field.md#without-javascript)                               | Yes         | Pick, submit and reset                                | Yes                               | `value`                                                                |
| [Combobox](combobox.md#without-javascript-and-the-elements-script)             | Yes         | Selection shown and submitted. No popup               | Yes, except virtual views         | `value`, `open`                                                        |
| [Command](command.md#without-javascript)                                       | Yes         | Popup and links only                                  | Filtering and links               | `value`, `open`                                                        |
| [Context Menu](context-menu.md#without-javascript-and-the-client-script)       | Yes         | Browser menu only                                     | Navigation and selection          | `open`, `CheckboxItem.checked`, `RadioGroup.value`, `SubmenuRoot.open` |
| [Date Field](date-field.md#without-javascript)                                 | Yes         | Native picker submits                                 | Yes                               | `Input.value`                                                          |
| [Dialog](dialog.md#without-javascript-and-the-client-script)                   | Yes         | Invokers work. Initial open waits for hydration       | Yes                               | `open`                                                                 |
| [Drawer](drawer.md#without-javascript-and-the-client-script)                   | Yes         | Dialog invokers. No swipe                             | Yes                               | `open`                                                                 |
| [Editable](editable.md#without-javascript)                                     | Yes         | Edit and submit                                       | Yes                               | `value`, `editing`                                                     |
| [Field](field.md#without-javascript-and-the-fields-script)                     | Yes         | Native validation and server errors                   | Built-in checks and inline errors | `Control.value`                                                        |
| [Fieldset](fieldset.md#without-javascript)                                     | Yes         | Legend and disabled state                             | Yes                               | —                                                                      |
| [File Upload](file-upload.md#without-javascript-and-the-elements-script)       | Yes         | Picker, filename and multipart upload                 | Yes                               | `files`                                                                |
| [Form](form.md#without-javascript)                                             | Yes         | Post, show errors and refill                          | Yes                               | —                                                                      |
| [Inline Autocomplete](inline-autocomplete.md#without-javascript)               | Yes         | Text submits. No suggestions                          | Yes                               | `open`, `Input.value`, `Textarea.value`                                |
| [Input](input.md#without-javascript)                                           | Yes         | Type, validate and submit                             | Yes                               | `value`                                                                |
| [Input Group](input-group.md#without-javascript)                               | Yes         | Input works. Icons cannot focus it                    | Yes                               | —                                                                      |
| [Listbox](listbox.md#without-javascript-and-the-client-script)                 | Yes         | Initial selection shown and submitted                 | Yes                               | `value`                                                                |
| [Marquee](marquee.md#without-javascript)                                       | Yes         | Scroll one copy manually                              | Yes                               | `paused`                                                               |
| [Menu](menu.md#without-javascript-and-the-client-script)                       | Yes         | Popup and links. No commands or arrow keys            | Navigation and selection          | `open`, `CheckboxItem.checked`, `RadioGroup.value`, `SubmenuRoot.open` |
| [Menubar](menubar.md#without-javascript-and-the-client-script)                 | Yes         | Tab to each trigger to open its menu                  | Yes                               | —                                                                      |
| [Meter](meter.md#without-javascript)                                           | Yes         | Reading and label                                     | Yes                               | —                                                                      |
| [Navigation Menu](navigation-menu.md#without-javascript-and-the-client-script) | Yes         | Links and click-to-open panels                        | Yes                               | `value`                                                                |
| [Number Field](number-field.md#without-javascript-and-the-elements-script)     | Yes         | Native number. Formatted input submits typed text     | Yes                               | `value`                                                                |
| [OTP Field](otp-field.md#without-javascript-and-the-elements-script)           | Yes         | Slots, editing, autofill and submission               | Yes                               | `value`                                                                |
| [Pagination](pagination.md#without-javascript)                                 | Yes         | Links only                                            | Links only                        | —                                                                      |
| [Password Field](password-field.md#without-javascript)                         | Yes         | Masked input submits. No reveal                       | Yes                               | `visible`, `Input.value`                                               |
| [Popover](popover.md#without-javascript-and-the-client-script)                 | Yes         | Click only. No hover                                  | Yes                               | `open`                                                                 |
| [Preview Card](preview-card.md#without-javascript-and-the-client-script)       | Yes         | Link only                                             | Yes                               | `open`                                                                 |
| [Progress](progress.md#without-javascript)                                     | Yes         | Initial bar or circle                                 | Yes                               | —                                                                      |
| [Radio Group](radio-group.md#without-javascript-and-the-client-script)         | Yes         | Native choice and submission. Read-only needs JS      | Yes                               | `value`                                                                |
| [Scroll Area](scroll-area.md#without-javascript-and-the-elements-script)       | Yes         | Native scrolling. Start at the end where supported    | Yes                               | —                                                                      |
| [Select](select.md#without-javascript-and-the-client-script)                   | Yes         | Pick, validate, reset and submit                      | Yes                               | `value`                                                                |
| [Separator](separator.md#without-javascript-and-the-client-script)             | Yes         | Full divider                                          | Yes                               | —                                                                      |
| [Slider](slider.md#without-javascript-and-the-elements-script)                 | Yes         | Ranges submit. Thumbs can cross and labels stay fixed | Yes                               | `value`                                                                |
| [Spinner](spinner.md#without-javascript)                                       | Yes         | Status and label                                      | Yes                               | —                                                                      |
| [Splitter](splitter.md#without-javascript)                                     | Yes         | Initial sizes only                                    | Yes                               | `sizes`, `Panel.collapsed`                                             |
| [Steps](steps.md#without-javascript)                                           | Yes         | Links and current panel only                          | Yes                               | `step`                                                                 |
| [Switch](switch.md#without-javascript-and-the-client-script)                   | Yes         | Toggles and submits. Read-only needs JS               | Yes                               | `checked`                                                              |
| [Tabs](tabs.md#without-javascript-and-the-elements-script)                     | Yes         | Selected panel only                                   | Yes                               | `value`                                                                |
| [Textarea](textarea.md#without-javascript)                                     | Yes         | Native edit and submit                                | Yes                               | `value`                                                                |
| [Toast](toast.md#without-javascript-and-the-elements-script)                   | Yes         | Stays until navigation                                | Server notices only               | —                                                                      |
| [Toggle](toggle.md#without-javascript)                                         | Yes         | Initial state only                                    | In a group only                   | `pressed`                                                              |
| [Toggle Group](toggle-group.md#without-javascript-and-the-elements-script)     | Yes         | Initial states only                                   | Yes                               | `value`                                                                |
| [Toolbar](toolbar.md#without-javascript-and-the-elements-script)               | Yes         | Tab to each item                                      | Yes                               | —                                                                      |
| [Tooltip](tooltip.md#without-javascript-and-the-client-script)                 | Yes         | Accessible description only                           | Yes                               | `open`                                                                 |
| [Virtual Grid](virtual-grid.md#without-javascript)                             | Yes         | Initial cells and estimated height                    | No                                | —                                                                      |
| [Virtual List](virtual-list.md#without-javascript)                             | Yes         | Initial rows and estimated height                     | No                                | —                                                                      |
| [Virtual Table](virtual-table.md#without-javascript)                           | Yes         | Header, initial rows and a spacer                     | No                                | —                                                                      |

## Differences from Base UI

When porting from Base UI 1.9, use the element shown in each component’s Anatomy section.
Parts that accept `render` list it in their API table. There is no `asChild`. Native dialogs and popovers use the
browser’s top layer. Use `::backdrop` and placement props on the popup in place of separate
`Portal`, `Backdrop` and `Positioner` parts.

The table covers the main differences and names that now match. “Extra component” marks
components outside that Base UI set. For table styling, use
[`data-selected` on rows](theming.md#table).

| Component                                                    | What to use in Lumiose                                                                                           |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| [Accordion](accordion.md#anatomy)                            | Each item is a `<details>`. The `Header` heading sits inside `<summary>`.                                        |
| [Alert](alert.md#api)                                        | Extra component. Set `live` to choose a status, alert or static note.                                            |
| [Angle Slider](angle-slider.md#api)                          | Extra component. Choose a ring or dial. Add a number input for forms and markers for ticks.                      |
| [Autocomplete](autocomplete.md#api)                          | Write suggestions as children. The input submits its text and shares Combobox’s script.                          |
| [Avatar](avatar.md#api)                                      | The image stays mounted and starts loading in the server HTML.                                                   |
| [Breadcrumb](breadcrumb.md#anatomy)                          | Extra component. A navigation landmark contains an ordered list of links.                                        |
| [Button](button.md#api)                                      | Always a `<button>`. Style a link for navigation. Use `disabled` alone to block clicks before scripts load.      |
| [Checkbox](checkbox.md#api)                                  | Style the native input’s mark. There is no `Indicator` part.                                                     |
| [Checkbox Group](checkbox-group.md#api)                      | One `<fieldset>` and shared `name`. There is no group-wide `required`. Check for a selection in the form action. |
| [Clipboard](clipboard.md#api)                                | Extra component. Copy a value or target element and show timed feedback.                                         |
| [Collapsible](collapsible.md#anatomy)                        | A `<summary>` toggles its parent `<details>`. The panel stays in the document.                                   |
| [Color Field](color-field.md#api)                            | Extra component. The native color input always has a value, even with `required`.                                |
| [Combobox](combobox.md#api)                                  | Use string values and child options. `itemToStringLabel` resolves missing labels. The list can be its own popup. |
| [Command](command.md#api)                                    | Extra component. Uses `loopFocus` and `closeOnClick`. The cancelable event is `itemselect`.                      |
| [Context Menu](context-menu.md#anatomy)                      | Reuses Menu’s parts. The popup anchors to a point at the pointer.                                                |
| [Date Field](date-field.md#api)                              | Extra component. Choose a native date or time type and bind the string on `Input`.                               |
| [Dialog](dialog.md#api)                                      | Use `role="alertdialog"` on the same `Root`. A native modal `<dialog>` replaces the portal and backdrop parts.   |
| [Drawer](drawer.md#without-javascript-and-the-client-script) | Modal only. No snap points, swipe area, page indent, keyboard provider or detached triggers.                     |
| [Editable](editable.md#api)                                  | Extra component. Use `onEditingChange` and `onValueCommitted`. The empty preview uses `data-placeholder`.        |
| [Field](field.md#api)                                        | Native constraints apply. Custom `validate` gets one value and can return a single message.                      |
| [Fieldset](fieldset.md#api)                                  | A native `<legend>` names the fieldset.                                                                          |
| [File Upload](file-upload.md#api)                            | Extra component. File limits, drop handling and removal work with the native file list.                          |
| [Form](form.md#api)                                          | Use native submission and Lumiose actions. Pass `errors` and `values` back after failure.                        |
| [Inline Autocomplete](inline-autocomplete.md#api)            | Extra component. Trigger characters start a query at the caret in an input or textarea.                          |
| [Input](input.md#api)                                        | Same native control. `bind:value` pairs `value` with `onValueChange`.                                            |
| [Input Group](input-group.md#api)                            | Extra component. Place addons around a child control and bind the control itself.                                |
| [Listbox](listbox.md#api)                                    | Use string values and the theme’s selection mark. With `multiple`, each choice toggles independently.            |
| [Marquee](marquee.md#api)                                    | Extra component. Set speed, direction and pause behavior on the strip.                                           |
| [Menu](menu.md#api)                                          | The page stays scrollable. `LinkItem` closes the menu by default. Placement goes on `Popup`.                     |
| [Menubar](menubar.md#api)                                    | No bar-wide `modal` or `disabled`. Disable individual triggers and bind each Menu.                               |
| [Meter](meter.md#api)                                        | The native `<meter>` draws the track and indicator. There is no `Indicator` part.                                |
| [Navigation Menu](navigation-menu.md#api)                    | Each `Content` is a separate popover. There is no shared `Viewport` or `Popup`.                                  |
| [Number Field](number-field.md#api)                          | The native number input is the default. Scrubbing uses the real pointer and has no `ScrubAreaCursor`.            |
| [OTP Field](otp-field.md#api)                                | One native input owns the code. Each `Slot` displays a character.                                                |
| [Pagination](pagination.md#api)                              | Extra component. Set `href` for links or use buttons with handlers in an island.                                 |
| [Password Field](password-field.md#api)                      | Extra component. Bind visibility on `Root` and the password on `Input`.                                          |
| [Popover](popover.md#api)                                    | Use native popovers or a modal dialog. Set placement on `Popup`. No `Arrow`, `Backdrop` or `Viewport`.           |
| [Preview Card](preview-card.md#api)                          | Focus can open the preview. Each link owns its card. No detached triggers, `Arrow` or `Backdrop`.                |
| [Progress](progress.md#api)                                  | The native `<progress>` draws the bar without an `Indicator`. Circular progress adds SVG parts.                  |
| [Radio Group](radio-group.md#api)                            | A fieldset contains native radio inputs. Style `:checked` on each input without an `Indicator`.                  |
| [Scroll Area](scroll-area.md#api)                            | The viewport takes focus on overflow. `stickToBottom` can follow new content.                                    |
| [Select](select.md#api)                                      | One value in a native `<select>`. The browser owns the picker and keyboard. Use Combobox for multiple values.    |
| [Separator](separator.md#api)                                | Always an `<hr>`. Horizontal orientation is implicit.                                                            |
| [Slider](slider.md#api)                                      | Each thumb is a range input. `thumbAlignment` defaults to `"edge"`. Label each thumb directly.                   |
| [Spinner](spinner.md#api)                                    | Extra component. A status element has a localized label.                                                         |
| [Splitter](splitter.md#api)                                  | Extra component. Bind sizes on the root and collapse state on each panel.                                        |
| [Steps](steps.md#anatomy)                                    | Extra component. Read `data-complete`, `data-current` and `data-incomplete` on steps.                            |
| [Switch](switch.md#api)                                      | Style the checkbox with the switch role. It has no separate `Thumb` part.                                        |
| [Tabs](tabs.md#api)                                          | String values pair tabs and panels. Inactive panels stay mounted and hidden.                                     |
| [Textarea](textarea.md#api)                                  | Extra component. `autoResize` uses CSS field sizing with a script fallback.                                      |
| [Toast](toast.md#api)                                        | Use `status` or `alert` live regions in place of non-modal dialogs. The manager runs in an island.               |
| [Toggle](toggle.md#without-javascript)                       | A standalone Toggle needs an island to change. Toggle Group can manage it on a server page.                      |
| [Toggle Group](toggle-group.md#api)                          | Native disabled buttons drop out of the arrow-key order.                                                         |
| [Toolbar](toolbar.md#api)                                    | Place Menu and Popover triggers directly in the bar. Use `nativeButton={false}` for a non-native button.         |
| [Tooltip](tooltip.md#api)                                    | Tooltips share timing without a `Provider`. The trigger always references its description.                       |
| [Virtual Grid](virtual-grid.md#api)                          | Extra component. Supply a cell function and fixed or responsive columns.                                         |
| [Virtual List](virtual-list.md#api)                          | Extra component. Supply a keyed row function and a fixed or measured size.                                       |
| [Virtual Table](virtual-table.md#anatomy)                    | Extra component. Spacer rows reserve height around the visible rows in a native table.                           |

## Browsers

`@lumiose/ui` targets [Baseline newly available](https://web.dev/baseline) features, which the
current release of every major browser supports, such as popover, invoker commands and CSS anchor
positioning. A feature outside Baseline, such as customizable `<select>`, is an enhancement: the
component works without it on the native element underneath. Each component page's browser
support callout names what it relies on.

## Related

- [UI components](README.md): the approach and the components.
- [Themed components](themed-components.md): the default theme's components, copied into your app.
- [Theming](theming.md): the default theme's classes and `--lu-` properties, and your own CSS.
- [Getting started](https://lumiose.dev/docs/getting-started/): a new Lumiose app.
