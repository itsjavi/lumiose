# Listbox

> Keep the options visible while people choose one or several values.

## Examples

```sh
npx lumiose ui add listbox
```

```tsx check
import { Listbox } from "#/components/ui/listbox.tsx";

export function ProjectLabels() {
  return (
    <Listbox.Root multiple name="labels" defaultValue={["bug", "docs"]}>
      <Listbox.Label>Project labels</Listbox.Label>
      <Listbox.List>
        <Listbox.Item value="bug">Bug</Listbox.Item>
        <Listbox.Item value="design">Design</Listbox.Item>
        <Listbox.Item value="docs">Documentation</Listbox.Item>
        <Listbox.Item value="feature">Feature</Listbox.Item>
        <Listbox.Item value="support" disabled>
          Support
        </Listbox.Item>
      </Listbox.List>
    </Listbox.Root>
  );
}
```

### Pick one value

Bind the selection to a signal in an island. Group labels help people scan a longer list.

```tsx check
import { signal } from "lumiose";
import { Listbox } from "#/components/ui/listbox.tsx";

export function Destination() {
  const city = signal("Lisbon");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Listbox.Root name="city" bind:value={city}>
        <Listbox.Label>Destination</Listbox.Label>
        <Listbox.List>
          <Listbox.Group>
            <Listbox.GroupLabel>Portugal</Listbox.GroupLabel>
            <Listbox.Item value="Lisbon">Lisbon</Listbox.Item>
            <Listbox.Item value="Porto">Porto</Listbox.Item>
          </Listbox.Group>
          <Listbox.Group>
            <Listbox.GroupLabel>Spain</Listbox.GroupLabel>
            <Listbox.Item value="Madrid">Madrid</Listbox.Item>
            <Listbox.Item value="Seville">Seville</Listbox.Item>
          </Listbox.Group>
        </Listbox.List>
      </Listbox.Root>
      <p>Travelling to {city()}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<Listbox.Root>
  <Listbox.Label />
  <Listbox.List>
    <Listbox.Item />
    <Listbox.Group>
      <Listbox.GroupLabel />
      <Listbox.Item />
    </Listbox.Group>
  </Listbox.List>
</Listbox.Root>
```

| Part         | Renders                                                                               |
| ------------ | ------------------------------------------------------------------------------------- |
| `Root`       | `<lu-listbox>` around the label and list.                                             |
| `Label`      | A `<div>` before the list that names it.                                              |
| `List`       | The focusable `<div role="listbox">`. Supply `aria-label` here if you omit the label. |
| `Item`       | A `<div role="option">`. Keep links and buttons outside options.                      |
| `Group`      | A `<div role="group">` around related options.                                        |
| `GroupLabel` | A `<div role="presentation">` that names the group.                                   |

## Headless

```ts
import { Listbox } from "@lumiose/ui"; // or "@lumiose/ui/listbox"
```

Put `import "@lumiose/ui/styles.css";` in the [root layout](installation.md#import-the-stylesheets).
The theme puts `lu-listbox` on Root. Style the active option with `[data-highlighted]`
and the checkmark with `[aria-selected="true"]`. Disabled options have `[aria-disabled="true"]`.

## Keyboard and focus

Tab focuses the list. Up, Down, Home, End and typing the start of a label move focus
without changing the selection. Space, Enter or a click selects the focused or clicked option.
Disabled options are skipped.

With `multiple`, each choice toggles independently. Shift+click or Shift+Up/Down selects
a range. Ctrl+A or Cmd+A selects all enabled options while the list has focus.
Press it again to clear them.

## Without JavaScript, and the client script

The list shows the initial choices and hidden inputs submit the initial selection.
Changing it needs the script. Use [Checkbox Group](checkbox-group.md) or
[Radio Group](radio-group.md) when people need to change choices without JavaScript.

> **Script:** 1.59 kB Brotli.

> **Browser support:** Every supported browser.

## Related

- [Combobox](combobox.md) filters choices in a popup.
- [Select](select.md) uses the native single-value picker.

## API

### Listbox.Root

| Prop            | Type                                   | Default | Description                                                                    |
| --------------- | -------------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `multiple`      | `boolean`                              | `false` | Allow several choices.                                                         |
| `value`         | `string` or `string[]`                 |         | Current selection. Use an array with `multiple`.                               |
| `defaultValue`  | `string` or `string[]`                 |         | Initial selection when you omit `value`. Reset restores the initial selection. |
| `onValueChange` | `(value) => void`                      |         | Receives the selection after a change or reset.                                |
| `bind:value`    | `Signal<string>` or `Signal<string[]>` |         | Pairs `value` and `onValueChange`.                                             |
| `name`          | `string`                               |         | Submit one entry per selected option in list order.                            |
| `disabled`      | `boolean`                              | `false` | Disable the list and omit its values from submission.                          |

### Listbox.Item

| Prop       | Type      | Default | Description                                    |
| ---------- | --------- | ------- | ---------------------------------------------- |
| `value`    | `string`  |         | A unique, nonempty value to submit.            |
| `disabled` | `boolean` | `false` | Skip the option when navigating and selecting. |
