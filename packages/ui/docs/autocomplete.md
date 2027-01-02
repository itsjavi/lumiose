# Autocomplete

> Autocomplete suggests completions for free text such as a search query, tag or address. The form submits whatever you type, even if no suggestion matches.

## Examples

```sh
npx lumiose ui add autocomplete
```

```tsx check
import { Autocomplete } from "#/components/ui/autocomplete.tsx";
import { signal } from "lumiose";

const TOPICS = ["accessibility", "animation", "forms", "islands", "routing", "signals"];

export function TopicSearch() {
  const query = signal("");
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "min(16rem, 100%)" }}>
      <Autocomplete.Root name="q" bind:value={query}>
        <Autocomplete.Label>Search the docs</Autocomplete.Label>
        <Autocomplete.Input placeholder="Any topic" />
        <Autocomplete.Popup>
          <Autocomplete.List>
            {TOPICS.map((topic) => (
              <Autocomplete.Item value={topic}>{topic}</Autocomplete.Item>
            ))}
          </Autocomplete.List>
          <Autocomplete.Empty>No suggestions. Keep typing to search.</Autocomplete.Empty>
        </Autocomplete.Popup>
      </Autocomplete.Root>
      <p>{query() ? `Searching for “${query()}”` : "Type to search."}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<Autocomplete.Root>
  <Autocomplete.Label />
  <Autocomplete.Input />
  <Autocomplete.Clear />
  <Autocomplete.Trigger />
  <Autocomplete.Popup>
    <Autocomplete.List>
      <Autocomplete.Item />
      <Autocomplete.Group>
        <Autocomplete.GroupLabel />
        <Autocomplete.Item />
      </Autocomplete.Group>
    </Autocomplete.List>
    <Autocomplete.Empty />
    <Autocomplete.Status />
  </Autocomplete.Popup>
</Autocomplete.Root>
```

| Part                  | Renders                                                                         |
| --------------------- | ------------------------------------------------------------------------------- |
| `Root`                | `<lu-combobox free>`: the element, with no box; `inline` with inline completion |
| `Label`               | `<label for>` the input                                                         |
| `Input`               | `<input role="combobox" aria-autocomplete name value>`: the form control        |
| `Clear`, `Trigger`    | `<button tabindex="-1">`: empty the text, or open and close the suggestions     |
| `Popup`, `List`       | Optional `<div popover>` around a `<div role="listbox">` or `<div role="grid">` |
| `Item`                | `<div role="option" data-value>` or `role="gridcell"` in a grid                 |
| `Group`, `GroupLabel` | `<div role="group">` named by its `<div role="presentation">`                   |
| `Empty`, `Status`     | `<div role="status">`: shown when nothing matches, or a message you update      |

