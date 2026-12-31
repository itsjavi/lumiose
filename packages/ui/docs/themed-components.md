# Themed components

> `lumiose ui add` copies themed components into your app, including Card, Badge, Kbd, KbdGroup, ButtonGroup, Label, Table and Skeleton. You own the files and can edit them.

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

Import a component from `#/components/ui/`. Button wraps the headless Button and adds a typed
`variant`. Card and the other patterns below render native elements directly.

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

## The components

| Name           | Files                                  | Exports                                                                             | Props beyond the wrapped element's                                                                          |
| -------------- | -------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `tokens`       | `tokens.css`                           | —                                                                                   | The palette, the page colours, the icons, the item geometry. Every other item needs it                      |
| `button`       | `button.tsx`, `button.css`             | `Button`, `ButtonProps`, `ButtonVariant`                                            | `variant`: `"primary"`, `"destructive"`; the rest are [Button](button.md)'s props                           |
| `card`         | `card.tsx`, `card.css`                 | `Card.Root`, `.Header`, `.Title` (an `<h3>`), `.Description`, `.Content`, `.Footer` | None. The header and the footer have `role="none"`, so they are not landmarks                               |
| `badge`        | `badge.tsx`, `badge.css`               | `Badge`, `BadgeProps`, `BadgeVariant`                                               | `variant`: `"secondary"`, `"outline"`, `"destructive"`                                                      |
| `kbd`          | `kbd.tsx`, `kbd.css`                   | `Kbd`, `KbdGroup`                                                                   | None                                                                                                        |
| `button-group` | `button-group.tsx`, `button-group.css` | `ButtonGroup`                                                                       | Required name. `orientation` accepts `"horizontal"` or `"vertical"`                                         |
| `label`        | `label.tsx`, `label.css`               | `Label`                                                                             | `disabled` dims the label                                                                                   |
| `table`        | `table.tsx`, `table.css`               | `Table.Root`, `.Row`, `.Head`, `.Cell`                                              | Required name on Root. `selected` on Row. `align` on Head and Cell accepts `"start"`, `"center"` or `"end"` |
| `skeleton`     | `skeleton.tsx`, `skeleton.css`         | `Skeleton.Root`, `.Item`                                                            | `shape="circle"` on Item. Omit for a rectangle                                                              |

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

## Make them yours

The copies are your files. Change a `--lu-` property on `:root` to restyle every component
([Theming](theming.md#the-default-theme)), or edit a component's files. A new look is a value in
the `.tsx` file and a rule in the `.css` file:

```tsx
// src/components/ui/button.tsx
export type ButtonVariant = "primary" | "destructive" | "ghost";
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

> **Availability:** The first snapshot ships with the first UI release after 0.3.0.
> Until then the public index is empty.

### Use the shadcn CLI

```sh
npx lumiose ui add tokens
npx shadcn add https://lumiose.dev/r/button.json
```

Run the first command once to set up [the project files](#setup-files) and
[import ui.css](#import-uicss) in the root layout. Skip `shadcn init`, which expects Tailwind.
The second command installs the snapshot's `@lumiose/ui` dependency, copies Button and merges
its CSS import into `ui.css`. You can also use `npx shadcn add @lumiose/button` with that setup.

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
