# Autocomplete

> A text input with suggestions, for text that may be anything (a search, a tag, an address): the WAI-ARIA combobox pattern with list autocomplete, after Base UI's Autocomplete. Unlike a [Combobox](combobox.md), the text is the value: the input has the name and submits what is typed, and choosing a suggestion only fills it in. It runs on the Combobox's element (`<lu-combobox free>`) and parts, on server-rendered pages and in islands; `bind:value` keeps a signal in sync. Filtering, inline completion, groups, an empty state and a status.

## Examples

A search with suggestions, in an island:

```tsx check
import { Autocomplete } from "@lumiose/ui";
import { signal } from "lumiose";

const TOPICS = ["accessibility", "animation", "forms", "islands", "routing", "signals"];

export function TopicSearch() {
  const query = signal("");
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "16rem" }}>
      <Autocomplete.Root name="q" bind:value={query} class="lu-combobox">
        <Autocomplete.Label>Search the docs</Autocomplete.Label>
        <Autocomplete.Input placeholder="Any topic" />
        <Autocomplete.Popup>
          <Autocomplete.List>
            {TOPICS.map((topic) => (
              <Autocomplete.Item value={topic}>{topic}</Autocomplete.Item>
            ))}
          </Autocomplete.List>
          <Autocomplete.Empty>No suggestions: press Enter to search.</Autocomplete.Empty>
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

The parts are [Combobox](combobox.md)'s, under this Root: their props and styling hooks are the
same.

## Headless

```ts
import { Autocomplete } from "@lumiose/ui"; // or "@lumiose/ui/autocomplete"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/autocomplete.css` entry uses Combobox's CSS to place the popup and hide filtered options.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-combobox` on `Root`, as for a Combobox: the label, the input
with its buttons, and the popup with the highlighted suggestion marked.

**With your own CSS**, style the parts through `class` and their state: `[aria-expanded]` on the
input, `:popover-open` on the popup, `[data-highlighted]` and `[aria-disabled]` on the
suggestions, `[hidden]` on filtered ones.

`@lumiose/ui/autocomplete.css` is Combobox's stylesheet: it places the popup next to the input and
keeps filtered suggestions hidden.

## Keyboard and focus

| Key                   | Does                                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typing                | Filters the suggestions (with `"list"` and `"both"`) and opens them; an empty input closes them.                                                                           |
| Arrow Down / Arrow Up | Opens the suggestions, then moves the highlight (with `"both"` and `"inline"`, into the input).                                                                            |
| Enter                 | Fills in the highlighted suggestion (the first, with `autoHighlight`); with none, submits.                                                                                 |
| Escape                | Open: closes the suggestions and keeps the typed text (taking back an inline completion). Closed: clears the text, as Base UI's; closed and empty, it goes on to the page. |
| Tab                   | Closes the suggestions and moves on, keeping the text.                                                                                                                     |

The input and trigger point to the same `List` with `aria-controls`. Their `aria-haspopup`
matches its role, `listbox` by default or `grid` with [Virtual Grid](virtual-grid.md). Focus stays
in the input while `aria-activedescendant` tracks the highlighted suggestion or grid cell.

## Without JavaScript, and the element's script

The named input submits the text you type, even if it matches no suggestion. Typing, `required`
and reset work without JavaScript. Only the suggestions need it. The script (shared with Combobox)
filters and opens them, moves the highlight, fills in a choice (firing `input` and `change` on the
input) and runs inline completion.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-combobox).

> **Script:** 9.46 kB Brotli.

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
| `bind:value`                        | `Signal<string>`                         |              | Stands in for `value` and `onValueChange`.                                                              |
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

The modes follow Base UI's:

- **`"list"`**: typing filters the suggestions; the input keeps what is typed while the arrows move
  through them.
- **`"both"`**: filtered, and the arrows show the highlighted suggestion in the input, its
  completed part selected; Escape takes it back, Tab or a click elsewhere keeps it.
- **`"inline"`**: the arrows show the highlighted suggestion in the input, unfiltered.
- **`"none"`**: neither: the page filters the suggestions itself (results from a server).

### The other parts

As in [Combobox](combobox.md#the-other-parts). An `Item`'s `value` is the text it fills in (and its
`label`, when the shown text differs, what typing matches). Inside a [Field](field.md), the input
takes the field's id, name, description and error, and the field shows its validation.

**Differences from Base UI's Autocomplete.** The suggestions are markup, not an `items` array, and
filtering compares their text (`mode="none"` hands it to you, as Base UI's `filter={null}`).
`limit` hides the matches past it, as filtering does, so it applies to the server's suggestions
too. No `Portal`, `Positioner`,
`Backdrop`, `Arrow`, `Value`, `Icon`, `Row`, `Collection` or `Separator`.
