# Theming

> `@lumiose/ui` is unstyled: its stylesheets hold only what the components need to work. The optional default theme gives them a look, light and dark, through `--lu-` custom properties you can change; or style the parts with your own CSS.

## Build a theme

Try the [theme editor](https://lumiose.dev/ui/theme-editor/) on a working app. Start from
Blue or Monochrome. Choose a [block](https://lumiose.dev/ui/blocks/) and use Compare to see the
same edits in light and dark. Get theme gives you a link to reopen or
[install your selection](installation.md#install-an-editor-theme).

```sh
pnpm create lumiose my-app --theme '<link>'
npx lumiose ui theme '<link>'
```

The Blue preset pairs a Neutral base with a Blue primary. Pick **Base color** for surfaces,
text and borders. Pick **Primary color** for buttons, links, focus rings and their states.
For example, try Sand with Emerald. The editor generates both palettes and the site’s theme
switch changes the examples, including dialogs.

In **Advanced → Borders**, try **Subtle** for quieter dividers, **Bold** for stronger outlines
or **Primary** to tint the frames with the action colour. **Default** follows the base. The
preset changes both modes. Pin **Controls & popups** or **Divider** to override one of them
in just the current mode.

Open **Advanced** to pin any other colour in the current mode. In Compare, the site’s theme switch
chooses which palette you edit. Enter six hex digits, such as `#2255DB`. If you leave an
incomplete or invalid value, the field returns to its last valid colour. Each override stays
pinned until you reset it.

Presets and Shuffle keep pinned values and check both palettes before applying a change.
Switching presets also keeps your spacing. If a combination fails, the editor keeps your
draft and shows which colours to review. Undo restores the previous theme.

The editor warns about low contrast and lets you export manual choices. It checks known opaque
colour pairs, including hover, press, focus, initials on accent backgrounds and both the marker
and focus ring on a selected table row. Check your own backgrounds, overlays and text sizes in
the app too.

## Cascade layers

The components' stylesheets hold only what a component needs to work (display, positioning and
anchoring, the top layer, the CSS variables a component sets), in the `lu.core` cascade layer. The
default theme sits in `lu.theme`, above it:

```ts
import "@lumiose/ui/styles.css"; // what every component needs (or "@lumiose/ui/dialog.css", …)
import "@lumiose/ui/themes/default.css"; // optional: the default theme
```

Both stylesheets declare the layers `lu.core, lu.theme`, in that order. CSS outside layers always
wins over layered CSS, so your own stylesheets override the package's without specificity games.
If your app orders its own layers, put `lu` first: `@layer lu, reset, components;`.

## Adjust spacing and effects

```css
.catalogue {
  --lu-density: -1;
  --lu-radius: 0.75rem;
  --lu-corner-shape: squircle;
  --lu-shadow: 0 2px 8px rgb(0 0 0 / 10%);
  --lu-shadow-overlay: 0 6px 24px rgb(0 0 0 / 18%);
  --lu-backdrop-blur: 6px;
}
```

Use `-1` for Compact, `0` for Default or `1` for Spacious. Density changes padding, gaps,
rows and control heights in both modes. Set [type size and fonts](typography.md) separately.

The default has square corners, no shadows and no blur. A positive radius enables rounding.
Try `round`, `squircle`, `bevel` or `scoop`. Browsers without corner shapes keep rounded corners.
Tight controls limit the radius to protect text and indicators. Backdrop blur applies behind
modal dialogs and drawers.

In **Effects**, choose **Soft** or **Hard** shadows. **Shadow strength** changes opacity.
**Shadow size** scales the offset from 25% to 250% and also scales blur and spread on soft
shadows. At 100% you get the original size. The Card and Popup samples show both levels
of elevation. Choose **None** to hide both without losing your settings.

### Motion

```css
:root {
  --lu-duration-fast: 120ms;
  --lu-duration: 150ms;
  --lu-duration-slow: 250ms;
  --lu-duration-pulse: 1500ms;
  --lu-ease: ease-out;
}
```

The editor adjusts speed across short transitions, overlays and repeated pulses. Set all
four durations to `0ms` to turn motion off. The system preference for reduced motion takes
precedence. Without overrides, components keep their own timings.

### Actions and feedback

```css
.release {
  --lu-primary: light-dark(#2255db, #8ea8ed);
  --lu-primary-foreground: light-dark(white, black);
  --lu-primary-hover: light-dark(#1945bf, #a5baff);
  --lu-primary-pressed: light-dark(#123699, #bdcbff);
  --lu-success: light-dark(#e4f7ed, #102f28);
  --lu-success-foreground: light-dark(#12543d, #a1e9c6);
  --lu-success-border: light-dark(#27825e, #4ca882);
}
```

Primary, secondary and destructive actions each share a foreground across their resting,
`-hover` and `-pressed` fills. Set `--lu-selection` and `--lu-selection-foreground` for
selected items, or `--lu-highlight` and `--lu-highlight-foreground` for menu highlights.
Use `--lu-ring` for focus, `--lu-invalid` for validation and `--lu-link` for links.

For info, success, warning and danger messages, set the surface, `-foreground` and `-border`
as in the example. [Alert](alert.md) uses the danger colours for its `destructive` variant.
An action that deletes a release uses `--lu-destructive` instead.

## The default theme

`@lumiose/ui/themes/default.css` uses black, white and greys in light and dark modes, with
square corners and no shadows. Dialogs, menus and other layers use the same edge colour as
outlined controls. A highlighted menu item and a pressed toggle swap text and background.
An invalid field has an edge twice as thick, and the selected tab has a bar. Set
[`--lu-accent`](#the-accent) to add colour.

It styles a few classes, which you put on the parts through their `class` prop:

| Class                    | On                                             | Variants                                                                                                     |
| ------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `lu-accordion`           | `Accordion.Root`                               | Items between borders; styles the triggers and animates the panels                                           |
| `lu-alert`               | `Alert.Root`                                   | Inline status banner; `data-variant="info" \| "success" \| "warning" \| "destructive"`                       |
| `lu-angle-slider`        | `AngleSlider.Root`                             | Ring with centred content by default, `data-variant="dial"` for a clock face                                 |
| `lu-avatar`              | `Avatar.Root`                                  | A 40px square on a muted surface, the image covering it, the initials centred                                |
| `lu-badge`               | `<span>`, `<a>`, `<button>`                    | An inline label; `data-variant="secondary"`, `"outline"` or `"destructive"`                                  |
| `lu-breadcrumb`          | `Breadcrumb.Root`                              | A wrapping trail of links, current page in full weight, RTL-mirrored chevron separators                      |
| `lu-button`              | `Button`, any `<button>` part                  | `data-variant="primary"`, `data-variant="secondary"`, `data-variant="destructive"`                           |
| `lu-button-group`        | `<div>` around buttons                         | Joined buttons with collapsed borders, focus stacking and `data-orientation="vertical"`                      |
| `lu-card`                | `<article>`, `<section>`, `<div>`              | A card surface (`--lu-card`) with header, body and footer dividers                                           |
| `lu-checkbox`            | `Checkbox.Root`                                | An 18px box in a 24px target, a ✓ or a dash                                                                  |
| `lu-clipboard`           | `Clipboard.Root`                               | Single-frame input/value + copy button, or standalone copy button with copy/check/x icons                    |
| `lu-code`                | `<code>`                                       | Inline code                                                                                                  |
| `lu-collapsible`         | `Collapsible.Root`                             | Styles the trigger (a chevron) and animates the panel's height                                               |
| `lu-color-field`         | `ColorField.Root`                              | Bordered swatch trigger (or swatch + value pill) over a native `<input type="color">`                        |
| `lu-combobox`            | `Combobox.Root`, `Autocomplete.Root`           | Lays out the field (label, chips, input, buttons) and styles the popup                                       |
| `lu-command`             | `Command.Root`                                 | Inline list, popover launcher, or nested inside `.lu-dialog` using the shared item contract                  |
| `lu-date-field`          | `DateField.Root`                               | Single-frame native date/datetime-local/time input with calendar or clock picker trigger                     |
| `lu-dialog`              | `Dialog.Popup`                                 | Styles the backdrop, the title, the description and a `<footer role="none">` inside                          |
| `lu-drawer`              | `Drawer.Popup`                                 | A surface against its edge (a handle on a bottom sheet), title, description, footer; slides                  |
| `lu-editable`            | `Editable.Root`                                | Inline preview swapping to a single-line input or multiline textarea with action triggers                    |
| `lu-empty`               | `Empty.Root`                                   | An empty state with optional media and actions                                                               |
| `lu-field`               | `Field.Root`                                   | Stacks the label, control, description and errors; errors in a medium weight                                 |
| `lu-fieldset`            | `Fieldset.Root`, `CheckboxGroup`, `RadioGroup` | The legend and the items in a column                                                                         |
| `lu-file-upload`         | `FileUpload.Root`                              | A dashed dropzone, the file list and its action buttons                                                      |
| `lu-h1`                  | A heading                                      | Largest heading style, independent of heading level                                                          |
| `lu-h2`                  | A heading                                      | Second heading style                                                                                         |
| `lu-h3`                  | A heading                                      | Third heading style                                                                                          |
| `lu-h4`                  | A heading                                      | Fourth heading style                                                                                         |
| `lu-h5`                  | A heading                                      | Fifth heading style                                                                                          |
| `lu-h6`                  | A heading                                      | Smallest heading style                                                                                       |
| `lu-inline-autocomplete` | `InlineAutocomplete.Root`                      | Caret-anchored popup reusing the shared selectable-item, group and separator contract                        |
| `lu-input`               | `Input`, `Field.Control`                       | A text field; focused or invalid, its edge is twice as thick                                                 |
| `lu-input-group`         | `InputGroup.Root`                              | One border and focus ring around the control and its addons                                                  |
| `lu-kbd`                 | `<kbd>`                                        | A keycap hint with a 2px bottom edge on a muted surface                                                      |
| `lu-kbd-group`           | `<span>`, `<kbd>`                              | A row of key hints (styles direct `<kbd>` children and separators)                                           |
| `lu-label`               | `<label>`                                      | A standalone control label; dims when disabled (`data-disabled` or a `:disabled` child)                      |
| `lu-link`                | `<a>`                                          | Underlined link with a focus ring                                                                            |
| `lu-listbox`             | `Listbox.Root`                                 | An inline list with a checkmark on each selected option                                                      |
| `lu-marquee`             | `Marquee.Root`                                 | Infinite-scroll strip with optional edge fades and a 36px pause/play toggle button                           |
| `lu-menu`                | every `Menu.Popup`                             | Styles the items, their checkbox and radio marks, separators and labels                                      |
| `lu-menubar`             | `Menubar`                                      | A bordered bar of the triggers, the open one filled; `lu-menu` on each popup                                 |
| `lu-meter`               | `Meter.Root`                                   | The label and value above a bar                                                                              |
| `lu-navigation-menu`     | `NavigationMenu.Root`                          | The list in a row, the current page underlined and marked, contents as surfaces that slide                   |
| `lu-not-prose`           | An element inside `lu-prose`                   | Excludes it and its descendants from prose rules                                                             |
| `lu-number-field`        | `NumberField.Root`                             | The label above one bordered group; `data-icons="chevrons"`, `data-buttons="stacked-end" \| "stacked-start"` |
| `lu-otp-field`           | `OTPField.Root`                                | A box per character, the caret's box with a 2px edge while focused                                           |
| `lu-pagination`          | `Pagination.Root`                              | A wrapping row of 36px page controls, inverted current page, RTL-mirrored prev/next icons                    |
| `lu-password-field`      | `PasswordField.Root`                           | One frame around the password input and its visibility toggle                                                |
| `lu-popover`             | `Popover.Popup`                                | Styles the title, the description and a `<footer role="none">` inside                                        |
| `lu-preview-card`        | `PreviewCard.Popup`                            | A surface like a popover's, with a fade                                                                      |
| `lu-progress`            | `Progress.Root`                                | The label and value above a bar; a sliding segment when indeterminate                                        |
| `lu-progress-circle`     | `Progress.Root`                                | A circular SVG ring (`--lu-size`, `--lu-thickness`), label and centered value                                |
| `lu-prose`               | An article or container                        | Typesets HTML and rendered Markdown                                                                          |
| `lu-radio`               | `Radio.Root`                                   | An 18px circle in a 24px target, a thick ring when checked                                                   |
| `lu-scroll-area`         | `ScrollArea.Root`                              | A bordered box; 10px scrollbars shown on hover, scroll or focus                                              |
| `lu-select`              | `Select.Root`                                  | Makes it a customizable select and styles the control and the picker                                         |
| `lu-separator`           | `Separator`                                    | A 1px line in `--lu-border`, horizontal or vertical                                                          |
| `lu-skeleton`            | `<div aria-hidden="true">`                     | Loading placeholder; `data-shape="circle"`, pulses only when motion is allowed                               |
| `lu-slider`              | `Slider.Root`                                  | The label and value above the track, the indicator and 24px thumbs                                           |
| `lu-spinner`             | `Spinner`                                      | Inline loading indicator (`1em`); `data-size="sm" \| "md" \| "lg"`                                           |
| `lu-splitter`            | `Splitter.Root`                                | A divider with a resize handle between panels                                                                |
| `lu-steps`               | `Steps.Root`                                   | Horizontal or vertical (sidebar and nested) step list, indicators, separators, and panels                    |
| `lu-switch`              | `Switch.Root`                                  | A square track, filled when on, and a thumb on the side that tells on from off                               |
| `lu-table`               | scroll wrapper `<div>` or `<table>`            | Data table: header, rows, hover, caption, `data-align`, `data-selected`, overflow                            |
| `lu-tabs`                | `Tabs.Root`                                    | Styles the list, the tabs (the selected one underlined) and the panels                                       |
| `lu-text`                | A paragraph or span                            | Reading text                                                                                                 |
| `lu-textarea`            | `Textarea`                                     | A multiline text field; focused or invalid, its edge is twice as thick                                       |
| `lu-toast`               | every `Toast.Root`                             | Styles the title, description and close button; `data-type="error"`                                          |
| `lu-toast-viewport`      | `Toast.Viewport`                               | A column at the window's bottom end                                                                          |
| `lu-toggle`              | `Toggle`                                       | Inverted fill when pressed                                                                                   |
| `lu-toggle-group`        | `ToggleGroup`                                  | The toggles in a row, or a column when vertical                                                              |
| `lu-toolbar`             | `Toolbar.Root`                                 | A bordered row (or column), separators across it, links as tall as buttons                                   |
| `lu-tooltip`             | `Tooltip.Popup`                                |                                                                                                              |

Its colours and radius are custom properties with shadcn/ui's names and a `--lu-` prefix:

| Property                                          | Used for                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `--lu-background`, `--lu-foreground`              | Page-level surfaces and text: white and black, black and white in dark               |
| `--lu-card`, `--lu-card-foreground`               | Cards                                                                                |
| `--lu-popover`, `--lu-popover-foreground`         | Surfaces and text for dialogs, popovers and menus                                    |
| `--lu-primary`, `--lu-primary-foreground`         | Primary actions and inverted states (highlighted, pressed, checked): the text colour |
| `--lu-secondary`, `--lu-secondary-foreground`     | Secondary surfaces, such as a combobox's chips                                       |
| `--lu-muted`, `--lu-muted-foreground`             | Hover and subdued surfaces, secondary text (`#595959`, `#a3a3a3` in dark)            |
| `--lu-accent`, `--lu-accent-foreground`           | The one colour, for decoration (`#f5a300`, `#ffd27a` in dark), and text on it        |
| `--lu-destructive`, `--lu-destructive-foreground` | Destructive actions, errors and invalid edges: the text colour by default            |
| `--lu-border`, `--lu-input`, `--lu-ring`          | Hairlines, the edges of controls and popups, focus rings                             |
| `--lu-radius`                                     | Corner radius: `0` by default                                                        |

The theme sets `color-scheme: light dark` on `:root` and every colour with `light-dark()`, so it
follows the system. Set `color-scheme: light` (or `dark`) on `:root` or on any element, in CSS,
inline or from a script, to force one, in development and in production builds alike (Lumiose's
CSS target keeps `light-dark()` as written; an older `build.cssTarget` would lower it to colours
that follow the system only). Redefine a property outside layers to change it:

```css
:root {
  --lu-primary: #7c3aed;
  --lu-primary-foreground: #fff;
  --lu-ring: light-dark(#7c3aed, #a78bfa);
  --lu-destructive: light-dark(#dc2626, #f87171);
  --lu-destructive-foreground: light-dark(#fff, #000);
  --lu-radius: 0.375rem;
}
```

The theme also paints the page: `:root` gets `background: var(--lu-background)` and
`color: var(--lu-foreground)`, so in dark mode every component sits on `--lu-background` rather
than the browser's own dark canvas, and the [contrast](#contrast) below holds for text on the page.
An app that paints the page itself sets `background` and `color` on `:root` (or `html`) outside
layers, which wins over the theme. Paint `:root` rather than only `body`: the browser fills the
area outside `body` (overscroll, or below a short page) from `:root` once it has a background.

```css
:root {
  background: #fafafa;
  color: #18181b;
}
```

A shadcn/ui palette carries over under the same names, with one difference: `--lu-accent` is the
decorative colour here, and hover surfaces use `--lu-muted`. Shadows are yours to add, on the
classes above, outside layers.

### The accent

`--lu-accent` is the only colour in the theme: amber, `#f5a300` in light and `#ffd27a` in dark. It
is a decoration. The theme uses it for one thing, the small square before the current page of a
navigation menu, which the underline beside it does not depend on. Use it for your own marks:

```css
:root {
  --lu-accent: light-dark(#0f766e, #5eead4);
}
```

Never rely on it: it is not a text colour, a control's edge or a focus ring. The light amber is
2:1 on white, below the 3:1 a boundary needs and the 4.5:1 text needs. Text on an accent surface
uses `--lu-accent-foreground` (black, 10:1 on the light amber and 14.7:1 on the dark one).

### Icons

The theme draws every embedded indicator (chevrons, checkmarks, clear and close marks, stepper
symbols and menu radio dots) with shared `16×16` SVG masks on `background: currentColor`, so they
keep one stroke weight and follow light, dark and forced colours. Override any of them on `:root`:

| Property                  | Used for                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| `--lu-icon-chevron-down`  | Accordion, Collapsible, Combobox, Select, Navigation Menu, and `NumberField` (`icons="chevrons"`) |
| `--lu-icon-chevron-right` | Menu and Context Menu submenus, Breadcrumb separators, Pagination and Steps prev/next (RTL)       |
| `--lu-icon-check`         | Checkbox, Menu checkbox items, Combobox, Select, Editable Save, and completed Steps indicators    |
| `--lu-icon-minus`         | Indeterminate Checkbox and empty `NumberField.Decrement` buttons                                  |
| `--lu-icon-plus`          | Empty `NumberField.Increment` buttons                                                             |
| `--lu-icon-x`             | Empty `Combobox.Clear`, Combobox chip remove buttons and empty `Toast.Close`                      |
| `--lu-icon-dot`           | Menu and Context Menu radio items                                                                 |
| `--lu-icon-info`          | Default and `info` Alert banners                                                                  |
| `--lu-icon-warning`       | `warning` Alert banners                                                                           |
| `--lu-icon-alert`         | `destructive` and assertive Alert banners                                                         |
| `--lu-icon-ellipsis`      | Empty `Breadcrumb.Ellipsis` and `Pagination.Ellipsis` indicators                                  |
| `--lu-icon-copy`          | Empty `Clipboard.Trigger` and `Clipboard.Indicator` idle copy icons                               |
| `--lu-icon-pencil`        | Empty `Editable.EditTrigger` buttons                                                              |
| `--lu-icon-pause`         | Empty `Marquee.Toggle` button while running                                                       |
| `--lu-icon-play`          | Empty `Marquee.Toggle` button while paused (never RTL-mirrored)                                   |

Passing your own children to `Combobox.Trigger`, `Combobox.Clear`, `NavigationMenu.Icon`,
`NumberField.Decrement`, `NumberField.Increment` or `Toast.Close` replaces the default icon.

### Contrast

The theme's colours meet WCAG 2.2 AA's contrast minimums in light and dark, in every state:

| Pair                                                       | Light  | Dark   | Needs |
| ---------------------------------------------------------- | ------ | ------ | ----- |
| Text on the page                                           | 21:1   | 21:1   | 4.5:1 |
| Control edges (`--lu-input`) and focus rings (`--lu-ring`) | 21:1   | 21:1   | 3:1   |
| Text and rings on a hovered surface (`--lu-muted`)         | 18.4:1 | 17.4:1 | 4.5:1 |
| Text on a pressed button (`--lu-border`)                   | 16.2:1 | 15.1:1 | 4.5:1 |
| A filled button's text, hovered                            | 15.1:1 | 14.8:1 | 4.5:1 |
| A filled button's text, pressed                            | 8.5:1  | 10:1   | 4.5:1 |
| Secondary text (`--lu-muted-foreground`) on the page       | 7:1    | 8.3:1  | 4.5:1 |
| Secondary text on `--lu-muted` (an avatar's initials)      | 6.1:1  | 6.9:1  | 4.5:1 |
| The scroll thumb on the page                               | 7:1    | 8.3:1  | 3:1   |

Disabled controls are dimmed; WCAG asks no contrast of them. `--lu-border` is for decoration, such
as a separator: it is too light to outline a control. Keep those ratios when you change the
colours.

### One frame per control

No control or state draws a rectangle inside another. The focus indicator, always in `--lu-ring`
(the text colour, 21:1 on the page) or as an inversion, depends on the control:

| Control                                                                                                          | Focus indicator                                                                        |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Text controls: `lu-input`, the combobox input, `lu-select`, the number field's group, an OTP slot                | The control's own edge, 2px thick instead of 1px: a ring drawn over the border         |
| Highlighted items: a combobox option, a menu item, a select option, the open menu of a menubar, a content's link | The inverted fill alone (`--lu-primary`), 21:1 against the items around it: no outline |
| Buttons, toggles, switches, tabs, summaries, slider thumbs, a toolbar's links                                    | A 2px ring, 2px outside the control                                                    |
| Checkboxes and radios                                                                                            | A 2px ring around the 24px target                                                      |
| Items inside a frame: a menubar's closed trigger, a disabled menu item, a scroll area's viewport                 | A 2px ring inside the item                                                             |

The ring of a text control replaces its border (`outline-offset: -1px`), so nothing moves and no
second rectangle appears around the field. An invalid field's edge is 2px too, drawn outwards;
focused, it is 3px.

Popups use the same 1px `--lu-input` edge as their triggers. Menu items, listbox options and
select options reach that edge, so the highlight spans the full width of the popup.
Square comboboxes and customizable selects share a border with their picker.
Rounded pickers leave a 4px gap so both frames keep their shape when the list opens
above or below the control. A menu, a popover and a navigation menu's content also keep a
4px gap to their trigger. In forced colours the inverted fill is `Highlight` with
`HighlightText`, and rings are system colours.

To get the previous look back (a ring 2px outside a field, a padded popup with a gap), outside
layers:

```css
.lu-input:focus-visible,
.lu-select:focus-visible,
.lu-combobox > input:focus-visible {
  outline-offset: 2px;
}
.lu-menu,
.lu-combobox [popover] {
  padding: 0.25rem;
}
.lu-combobox [popover] {
  --lu-side-offset: 0.25rem;
}
```

### Changes in the black and white theme

The theme was neutral greys with a blue primary, red errors, rounded corners and shadows. What
changed:

- No property was renamed or removed. Their default values changed: `--lu-primary` and `--lu-ring`
  are the text colour (they were blue), `--lu-destructive` is the text colour (it was red),
  `--lu-input` is the text colour (it was a mid grey), and `--lu-radius` is `0` (it was `0.625rem`).
- `--lu-accent` changed meaning: it was the hover surface, a grey, and is now the decorative
  colour. Hover surfaces use `--lu-muted`. If you set `--lu-accent` to restyle hovers, set
  `--lu-muted` instead.
- Layers have no shadow by default. Their edge follows `--lu-input` (it was `--lu-border`).
- A highlighted menu item or option and the open menu of a menubar are inverted: the text colour
  as their background.
- Errors and invalid controls are not red: an error is full-strength text in a medium weight, and
  an invalid control has an edge twice as thick. A destructive button looks like a primary one.
- The switch, the slider's thumbs, the avatar, progress and meter bars and scroll thumbs are square.
  They follow `--lu-radius`; a radio stays round.

To get the previous colours and corners back, set the properties to their former values:

```css
:root {
  --lu-background: light-dark(#fff, #09090b);
  --lu-foreground: light-dark(#09090b, #fafafa);
  --lu-popover: light-dark(#fff, #18181b);
  --lu-popover-foreground: light-dark(#09090b, #fafafa);
  --lu-primary: #2563eb;
  --lu-primary-foreground: #fff;
  --lu-muted: light-dark(#f4f4f5, #27272a);
  --lu-muted-foreground: light-dark(#67676f, #a1a1aa);
  --lu-destructive: light-dark(#dc2626, #f87171);
  --lu-destructive-foreground: light-dark(#fff, #000);
  --lu-border: light-dark(#e4e4e7, #3f3f46);
  --lu-input: light-dark(#85858e, #71717a);
  --lu-ring: light-dark(#2563eb, #60a5fa);
  --lu-radius: 0.625rem;
}
```

The inversions, the square switch and the missing shadows stay: restyle those parts with your own
CSS.

In forced colours (Windows' contrast themes), the browser drops shadows and gradients and paints
backgrounds in its own palette, which would erase the state a colour shows. The theme draws those
states again in system colours (`Highlight`, `HighlightText`, `ButtonText`, `Canvas`): a switch's
thumb and its on state, a pressed toggle, the selected tab's bar, progress and meter values, a
slider's range, the scroll thumb and the highlighted menu item. A pressed toggle's focus ring,
outside its `Highlight` fill, is `CanvasText`, the colour every contrast theme pairs with the page
(Firefox would draw it in the toggle's `HighlightText`). Do the same for the states your own CSS
draws with a colour, in a `@media (forced-colors: active)` block.

## Structural classes

[Themed components](themed-components.md#the-components) apply these classes and set the
accessibility attributes for you. The examples below show the equivalent HTML patterns with
`default.css` in the same `lu.theme` layer.

### Card

Put `lu-card` on an `<article>`, `<section>` or `<div>` to get `--lu-card` surface styling with
hairline dividers for `<header>`, body content and `<footer role="none">`.
Use `role="none"` on action rows in cards, dialogs, popovers and drawers so they keep the
theme's footer layout without adding a page landmark. The buttons keep their roles and names.

```tsx check
export function DeploymentCard() {
  return (
    <article class="lu-card" style={{ "inline-size": "min(20rem, 100%)" }}>
      <header>
        <h4>Production</h4>
        <p>Deployed 2 minutes ago</p>
      </header>
      <div>
        <p>All health checks are passing in three regions.</p>
      </div>
      <footer role="none">
        <button type="button" class="lu-button">
          Logs
        </button>
        <button type="button" class="lu-button" data-variant="primary">
          Promote
        </button>
      </footer>
    </article>
  );
}
```

### Badge

`lu-badge` distinguishes its four variants by fill, surface and border weight so they remain
distinct in monochrome and forced colours. In forced colours the filled badge uses `Canvas`
text on a `CanvasText` background.

```tsx check
export function StatusBadges() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
      <span class="lu-badge">Published</span>
      <span class="lu-badge" data-variant="secondary">
        Draft
      </span>
      <span class="lu-badge" data-variant="outline">
        Scheduled
      </span>
      <span class="lu-badge" data-variant="destructive">
        Deprecated
      </span>
    </div>
  );
}
```

### Keyboard shortcuts

[Kbd and KbdGroup](themed-components.md#keyboard-shortcuts) share the `kbd` files.
Put `lu-kbd` on a `<kbd>` element for a single key hint, or wrap a combination in `lu-kbd-group`
(direct `<kbd>` children inherit the keycap style).

```tsx check
export function ShortcutHints() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "center",
        gap: "1rem",
      }}
    >
      <kbd class="lu-kbd">Esc</kbd>
      <span class="lu-kbd-group">
        <kbd class="lu-kbd">⌘</kbd>
        <kbd class="lu-kbd">K</kbd>
      </span>
      <span class="lu-kbd-group">
        <kbd>Ctrl</kbd>
        <span aria-hidden="true">+</span>
        <kbd>Shift</kbd>
        <span aria-hidden="true">+</span>
        <kbd>P</kbd>
      </span>
    </div>
  );
}
```

### Button group

[ButtonGroup](themed-components.md#button-group) requires a name and handles orientation.
Wrap `lu-button` controls in `lu-button-group` to collapse shared borders, raise the focused
control's ring above its neighbours, and mirror radii cleanly in right-to-left layouts. Set
`data-orientation="vertical"` to stack vertically.

```tsx check
export function ViewButtonGroup() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "start",
        gap: "1rem",
      }}
    >
      <div class="lu-button-group" role="group" aria-label="Time range">
        <button type="button" class="lu-button">
          Day
        </button>
        <button type="button" class="lu-button">
          Week
        </button>
        <button type="button" class="lu-button">
          Month
        </button>
      </div>
      <div class="lu-button-group" role="group" aria-label="Zoom" data-orientation="vertical">
        <button type="button" class="lu-button">
          Zoom in
        </button>
        <button type="button" class="lu-button">
          Zoom out
        </button>
      </div>
    </div>
  );
}
```

### Label

[Label](themed-components.md#label) takes a `disabled` flag.
Use `lu-label` for standalone labels outside `Field.Root`, or around inline controls such as a
checkbox. Disabled labels (`data-disabled`, `aria-disabled="true"`, or a `:disabled` child) dim
automatically.

```tsx check
export function StandaloneLabel() {
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "grid", gap: "0.375rem" }}>
        <label class="lu-label" for="theming-api-key">
          API key
        </label>
        <input id="theming-api-key" class="lu-input" type="text" placeholder="lu_live_..." />
      </div>
      <div style={{ display: "grid", gap: "0.375rem" }}>
        <label class="lu-label" for="theming-token" data-disabled>
          Read-only token
        </label>
        <input id="theming-token" class="lu-input" type="text" value="ro_token_..." disabled />
      </div>
    </div>
  );
}
```

### Table

[Table.Root](themed-components.md#table) provides the labelled, focusable scroll region.
Put `lu-table` on a focusable scroll wrapper around `<table>` (or directly on `<table>`) for header,
row, caption, footer, hover and selected-row (`data-selected`) styles with horizontal
overflow at narrow viewports. Set `data-align="center"` or `data-align="end"` on cells for logical
alignment and tabular numbers.

```tsx check
export function InvoiceTable() {
  return (
    <div class="lu-table" role="region" tabindex={0} aria-label="Recent invoices">
      <table>
        <caption>Recent invoices</caption>
        <thead>
          <tr>
            <th scope="col">Invoice</th>
            <th scope="col">Status</th>
            <th scope="col" data-align="end">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr data-selected>
            <th scope="row">INV-001</th>
            <td>
              <span class="lu-badge">Paid</span>
            </td>
            <td data-align="end">$250.00</td>
          </tr>
          <tr>
            <th scope="row">INV-002</th>
            <td>
              <span class="lu-badge" data-variant="secondary">
                Pending
              </span>
            </td>
            <td data-align="end">$120.00</td>
          </tr>
          <tr>
            <th scope="row">INV-003</th>
            <td>
              <span class="lu-badge" data-variant="destructive">
                Overdue
              </span>
            </td>
            <td data-align="end">$85.00</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan={2}>
              Total
            </th>
            <td data-align="end">$455.00</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
```

### Skeleton

[Skeleton.Root and Skeleton.Item](themed-components.md#skeleton) supply the busy status and hide its placeholders.
Mark loading placeholders `aria-hidden="true"` with `lu-skeleton` inside a labelled `aria-busy`
status container. The pulse animation runs only when `prefers-reduced-motion: no-preference` holds,
and forced colours draw a dashed placeholder outline.

```tsx check
export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading profile"
      style={{
        display: "grid",
        "grid-template-columns": "auto 1fr",
        "align-items": "center",
        gap: "0.75rem",
        "inline-size": "min(16rem, 100%)",
      }}
    >
      <div
        class="lu-skeleton"
        data-shape="circle"
        aria-hidden="true"
        style={{ "inline-size": "2.5rem", "block-size": "2.5rem" }}
      />
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <div
          class="lu-skeleton"
          aria-hidden="true"
          style={{ "inline-size": "65%", "block-size": "0.875rem" }}
        />
        <div class="lu-skeleton" aria-hidden="true" style={{ "block-size": "0.75rem" }} />
      </div>
    </div>
  );
}
```

## Your own CSS

Style the parts through:

- **Class props.** Every part takes `class` (and `style`), like the element it renders.
- **State.** Components expose state the way the platform does, so selectors read it directly:
  `dialog[open]`, `:modal`, `::backdrop`, `:popover-open`, `[aria-expanded]`, `[aria-checked]`,
  `[aria-selected]`. Where the platform has no such state, they set Base UI's state attributes:
  `data-highlighted` on the active option of a list, `data-side` and `data-align` on a placed
  popup, `data-orientation`, `data-starting-style` and `data-ending-style` while a popup animates,
  `data-swiping`, `data-indeterminate` and others. Each component's page lists its own.
- **Custom properties.** The values components measure or place, such as a panel's height, a
  toast's index in its stack or a popup's offset, are custom properties with the `--lu-` prefix.
  Base UI names them without a prefix, so its `--collapsible-panel-height` is
  `--lu-collapsible-panel-height` here and its `--scroll-area-thumb-height` is
  `--lu-scroll-area-thumb-height`.

Other `data-*` attributes on the rendered HTML, such as the markers scripts use to find a part or
the settings the server HTML passes to a script, are internal and may change between versions.
Style those parts through their class props.

Each component's page has an example stylesheet to start from.

### Fade a dialog

Give [Dialog.Popup](dialog.md#headless) the class `dialog`. Transition `overlay` and `display`
alongside opacity to keep the dialog in the top layer while it fades out where supported.

```css
.dialog {
  inline-size: min(28rem, 100vw - 2rem);
  padding: 1.25rem;
  border: 1px solid #d4d4d8;
  border-radius: 0.75rem;
  box-shadow: 0 10px 30px -10px rgb(0 0 0 / 0.35);
}
.dialog::backdrop {
  background: rgb(0 0 0 / 0.45);
}

@media (prefers-reduced-motion: no-preference) {
  .dialog,
  .dialog::backdrop {
    transition:
      opacity 150ms ease-out,
      overlay 150ms allow-discrete,
      display 150ms allow-discrete;
  }
  .dialog:not([open]),
  .dialog:not([open])::backdrop {
    opacity: 0;
  }
  @starting-style {
    .dialog[open],
    .dialog[open]::backdrop {
      opacity: 0;
    }
  }
}
```

### Mark the selected tab

Give [Tabs.Root](tabs.md#headless) the class `tabs`. Use a bar or a change of weight as well
as colour (WCAG 1.4.1), with 3:1 contrast against the background (WCAG 1.4.11).

```css
.tabs [role="tab"] {
  padding: 0.5rem 1rem;
  border: 0;
  background: none;
  color: #52525b;
}
.tabs [role="tab"][aria-selected="true"] {
  color: #09090b;
  box-shadow: inset 0 -2px currentColor;
}
```

To draw a highlight behind the text, add `Tabs.Indicator` and style `[data-indicator]`.

```css
.tabs [data-indicator] {
  border-radius: 6px;
  background: #f4f4f5;
}
@media (prefers-reduced-motion: no-preference) {
  .tabs [data-indicator] {
    transition:
      left 0.2s,
      width 0.2s;
  }
}
```

## Related

- [UI components](README.md): the approach and the components.
- [Installation](installation.md): adding the package and importing its stylesheets.
- [Styles](https://lumiose.dev/docs/concepts/styles/): scoped CSS and global stylesheets in Lumiose.