Use [Combobox’s parts](combobox.md#anatomy), props and styling hooks inside `Root`.

## Headless

```ts
import { Autocomplete } from "@lumiose/ui"; // or "@lumiose/ui/autocomplete"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/autocomplete.css` entry uses Combobox's CSS to place the popup and hide filtered options.

Style `class`, `[aria-expanded]` on the input, `:popover-open` on the popup and
`[data-highlighted]`, `[aria-disabled]` and `[hidden]` on suggestions. Adjust
`--lu-side-offset` and `--lu-align-offset` as for [Combobox](combobox.md#headless).

The [theme](themed-components.md#import-uicss) uses `lu-combobox` on `Root` for the
label, input, buttons, popup and highlighted suggestion.

## Keyboard and focus

Follow the [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
Focus stays in the input. `aria-activedescendant` tracks the highlighted option or grid cell.

- Type to open suggestions. `"list"` and `"both"` filter them. Emptying the input closes them.
- Down and Up open and move through suggestions. `"both"` and `"inline"` preview them in the input.
- Enter fills in the highlighted suggestion or submits when none is highlighted.
- Escape closes and restores the typed text. As in Base UI, pressing it again clears
  the text. Once empty and closed, Escape reaches the page.
- Tab closes and moves on, keeping the text.

## Without JavaScript, and the element's script

Typing, submission, `required` and reset work without JavaScript. Only the suggestions need it.
Use `bind:value` in an island to track the text.

> **Script:** 9.77 kB Brotli.
> The [Combobox element](how-it-works.md#lu-combobox) filters, opens, highlights
> and fills suggestions and handles inline completion, even without an island.

> **Browser support:** As [Combobox](combobox.md#without-javascript-and-the-elements-script): popover, and CSS anchor positioning where available
> (the script places the popup elsewhere).

## Related

- [Combobox](combobox.md): a value picked from the options, when the text must match one.
- [Virtual List](virtual-list.md), [Virtual Grid](virtual-grid.md): compose inside `Autocomplete.List` with `mode="none"` for large datasets.
- [Field](field.md): a label, a description and errors for an autocomplete.
- [Input](input.md): a text field without suggestions.

## API

### Autocomplete.Root

| Prop                                | Type                                     | Default      |                                                                                                         |
| ----------------------------------- | ---------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------- |
| `value`                             | `string`                                 |              | Puts this text in the input when it changes. Pair it with `onValueChange`.                              |
| `defaultValue`                      | `string`                                 |              | The text at first; a form reset goes back to it.                                                        |
| `onValueChange`                     | `(value: string) => void`                |              | Called as the text changes: typing, choosing a suggestion, clearing.                                    |
| `bind:value`                        | `Signal<string>`                         |              | Combines `value` and `onValueChange`.                                                                   |
| `open`, `onOpenChange`, `bind:open` | `boolean`, `(open: boolean) => void`     |              | Open or close the suggestions, and hear about it, as in Combobox.                                       |
| `mode`                              | `"list" \| "both" \| "inline" \| "none"` | `"list"`     | How the suggestions complete the text (below).                                                          |
| `filter`                            | `"contains" \| "startsWith"`             | `"contains"` | How `"list"` and `"both"` filter the suggestions, ignoring case and accents.                            |
| `openOnInputClick`                  | `boolean`                                | `false`      | A click on the input opens the suggestions; otherwise typing and Arrow Down do.                         |
| `autoHighlight`                     | `boolean`                                | `false`      | The first suggestion is highlighted as you type, so Enter fills it in.                                  |
| `keepHighlight`                     | `boolean`                                | `false`      | A suggestion the pointer highlighted stays highlighted when it leaves the list.                         |
| `submitOnItemClick`                 | `boolean`                                | `false`      | Choosing a suggestion (a click, or Enter on it) fills it in and submits the form, as a search box does. |
| `limit`                             | `number`                                 | no limit     | Shows at most this many suggestions; a narrower text shows the others.                                  |
| `name`                              | `string`                                 |              | The name the text is submitted under (the input's).                                                     |
| `required`, `disabled`              | `boolean`                                | `false`      | As on a native input.                                                                                   |

As in Base UI, `"list"` keeps the typed text while navigating matches. `"both"` also
selects the completed suffix. Escape undoes it, Tab or an outside click accepts it.
`"inline"` previews without filtering. `"none"` leaves filtering to the app, for example
when loading server results.

### The other parts

As in [Combobox](combobox.md#the-other-parts). An `Item`'s `value` is the text it fills in (and its
`label`, when the shown text differs, what typing matches). Inside a [Field](field.md), the input
takes the field's id, name, description and error, and the field shows its validation.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Clear` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Clear` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Popup`, `List`, `Item`, `Group`, `GroupLabel`, `Empty`, `Status` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Autocomplete.** The suggestions are markup, not an `items` array, and
filtering compares their text (`mode="none"` hands it to you, as Base UI's `filter={null}`).
`limit` hides the matches past it, as filtering does, so it applies to the server's suggestions
too. No `Portal`, `Positioner`,
`Backdrop`, `Arrow`, `Value`, `Icon`, `Row`, `Collection` or `Separator`.
