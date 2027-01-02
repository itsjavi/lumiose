# UI components

> `@lumiose/ui`: accessible, unstyled UI primitives built on native elements (`<dialog>`, popover, invoker commands, CSS anchor positioning), server-rendered without hydration. Style them with your own CSS or the optional default theme.

**Status:** in development. `@lumiose/ui` is on npm and keeps its own 0.x versions, apart from
the version all other Lumiose packages share. The goal for its 1.0 is parity with [Base UI](https://base-ui.com)'s components; the
table below lists them as they land.

These pages ship in the package, in `node_modules/@lumiose/ui/docs`, so they match the installed
version, and the Lumiose site renders them with a live demo of each example at
[lumiose.dev/ui](https://lumiose.dev/ui/). Start with [Installation](installation.md),
[Themed components](themed-components.md), [Composition](composition.md), [Theming](theming.md), [Typography](typography.md)
and [Testing](testing.md). For coding agents, `llms.txt` indexes them and `llms-full.txt` holds them all.
Run `lumiose docs ui` for the index or `lumiose docs dialog` for one page. With the MCP server,
call `ui_components()` for export names, summaries, topics and
[component capabilities](installation.md#component-capabilities), then
`ui_components({ name: "Dialog" })` for its imports, parts, props, events and styling hooks.
Run `lumiose agents init` to add a UI section to `AGENTS.md` and the `lumiose-ui` skill.
Every component page starts with Examples, followed by Anatomy, Headless, Keyboard and focus,
Without JavaScript, Related and API. Look for script sizes and browser notes in callouts.

## Approach

- **Native first.** A component renders the element the platform already has for the job: a
  `<dialog>` opened by an invoker command, a popover, a `<button>`. Those work in server HTML
  before any script loads, and keep the browser's own keyboard handling and focus management.
- **Custom elements only where the platform falls short.** Keyboard navigation in a menu or the
  filtering of a combobox need script: those components render a light-DOM custom element with a
  `lu-` tag that upgrades the server HTML in place. A page is meant to load only the definitions
  of the elements it renders, and no island runtime for them (in development, with those
  components). The elements are an implementation detail: style the parts through `class` and
  their state. [How it works](how-it-works.md) explains them and lists each element's properties
  and events.
- **Small scripts for native gaps.** Where a native element falls short of Base UI's behaviour, a
  small script closes the gap, such as Dialog's right-click and touch handling. The component
  still works without it; a page that renders the component loads it once, without the island
  runtime.
- **Parts.** Each component is a set of parts named as in Base UI (`Dialog.Root`, `Dialog.Trigger`,
  `Dialog.Popup`, …). Every part that renders an element takes that element's props (`class`,
  `style`, `aria-*`, events) and passes them through. A native handler you pass for an event the
  part listens to as well (`on:input`, `on:change`, `on:toggle`, …) runs first, then the part's own,
  which calls the component's callback: both run once, in one batch. A delegated one (`onInput`)
  runs later, when the event reaches the document, in a batch of its own. A part finds its `Root`
  through context, so a `Root` and its parts render on the same side of an island boundary, even
  where the JSX nests them. A part the page passes to an island as a slot (children or a JSX prop)
  renders in the page, outside the `Root` the island renders, and the server throws "Combobox parts
  must be inside <Combobox.Root>"; an island inside a `Root` the page renders does not see that
  `Root` either. Pass the data as props and render the `Root` and its parts inside the island
  ([Islands](https://lumiose.dev/docs/concepts/islands/)).
- **Signals.** A component's state is a prop and a callback: `open` with `onOpenChange`, `checked`
  with `onCheckedChange`, `value` with `onValueChange`. Pass a signal's value and write it back in
  the callback to keep both in sync, or leave both out and the element keeps its own state. Custom
  elements report changes with lowercase DOM events, like native ones: `openchange`,
  `checkedchange` and `change`. The callbacks run inside `batch()`, as event handlers do: what
  they write renders together, and the DOM is current as soon as the event returns.
- **Keyboard contracts.** Each component follows its WAI-ARIA Authoring Practices pattern, and
  its end-to-end tests check the keys in its Keyboard and focus table.
- **A WCAG 2.2 AA target.** The components own semantics, keyboard and behaviour, and the default
  theme owns the visual criteria (contrast, non-text contrast, focus visible, target size). They
  are tested with axe and the keyboard in Chromium, and in Playwright's Firefox and WebKit when the
  UI changes; no screen-reader pass is recorded yet. [Accessibility](accessibility.md) has the
  dated coverage matrix and the known gaps.

This is the approach of [Timeless](https://timeless.build), ported to Lumiose.

## Styling

`@lumiose/ui` is **unstyled**: its stylesheets hold only what a component needs to work (display,
positioning and anchoring, the top layer, the CSS variables a component sets), in the `lu.core`
cascade layer. A look is opt-in: the default theme, or your own CSS. [Installation](installation.md)
shows the imports, and [Theming](theming.md) the layers, the theme's classes and custom properties,
and how to style the parts yourself.

### The default theme

`@lumiose/ui/themes/default.css` is a ready look with no opinions, for demos, prototypes and getting
started: black, white and greys, square corners, no shadows and one accent colour you can set,
light and dark. Its classes (`lu-button`, `lu-dialog`, …) and its `--lu-`
custom properties, named as in shadcn/ui, are listed in [Theming](theming.md#the-default-theme).

### Themed components

The [themed components](themed-components.md) include Card, Badge, Kbd, KbdGroup, ButtonGroup,
Label, Empty, Table and Skeleton. Run `lumiose ui add card table skeleton` to copy those three into
your app. They apply the theme’s classes and accessibility attributes, and you own the files.

## Components

| Component                                     | Status                                                                                    |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Dialog, alert dialog](dialog.md)             | Available: native `<dialog>`, works without JavaScript                                    |
| [Popover](popover.md)                         | Available: native popover, works without JavaScript                                       |
| [Tooltip](tooltip.md)                         | Available: native hint popover, opened by its script                                      |
| [Menu](menu.md)                               | Available: popover menu, opens without JavaScript                                         |
| [Listbox](listbox.md)                         | Available. An inline list for picking one or several values.                              |
| [Combobox](combobox.md)                       | Available: `<lu-combobox>`, a form control that filters its options                       |
| [Select](select.md)                           | Available: native `<select>`, customizable where supported, no script but for `label`s    |
| [Tabs](tabs.md)                               | Available: server HTML with the full state, `<lu-tabs>` adds the keys                     |
| [Field](field.md)                             | Available: label, description, errors; native validation in the field                     |
| [Fieldset](fieldset.md)                       | Available: native `<fieldset>` and `<legend>`, no script                                  |
| [Form](form.md)                               | Available: native `<form>`, a form action's errors in its fields                          |
| [Input](input.md)                             | Available: native `<input>`, no script                                                    |
| [Input Group](input-group.md)                 | Available: a single frame around an input and its addons                                  |
| [Password Field](password-field.md)           | Available: a native password input with a visibility toggle                               |
| [Checkbox](checkbox.md)                       | Available: native checkbox, indeterminate and read-only                                   |
| [Checkbox Group](checkbox-group.md)           | Available: checkboxes with one value and a parent checkbox                                |
| [Radio Group](radio-group.md)                 | Available: native radios in a radiogroup fieldset                                         |
| [Switch](switch.md)                           | Available: native checkbox with the switch role                                           |
| [Collapsible](collapsible.md)                 | Available: native `<details>`, works without JavaScript                                   |
| [Accordion](accordion.md)                     | Available: native `<details>` items, `<lu-accordion>` adds animation hooks                |
| [Toast](toast.md)                             | Available: server-rendered or from a manager, `<lu-toast-viewport>` times and closes them |
| [Alert](alert.md)                             | Available: persistent inline status banner (`status`, `alert`, or `note`), no script      |
| [Spinner](spinner.md)                         | Available: inline loading indicator (`role="status"`), localized default label, no script |
| [Button](button.md)                           | Available: native `<button>`, focusable when disabled                                     |
| [Toggle](toggle.md)                           | Available: `<button aria-pressed>`, pressed by the component in an island                 |
| [Toggle Group](toggle-group.md)               | Available: `<lu-toggle-group>` presses its toggles and moves focus                        |
| [Progress](progress.md)                       | Available: native `<progress>`, indeterminate when unknown, no script                     |
| [Meter](meter.md)                             | Available: native `<meter>`, no script                                                    |
| [Slider](slider.md)                           | Available: native range inputs, `<lu-slider>` adds ranges and Page Up and Page Down       |
| [Angle Slider](angle-slider.md)               | Available: `<lu-angle-slider>`, 0°–359° ring or dial with optional numeric input          |
| [Number Field](number-field.md)               | Available: native number input, or a formatted spinbutton; press-and-hold buttons         |
| [Autocomplete](autocomplete.md)               | Available: free text with suggestions, on Combobox's `<lu-combobox>`                      |
| [OTP Field](otp-field.md)                     | Available: one native input under visual slots; autofill, paste, validation natively      |
| [File Upload](file-upload.md)                 | Available: native `<input type="file">`, dropzone, validation, and `DataTransfer` sync    |
| [Preview Card](preview-card.md)               | Available: a link whose hover or focus opens a card; the link works without JavaScript    |
| [Toolbar](toolbar.md)                         | Available: `<lu-toolbar>`, one tab stop across buttons, links, inputs and toggles         |
| [Scroll Area](scroll-area.md)                 | Available: native scrolling, custom scrollbars from `<lu-scroll-area>`                    |
| [Splitter](splitter.md)                       | Available: resizable panels with keyboard and pointer controls                            |
| [Context Menu](context-menu.md)               | Available: Menu at the pointer, opened by its script (right-click, long press, keys)      |
| [Drawer](drawer.md)                           | Available: a Dialog against an edge, works without JavaScript; its script adds the swipe  |
| [Separator](separator.md)                     | Available: native `<hr>`, horizontal or vertical, no script                               |
| [Avatar](avatar.md)                           | Available: an image over its fallback, `<lu-avatar>` follows its loading status           |
| [Breadcrumb](breadcrumb.md)                   | Available: `<nav>` trail with `<ol>`, `aria-current="page"` and hidden separators, no JS  |
| [Pagination](pagination.md)                   | Available: `<nav>` page links or island buttons with accessible disabled states, no JS    |
| [Menubar](menubar.md)                         | Available: Menus in a `role="menubar"`, `<lu-menubar>` moves between them                 |
| [Navigation Menu](navigation-menu.md)         | Available: a `<nav>` whose triggers open panels of links, works without JavaScript        |
| [Virtual List](virtual-list.md)               | Available: a `<ul>` that renders the rows near the viewport, in islands                   |
| [Virtual Grid](virtual-grid.md)               | Available: cells in auto-fill columns, fixed or measured rows, in islands                 |
| [Virtual Table](virtual-table.md)             | Available: table rows between spacer rows, with `aria-rowcount` and `aria-rowindex`       |
| [Virtualizer](virtualizer.md)                 | Available: `createVirtualizer()`, the headless primitive under the three, in islands      |
| [Textarea](textarea.md)                       | Available: native `<textarea>`, Field/Form wiring and optional `autoResize`               |
| [Inline Autocomplete](inline-autocomplete.md) | Available: `<lu-inline-autocomplete>`, `@`/`/`/`$` triggers anchored to the caret         |
| [Date Field](date-field.md)                   | Available: native `date`, `datetime-local`, `time`, `month`, `week` with trigger          |
| [Color Field](color-field.md)                 | Available: cross-browser swatch trigger over a native `<input type="color">`              |
| [Command](command.md)                         | Available: `<lu-command>`, inline, popover-triggered, or inside `Dialog.Popup`            |
| [Clipboard](clipboard.md)                     | Available: `<lu-clipboard>`, copies a value or target element with timed status           |
| [Editable](editable.md)                       | Available: `<lu-editable>`, inline single-line and multiline editing with preview         |
| [Steps](steps.md)                             | Available: `<lu-steps>`, horizontal and vertical multi-step wizard, links, and progress   |
| [Marquee](marquee.md)                         | Available: `<lu-marquee>`, constant-speed infinite scroll with inert clones and toggle    |

## Ids

The parts connect themselves by id (`for`, `aria-labelledby`, `aria-controls`, `popovertarget`,
`commandfor`), which they generate by default. Some parts keep their generated id because
an earlier part already points at it when the server renders the page.

In a [Field](field.md), `Field.Label` and the message `Field.Error` point at the control's
`id`. Set it on `Field.Control`, `Input`, `Textarea`, `Select.Root`, `Switch.Root` or
`Checkbox.Root`, or leave it out for a generated id. Angle Slider, Color Field, Date Field,
Clipboard, Editable, File Upload, Number Field, OTP Field and Password Field take the input's `id` on
their `Root`. Inside a Field, Slider's first thumb and the inputs of Combobox and Autocomplete
keep the id Field generates.

- **Your `id` names it**: the triggers of Accordion, Collapsible, Menu (and submenus) and Navigation
  Menu; Tabs' tabs; Combobox's `Label` and `Item`s; the `Title` and `Description` of a Dialog,
  Drawer or Popover (the popup renders them before its own attributes); Menu's `GroupLabel`; a
  Toast's `Root`; the
  `Label` of a Slider, Progress or Meter; and the elements that nothing points at (a Slider's
  `Root`, a Tabs or Accordion `Root`, a Toolbar, a Tooltip's trigger).
- **These parts generate their own id and omit `id` from their props.**
  - The `Popup` of Dialog, Drawer, Popover, Tooltip, Preview Card, Menu and Context Menu,
    and Navigation Menu's `Content`.
  - The `Panel` of Tabs, Accordion and Collapsible, Slider's `Thumb` and the `Track` of
    Progress and Meter.
  - Field's `Root`, `Label`, `Description` and `Error`.
  - The `Root`, `Popup` and `Empty` of Combobox, Autocomplete, Inline Autocomplete and Command.
    Combobox and Autocomplete also generate ids for `Input`, `List` and `GroupLabel`,
    Inline Autocomplete for `GroupLabel`, Command for `List` and Combobox for `Chips`.

To reach a popup or a panel from elsewhere (a `commandfor`, a `#hash` link), point at a part that
takes your `id`, such as a tab, or read the generated id from the rendered page.

## Right to left

There is no direction provider: every component reads the direction from the page, the `dir`
attribute on `<html>` or on any container around it, when it acts (TASK-385). Right to left:

- **Arrow keys** that move along a row swap: Tabs, Toggle Group, Toolbar, Menubar, Navigation
  Menu, Accordion's and Menu's submenu keys, a Radio group (the browser's), Slider and Number
  Field's scrub area (leftward goes up).
- **Placement** follows logical sides and alignment: `inline-start` and `inline-end` sides, and
  `align="start"` or `"end"`, mirror; `left` and `right` sides stay physical, as in Base UI.
- **Sliders and scrollbars** run from the right: a Slider's track and Indicator, a Scroll Area's
  horizontal thumb, a Progress or Meter bar (the indeterminate segment slides leftward).
- **Swipes** are physical: a Toast or a Drawer swiped right goes right in either direction.
- **The theme** uses logical properties (`inset-inline-*`, `margin-inline-*`, `border-inline-*`),
  so it mirrors with no extra rule. A numeric OTP Field keeps its slots left to right, as digits
  read in right-to-left scripts too.

The theme avoids `:dir()`, so it also mirrors in a project whose own `build.cssTarget` predates
`:dir()`: Lightning CSS, which minifies production CSS, then lowers it to a list of `:lang()`
selectors that misses a `dir` attribute. It uses `[dir="rtl"]` around the component instead, or
logical properties.

## Localisation

Built-in labels use the page's `<html lang>` on the server and in islands. Set `lang` on
one component to override the page, or supply your own text to override the translation.

```tsx check
import { Spinner } from "@lumiose/ui";

export function Loading() {
  return (
    <>
      <Spinner />
      <Spinner lang="fr" />
      <Spinner label="Buscando…" />
    </>
  );
}
```

On a page with `<html lang="es">`, the three status labels are "Cargando", "Chargement"
and "Buscando…". Lumiose sets the document language from the route locale when you configure
`i18n`. Otherwise it uses the `lang` in `src/document.stsx`. The default document uses English.

The first part of the language tag selects the translation, so `es-MX` uses `es`.
The supported languages are `en`, `es`, `fr`, `de`, `it`, `pt`, `ja`, `ko`, `zh` and `ar`.
Missing and unsupported languages fall back to English. For components with multiple parts,
set `lang` on `Root`, or on `Toast.Viewport` for the notifications region.

| English default                                      | Where                                                     | Override                                    |
| ---------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------- |
| "Notifications (F6)"                                 | [Toast](toast.md)`.Viewport`, the landmark's name         | `aria-label` on `Toast.Viewport`            |
| "Remove"                                             | [Combobox](combobox.md)`.Chips`, before each chip's label | `removeLabel` on `Combobox.Chips`           |
| "No file chosen"                                     | [File Upload](file-upload.md) when empty                  | `lang` on `FileUpload.Root`                 |
| "Remove"                                             | [File Upload](file-upload.md) before each file name       | `removeLabel` on `FileUpload.Root`          |
| "Jump to bottom"                                     | [Scroll Area](scroll-area.md)`.JumpToBottom`              | `aria-label` or children                    |
| "Toggle panel"                                       | [Splitter](splitter.md)`.CollapseTrigger`                 | `aria-label`, `aria-labelledby` or children |
| "Increase", "Decrease"                               | [Number Field](number-field.md)'s step buttons            | `aria-label` on each button                 |
| "Loading"                                            | [Spinner](spinner.md), the default status label           | `label` on `Spinner`                        |
| "Breadcrumb"                                         | [Breadcrumb](breadcrumb.md)`.Root`, the landmark's name   | `aria-label` on `Breadcrumb.Root`           |
| "Pagination"                                         | [Pagination](pagination.md)`.Root`, the landmark's name   | `aria-label` on `Pagination.Root`           |
| "Previous", "Next"                                   | [Pagination](pagination.md)`.Previous` and `.Next` labels | Children on `Pagination.Previous` / `.Next` |
| "Show password", "Hide password"                     | [Password Field](password-field.md)'s toggle button label | `showLabel`/`hideLabel`                     |
| "Choose date", "Choose date and time", "Choose time" | [Date Field](date-field.md)'s picker trigger label        | `aria-label`                                |
| "Copy", "Copied", "Copy failed"                      | [Clipboard](clipboard.md)'s trigger and status labels     | `aria-label` / `Clipboard.Status`           |
| "Choose color"                                       | [Color Field](color-field.md)'s fallback input label      | `Field.Label` / `aria-label`                |
| "Edit", "Save", "Cancel"                             | [Editable](editable.md)'s action button labels            | `aria-label` / children                     |
| "Completed", "Previous", "Next"                      | [Steps](steps.md)' completed status and nav button labels | `aria-label` / children                     |
| "Resize Sidebar", "Resize panel 1"                   | [Splitter](splitter.md) resize handles                    | `aria-label` / `aria-labelledby`            |
| "Pause", "Play"                                      | [Marquee](marquee.md)`.Toggle`'s pause/play button labels | `pauseLabel` / `playLabel`                  |

Validation messages are the browser's, in its language; a Field's `validate` and a form action's
errors are yours.

## Size

`@lumiose/ui` is opt-in, so its size is reported apart from the runtime's caps:
`pnpm --filter @lumiose/ui size` prints, per component, the JavaScript a server-rendered page loads
for its custom elements, the JavaScript an island that uses it loads, and its CSS (minified, gzip
and brotli). The scripts load as separate modules, in islands too: each component's script, and
the modules several scripts share (the dismissal model, the placement fallback, the hover timing),
each a file of its own, as an app's build splits them. The sizes on the component pages are those
files' brotli sizes added up. Shared modules load once, so adding rows can count the same file
twice. CSS and virtual components' island code have separate sizes.

Run `pnpm --filter @lumiose/ui docs:gen` after changing scripts, the default theme or browser
support. The class descriptions live in `scripts/classes.json` and the browser versions in
`scripts/browsers.ts`.

## Related

- [Web components](https://lumiose.dev/docs/guides/web-components/): custom elements in Lumiose pages and islands.
- [Islands](https://lumiose.dev/docs/concepts/islands/): where components run in the browser.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): `class`, events and `on:`.
