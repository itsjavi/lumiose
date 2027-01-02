# Themed components

> `lumiose ui add` copies the default theme's components into your app, with their variants typed, plus Card, Badge, Kbd, KbdGroup, ButtonGroup, Label, Empty, Table and Skeleton. You own the files and can edit them.

With `create-lumiose --ui`, the home page already uses Button and Card. The project has
[the setup files](#setup-files) and imports `ui.css`. Add more components with the same command.

## Add components

Run `lumiose ui add` with the components you want. It copies them into `src/components/ui/`,
with the shared `tokens.css` and a `ui.css` that imports their CSS.

```sh
npx lumiose ui add button card
```

```text
Added to src/components/ui (@lumiose/ui 0.3.0):
  created  tokens.css  needed by button, card
  created  button.tsx
  created  button.css
  created  card.tsx
  created  card.css
  created  ui.css      imports their CSS
Created components.json (aliases.ui: "#/components/ui") and added "imports": { "#/*": "./src/*" } to package.json.

Import the theme once in src/routes/layout.stsx, after "@lumiose/ui/styles.css":
  import "#/components/ui/ui.css";
```

The files come from the installed `@lumiose/ui`, so they match its version, and the command
works offline. `lumiose ui list` shows which ones the app has, and `lumiose ui add --all` adds
them all. [CLI](https://lumiose.dev/docs/reference/cli/#lumiose-ui-add) has every option.

## Import ui.css

Import `ui.css` once in the root layout, after the structural CSS. Each later
`lumiose ui add` adds a line to `ui.css`, so the layout stays as it is.

```ts
// src/routes/layout.stsx
import "@lumiose/ui/styles.css";
import "#/components/ui/ui.css";
```

```css
/* src/components/ui/ui.css */
@import "./tokens.css";
@import "./button.css";
@import "./card.css";
```

## Use them

Import a component from `#/components/ui/`. A wrapper has the parts and props of the
`@lumiose/ui` component it wraps, and adds a typed prop where the theme offers more than one look.
Card, Kbd, ButtonGroup, Label, Empty, Table and Skeleton render native elements directly.

```tsx
import { Button } from "#/components/ui/button.tsx";
import { Card } from "#/components/ui/card.tsx";

export function Deployment() {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>Production</Card.Title>
        <Card.Description>Deployed 2 minutes ago</Card.Description>
      </Card.Header>
      <Card.Content>All checks pass.</Card.Content>
      <Card.Footer>
        <Button>Logs</Button>
        <Button variant="primary">Promote</Button>
      </Card.Footer>
    </Card.Root>
  );
}
```

```html
<div class="lu-card">
  <header role="none">
    <h3>Production</h3>
    <p>Deployed 2 minutes ago</p>
  </header>
  <div>All checks pass.</div>
  <footer role="none">
    <button type="button" class="lu-button">Logs</button>
    <button type="button" class="lu-button" data-variant="primary">Promote</button>
  </footer>
</div>
```

Leave `variant` out for the plain look. A value the theme has no style for, such as
`variant="danger"`, is a type error in `lumiose check`. Your `class` comes after the theme's:
`<Button class="wide">` renders `class="lu-button wide"`.

## Change a part’s element

The copies forward [`render` and `nativeButton`](composition.md) to their headless
parts. Keep using `variant` for the look. These copy-in parts also accept `render`.

| Part | Example |
| --- | --- |
| `Badge` | `<Badge render="a" href="/news">New</Badge>` |
| `ButtonGroup`, `KbdGroup` | `<ButtonGroup render="section" aria-label="Actions" />` |
| `Card.Root`, `Header`, `Title`, `Description`, `Content`, `Footer` | `<Card.Title render="h2">Release</Card.Title>` |
| `Skeleton.Root`, `Item` | `<Skeleton.Item render="span" />` |
| `Table.Root` | `<Table.Root render="section" aria-label="Orders" />` changes the scroll region around the table. |

## The components

```sh
npx lumiose ui add dialog
```

Each component gives you a `.tsx` and a `.css` file. For example, `dialog` adds `dialog.tsx` and
`dialog.css`. It also adds `button` for the trigger and close buttons. The command includes shared
files once. Every component needs `tokens.css` for the palette, page colours, icons and spacing.
Menu, Combobox, Listbox, Select, Command and InlineAutocomplete share `items.css` for popups and list items.

For text and articles, `npx lumiose ui add typography` copies [Typography](typography.md).
It adds only CSS. Put its classes on native elements.

| Name                  | Component             | Parts styled by the wrapper                                                                          |
| --------------------- | --------------------- | ---------------------------------------------------------------------------------------------------- |
| `accordion`           | `Accordion`           | Root                                                                                                 |
| `alert`               | `Alert`               | Root                                                                                                 |
| `angle-slider`        | `AngleSlider`         | Root                                                                                                 |
| `autocomplete`        | `Autocomplete`        | Root                                                                                                 |
| `avatar`              | `Avatar`              | Root                                                                                                 |
| `badge`               | `Badge`               | Badge                                                                                                |
| `breadcrumb`          | `Breadcrumb`          | Root                                                                                                 |
| `button`              | `Button`              | Button                                                                                               |
| `button-group`        | `ButtonGroup`         | ButtonGroup. It needs a name and takes `orientation`                                                 |
| `card`                | `Card`                | Root, Header, Title (an `h3`), Description, Content and Footer. Header and Footer have `role="none"` |
| `checkbox`            | `Checkbox`            | Root                                                                                                 |
| `checkbox-group`      | `CheckboxGroup`       | CheckboxGroup                                                                                        |
| `clipboard`           | `Clipboard`           | Root                                                                                                 |
| `collapsible`         | `Collapsible`         | Root                                                                                                 |
| `color-field`         | `ColorField`          | Root                                                                                                 |
| `combobox`            | `Combobox`            | Root                                                                                                 |
| `command`             | `Command`             | Root and Trigger                                                                                     |
| `context-menu`        | `ContextMenu`         | Popup                                                                                                |
| `date-field`          | `DateField`           | Root                                                                                                 |
| `dialog`              | `Dialog`              | Popup, Trigger and Close                                                                             |
| `drawer`              | `Drawer`              | Popup, Trigger and Close                                                                             |
| `editable`            | `Editable`            | Root                                                                                                 |
| `empty`               | `Empty`               | Root, Header, Media, Title, Description and Content. `variant="icon"` on Media                       |
| `field`               | `Field`               | Root and Control                                                                                     |
| `fieldset`            | `Fieldset`            | Root                                                                                                 |
| `file-upload`         | `FileUpload`          | Root, Trigger and Clear                                                                              |
| `inline-autocomplete` | `InlineAutocomplete`  | Root, Input and Textarea                                                                             |
| `input`               | `Input`               | Input                                                                                                |
| `input-group`         | `InputGroup`          | Root                                                                                                 |
| `kbd`                 | `Kbd`, `KbdGroup`     | Kbd and KbdGroup                                                                                     |
| `label`               | `Label`               | Label. `disabled` dims it                                                                            |
| `listbox`             | `Listbox`             | Root                                                                                                 |
| `marquee`             | `Marquee`             | Root                                                                                                 |
| `menu`                | `Menu`                | Popup and Trigger outside a Menubar. Inside a Menubar the bar styles its triggers                    |
| `menubar`             | `Menubar`             | Menubar                                                                                              |
| `meter`               | `Meter`               | Root                                                                                                 |
| `navigation-menu`     | `NavigationMenu`      | Root                                                                                                 |
| `number-field`        | `NumberField`         | Root                                                                                                 |
| `otp-field`           | `OTPField`            | Root                                                                                                 |
| `pagination`          | `Pagination`          | Root                                                                                                 |
| `password-field`      | `PasswordField`       | Root                                                                                                 |
| `popover`             | `Popover`             | Popup, Trigger and Close                                                                             |
| `preview-card`        | `PreviewCard`         | Popup                                                                                                |
| `progress`            | `Progress`            | Root                                                                                                 |
| `radio-group`         | `RadioGroup`, `Radio` | RadioGroup and Radio.Root                                                                            |
| `scroll-area`         | `ScrollArea`          | Root                                                                                                 |
| `select`              | `Select`              | Root                                                                                                 |
| `separator`           | `Separator`           | Separator                                                                                            |
| `skeleton`            | `Skeleton`            | Root and Item. `shape="circle"` on Item                                                              |
| `slider`              | `Slider`              | Root                                                                                                 |
| `spinner`             | `Spinner`             | Spinner                                                                                              |
| `splitter`            | `Splitter`            | Root                                                                                                 |
| `steps`               | `Steps`               | Root                                                                                                 |
| `switch`              | `Switch`              | Root                                                                                                 |
| `table`               | `Table`               | Root, Row, Head and Cell. Root needs a name                                                          |
| `tabs`                | `Tabs`                | Root                                                                                                 |
| `textarea`            | `Textarea`            | Textarea                                                                                             |
| `toast`               | `Toast`               | Viewport, Root and Action                                                                            |
| `toggle`              | `Toggle`              | Toggle                                                                                               |
| `toggle-group`        | `ToggleGroup`         | ToggleGroup                                                                                          |
| `toolbar`             | `Toolbar`             | Root, Button and Input                                                                               |
| `tooltip`             | `Tooltip`             | Popup and Trigger                                                                                    |

### Typed looks

```tsx
import { Dialog } from "#/components/ui/dialog.tsx";

export function Confirm() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Delete project</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>Delete this project?</Dialog.Title>
        <Dialog.Close>Cancel</Dialog.Close>
        <Dialog.Close variant="destructive">Delete</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
```

| Part             | Prop      | Values                                              | Exported type        |
| ---------------- | --------- | --------------------------------------------------- | -------------------- |
| Button           | `variant` | `"primary"`, `"secondary"`, `"destructive"`         | `ButtonVariant`      |
| Badge            | `variant` | `"secondary"`, `"outline"`, `"destructive"`         | `BadgeVariant`       |
| Alert.Root       | `variant` | `"info"`, `"success"`, `"warning"`, `"destructive"` | `AlertVariant`       |
| AngleSlider.Root | `variant` | `"ring"` (default), `"dial"`                        | `AngleSliderVariant` |
| Progress.Root    | `variant` | `"circle"` with `Progress.Circle`                   | `ProgressVariant`    |
| Spinner          | `size`    | `"sm"`, `"md"`, `"lg"`                              | `SpinnerSize`        |

The button parts of Dialog, Drawer, Popover, Tooltip, Menu, Command and FileUpload take
`ButtonVariant`, as do `Toolbar.Button` and `Toast.Action`. The app imports this type from
`#/components/ui/button.tsx`. Button and Badge also export `ButtonProps` and `BadgeProps`.

### Keyboard shortcuts

`lumiose ui add kbd` installs both parts. Put separators between the keys if you want them.

```tsx check
import { Kbd, KbdGroup } from "#/components/ui/kbd.tsx";

export function SearchShortcut() {
  return (
    <KbdGroup>
      <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
    </KbdGroup>
  );
}
```

### Button group

Add `button-group` and `button`. Name the group with `aria-label` or `aria-labelledby`.
Set `orientation="vertical"` to stack the buttons.

```tsx check
import { Button } from "#/components/ui/button.tsx";
import { ButtonGroup } from "#/components/ui/button-group.tsx";

export function TimeRange() {
  return (
    <ButtonGroup aria-label="Time range">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
```

### Label

Wrap a control or point `for` at its ID. On a separate label, `disabled` dims the text.
Disable the control itself too.

```tsx check
import { Label } from "#/components/ui/label.tsx";

export function Receipts() {
  return (
    <Label>
      <input type="checkbox" /> Include receipts
    </Label>
  );
}
```

### Table

`Table.Root` renders a table inside a focusable scroll region. Name the region with
`aria-label` or `aria-labelledby` so keyboard users know what they can scroll.
Use native row groups and captions inside the root.

```tsx check
import { Table } from "#/components/ui/table.tsx";

export function RecentInvoices() {
  return (
    <Table.Root aria-label="Recent invoices">
      <thead>
        <Table.Row>
          <Table.Head scope="col">Invoice</Table.Head>
          <Table.Head scope="col" align="end">
            Amount
          </Table.Head>
        </Table.Row>
      </thead>
      <tbody>
        <Table.Row selected>
          <Table.Head scope="row">INV-003</Table.Head>
          <Table.Cell align="end">$250.00</Table.Cell>
        </Table.Row>
      </tbody>
    </Table.Root>
  );
}
```

### Skeleton

Keep all the empty `Skeleton.Item` placeholders inside one `Skeleton.Root`. It marks the
status busy and hides each item from assistive technology. Replace the whole root when
the content arrives.

```tsx check
import { Skeleton } from "#/components/ui/skeleton.tsx";

export function LoadingAccount() {
  return (
    <Skeleton.Root
      aria-label="Loading account"
      style={{
        display: "grid",
        "grid-template-columns": "3rem 1fr",
        "align-items": "center",
        gap: "0.875rem",
        "inline-size": "min(19rem, 100%)",
      }}
    >
      <Skeleton.Item shape="circle" style={{ "block-size": "3rem" }} />
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <Skeleton.Item style={{ "inline-size": "65%" }} />
        <Skeleton.Item />
      </div>
    </Skeleton.Root>
  );
}
```

> **Accessible name:** Omit `aria-label` and `aria-labelledby` for “Loading” in the page’s
> language, or set `lang` on the root. The placeholders stay still with reduced motion
> and have dashed outlines in forced colours.

### Empty

Run `npx lumiose ui add empty` to copy the empty state into your app.
Group the message in `Empty.Header` and put actions in `Empty.Content`.

```tsx check
import { Empty } from "#/components/ui/empty.tsx";

export function EmptyInbox() {
  return (
    <Empty.Root>
      <Empty.Header>
        <Empty.Media variant="icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 13 6 5h12l3 8v6H3z" />
            <path d="M3 13h5l2 3h4l2-3h5" />
          </svg>
        </Empty.Media>
        <Empty.Title>Inbox clear</Empty.Title>
        <Empty.Description>New messages will appear here.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <a href="mailto:">Write a message</a>
      </Empty.Content>
    </Empty.Root>
  );
}
```

`Empty.Media` is plain by default. Use `variant="icon"` for a small muted background.
`Empty.Title` defaults to an `h3`. Set `render="h2"` for another level or forward the
props to your own element with `render={(props) => <p {...props} />}`.

```tsx check
import { Empty } from "#/components/ui/empty.tsx";

export function EmptyCalendar() {
  return (
    <Empty.Root>
      <Empty.Header>
        <Empty.Media>
          <time datetime="2027-01-08">Friday, 8 January</time>
        </Empty.Media>
        <Empty.Title render="h2">No meetings</Empty.Title>
      </Empty.Header>
    </Empty.Root>
  );
}
```

`Empty.Root` has no live role by default. For a message after a user action,
keep a status region mounted and change its contents.

```tsx check
import { signal } from "lumiose";
import { Empty } from "#/components/ui/empty.tsx";
import { Button } from "#/components/ui/button.tsx";

export function FilterTasks() {
  const openOnly = signal(false);
  return (
    <div>
      <Button on:click={() => openOnly.update((on) => !on)}>
        {openOnly() ? "Show all tasks" : "Show open tasks"}
      </Button>
      <Empty.Root role="status" style={{ "min-block-size": "7rem" }}>
        {openOnly() ? (
          <Empty.Header>
            <Empty.Title>No open tasks</Empty.Title>
          </Empty.Header>
        ) : (
          "Send invoices (completed)"
        )}
      </Empty.Root>
    </div>
  );
}
```

## Make them yours

The copies are your files. Change a `--lu-` property on `:root` to restyle every component
([Theming](theming.md#the-default-theme)), or edit a component's files. A new look is a value in
the `.tsx` file and a rule in the `.css` file:

```tsx
// src/components/ui/button.tsx
export type ButtonVariant = "primary" | "secondary" | "destructive" | "ghost";
```

```css
/* src/components/ui/button.css, in @layer lu.theme */
.lu-button[data-variant="ghost"] {
  border-color: transparent;
  background: transparent;
}
```

Keep the rules in the `lu.theme` layer, as the copied files do, so that your app's CSS outside
layers still overrides them ([cascade layers](theming.md#cascade-layers)). To use another
directory below `src/`, pass `--dir` once: `components.json` remembers it.

## Take updates

The copies do not change when `@lumiose/ui` does. Run `lumiose ui add` again after an update:
files that match the package's copy are left alone, and a file you changed is kept and reported.

```text
$ npx lumiose ui add button
Kept src/components/ui/button.css: it differs from @lumiose/ui 0.3.0's copy.
  Replace it: lumiose ui add button --overwrite
```

The command then exits with 1. `--overwrite` replaces the named components' files with the
package's copy, and git shows what you had; `--dry-run` lists what would change. An edited
`tokens.css` is kept even with `--overwrite`, unless you name `tokens`.

## Add from a registry

```sh
npx lumiose ui add button --registry https://lumiose.dev/r/
```

Each `@lumiose/ui` release publishes a snapshot. The [index](https://lumiose.dev/r/registry.json)
lists its components. Use a registry you trust, since you will run its code in your app.
The command prints the snapshot version. Install that version of `@lumiose/ui` to match.

### Use the shadcn CLI

```sh
npm install @lumiose/ui
npx lumiose ui add tokens
npx shadcn add https://lumiose.dev/r/button.json
```

Run the first two commands once: `lumiose ui add` copies from the installed package, and
`tokens` sets up [the project files](#setup-files). Then [import ui.css](#import-uicss) in the
root layout. Skip `shadcn init`, which expects Tailwind. `shadcn add` installs the snapshot's
`@lumiose/ui` version, copies Button and merges its CSS import into `ui.css`. You can also use
`npx shadcn add @lumiose/button` with that setup.

> **Existing files:** shadcn can drop a leading comment and ask to replace `tokens.css` even
> when its rules match. Choose No to keep your copy.

## Headless or themed

The `@lumiose/ui` components are headless: no look, and the same parts whether you style them
yourself or not. The themed files add the default theme's classes and typed props.
Patterns such as Table and Skeleton live entirely in those files.

`@lumiose/ui/themes/default.css` is still available: one stylesheet with every class of the
theme, which you put on the parts by hand ([Theming](theming.md#the-default-theme)). It has the
same rules as the themed files, so importing both works but loads them twice, and an edit that
removes a declaration from a copy has no effect while `default.css` is imported.
`lumiose ui add` points that out when the root layout imports it.

## Setup files

The first run writes two settings and every run keeps `ui.css` current:

- `components.json` records where the components go (`aliases.ui`, `"#/components/ui"`). It is
  the shadcn CLI's file. Its `tailwind.css` field points to `src/components/ui/ui.css` so
  shadcn can add imports without Tailwind. If it points to your own stylesheet, imports go there.
- `package.json` gets `"imports": { "#/*": "./src/*" }`, the Node.js subpath import that
  `#/components/ui/button.tsx` resolves through. Vite and TypeScript read it without other
  configuration. The command stops if `#/*` already maps elsewhere.
- `ui.css` imports `tokens.css`, then each component's CSS, in the theme's order. Lines you add
  stay.

## Related

- [Installation](installation.md): the package and the structural CSS.
- [Theming](theming.md): the layers, the `--lu-` properties and the class table the themed
  files follow.
- [CLI](https://lumiose.dev/docs/reference/cli/#lumiose-ui-add): `lumiose ui add` and
  `lumiose ui list`, with their JSON output.
