# Input

> Use Input for a single line of text, a search box or another native input type.

## Examples

```sh
npx lumiose ui add input
```

```tsx check
import { Input } from "#/components/ui/input.tsx";
import { signal } from "lumiose";

const BOOKS = ["Dune", "Emma", "Ulysses", "Middlemarch"];

export function BookSearch() {
  const query = signal("");
  const found = () => BOOKS.filter((book) => book.toLowerCase().includes(query().toLowerCase()));
  return (
    <search style={{ "inline-size": "15rem" }}>
      <Input
        type="search"
        placeholder="Search books"
        aria-label="Search books"
        bind:value={query}
        style={{ "inline-size": "100%" }}
      />
      <p>{found().join(", ") || "No books."}</p>
    </search>
  );
}
```

## Anatomy

```tsx
<Input />
```

| Part    | Renders                                |
| ------- | -------------------------------------- |
| `Input` | `<input>`, with the props it is given. |

## Headless

```ts
import { Input } from "@lumiose/ui"; // or "@lumiose/ui/input"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Input needs no structural rules.

Style `:focus-visible`, `:disabled`, `:read-only`, `:placeholder-shown`,
`:user-invalid` and `[aria-invalid="true"]`.
The [theme](themed-components.md#import-uicss) uses `lu-input` for a bordered field with a muted placeholder.
Focus and invalid states double the edge thickness over the border.
For `date`, `time` and `datetime-local`, use `:focus` too. WebKit can skip
`:focus-visible` even when you Tab to these inputs.

## Keyboard and focus

Tab stops once. The browser handles editing.

## Without JavaScript

Native typing, autofill, validation and submission work. Reactive `value`,
`onValueChange` and `bind:value` need an island.

> **Browser support:** Every browser; input types and constraints as the browser supports them.

## Related

- [Field](field.md): label, description and errors for an Input (`Field.Control`).
- [Combobox](combobox.md): an input that filters options.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): `bind:value`.

## API

### Input

| Prop            | Type                      | Default |                                                                             |
| --------------- | ------------------------- | ------- | --------------------------------------------------------------------------- |
| `value`         | `string`                  |         | Sets the value when it changes. Pair it with `onValueChange`.               |
| `defaultValue`  | `string`                  |         | The value at first, when `value` is left out; a form reset goes back to it. |
| `onValueChange` | `(value: string) => void` |         | Called with the new value on every edit.                                    |
| `bind:value`    | `Signal<string>`          |         | Stands in for `value` and `onValueChange`.                                  |

Every native `<input>` prop passes through: `type`, `name`, `required`, `pattern`, `minlength`,
`placeholder`, `autocomplete`, `readonly`, `disabled`, `class`, `aria-*`, events: an `on:input`
you pass runs before `onValueChange`, on the same event. Inside a Field, `Field.Label` and the
message `Field.Error` point at the input's `id`. If you omit it, Field generates one. The input's
own `name` and `aria-invalid` win over the field's, while `aria-describedby` merges with the
field's description and error ids.

**Differences from Base UI's Input.** The same element and props; `bind:value` stands in for the
pair.
