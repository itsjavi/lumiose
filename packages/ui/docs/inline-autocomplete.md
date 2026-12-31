# Inline Autocomplete

> Contextual popup suggestions while typing inline triggers such as `@mentions`, `/commands`, and `$variables` inside a native `<input>` or `<textarea>`. Works in server HTML with zero hydration and in async islands.

## Examples

A server-rendered composer with `@`, `/`, and `$` triggers and zero hydration:

```tsx check
import { InlineAutocomplete } from "@lumiose/ui";

export function InlineMentionComposer() {
  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <label for="inline-msg" class="lu-label">
        Message
      </label>
      <InlineAutocomplete.Root triggers={["@", "/", "$"]} class="lu-inline-autocomplete">
        <InlineAutocomplete.Textarea
          id="inline-msg"
          rows={3}
          placeholder="Type @ to mention, / for commands, or $ for variables"
          class="lu-textarea"
          style={{ "margin-block-start": "0.375rem" }}
        />
        <InlineAutocomplete.Popup>
          <InlineAutocomplete.List>
            <InlineAutocomplete.Group trigger="@">
              <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="@ada">Ada Lovelace</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="@grace">Grace Hopper</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
            <InlineAutocomplete.Group trigger="/">
              <InlineAutocomplete.GroupLabel>Commands</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="/summarize">Summarize thread</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="/translate">Translate</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
            <InlineAutocomplete.Group trigger="$">
              <InlineAutocomplete.GroupLabel>Variables</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="$USER">USER</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="$PROJECT">PROJECT</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
          </InlineAutocomplete.List>
          <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
    </div>
  );
}
```

Async filtering in an island with `filter="none"` and `preventDefault()` on action triggers:

```tsx check
import { InlineAutocomplete } from "@lumiose/ui";
import { signal } from "lumiose";

const PEOPLE = [
  { value: "@ada", label: "Ada Lovelace" },
  { value: "@grace", label: "Grace Hopper" },
  { value: "@linus", label: "Linus Torvalds" },
];

export function AsyncInlineComposer() {
  const draft = signal("");
  const query = signal("");
  const trigger = signal<string | null>(null);
  const lastAction = signal("none");
  const matches = () => {
    const q = query().toLowerCase();
    if (trigger() === "/") {
      return [{ value: "/clear", label: "Clear draft" }].filter((i) =>
        i.label.toLowerCase().includes(q),
      );
    }
    return PEOPLE.filter((p) => p.label.toLowerCase().includes(q));
  };

  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <InlineAutocomplete.Root
        triggers={["@", "/"]}
        filter="none"
        class="lu-inline-autocomplete"
        onTriggerChange={(next) => trigger.set(next)}
        onQueryChange={(next) => query.set(next)}
        onItemSelect={(event) => {
          if (event.detail.value === "/clear") {
            event.preventDefault();
            draft.set("");
            lastAction.set("Cleared draft");
          }
        }}
      >
        <InlineAutocomplete.Input
          aria-label="Prompt"
          placeholder="Type @ or /"
          bind:value={draft}
          class="lu-input"
          style={{ "inline-size": "100%" }}
        />
        <InlineAutocomplete.Popup>
          <InlineAutocomplete.List>
            {matches().map((item) => (
              <InlineAutocomplete.Item value={item.value}>{item.label}</InlineAutocomplete.Item>
            ))}
          </InlineAutocomplete.List>
          <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
      <p style={{ "margin-block": "0.5rem 0", "font-size": "0.8125rem" }}>
        Last action: {lastAction()}
      </p>
    </div>
  );
}
```

## Anatomy

```tsx
<InlineAutocomplete.Root triggers={["@", "/"]}>
  <InlineAutocomplete.Textarea />
  <InlineAutocomplete.Popup>
    <InlineAutocomplete.List>
      <InlineAutocomplete.Group trigger="@">
        <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
        <InlineAutocomplete.Item value="@ada">Ada Lovelace</InlineAutocomplete.Item>
      </InlineAutocomplete.Group>
    </InlineAutocomplete.List>
    <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
    <InlineAutocomplete.Status />
  </InlineAutocomplete.Popup>
</InlineAutocomplete.Root>
```

| Part                            | Renders                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------- |
| `InlineAutocomplete.Root`       | `<lu-inline-autocomplete>`, holding triggers, filtering and caret placement      |
| `InlineAutocomplete.Input`      | Native `<input>` wired as `role="combobox"` with `Field` and `bind:value`        |
| `InlineAutocomplete.Textarea`   | Native multiline `<textarea aria-autocomplete="list">` with `autoResize` support |
| `InlineAutocomplete.Popup`      | `<div popover="manual">` placed near the active trigger/caret                    |
| `InlineAutocomplete.List`       | `<div role="listbox">`, optionally scoped with `trigger`                         |
| `InlineAutocomplete.Group`      | `<div role="group">`, optionally scoped with `trigger`                           |
| `InlineAutocomplete.GroupLabel` | `<div role="presentation">` naming its group                                     |
| `InlineAutocomplete.Item`       | `<div role="option">` with `data-value`, `data-label` and `data-keywords`        |
| `InlineAutocomplete.Empty`      | `<div role="status" hidden>` shown when zero items match                         |
| `InlineAutocomplete.Status`     | `<div role="status">` for loading or result-count messages                       |

## Headless

```ts
import { InlineAutocomplete } from "@lumiose/ui"; // or "@lumiose/ui/inline-autocomplete"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/inline-autocomplete.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-inline-autocomplete` on `InlineAutocomplete.Root` and
`lu-input` or `lu-textarea` on the control. The popup, items, group labels, separators, disabled
dimming and inverted highlight come from the shared selectable-item contract used by
[Menu](menu.md), [Combobox](combobox.md) and [Select](select.md), with no empty leading checkmark
gutter.

**With your own CSS**, give `InlineAutocomplete.Root` a `class`, and style `[role="listbox"]`, `[role="option"]`,
`[data-highlighted]`, `[aria-disabled="true"]`, `[data-side]` and `[data-align]`. Override
`--lu-side-offset` and `--lu-align-offset` on the popup to tune the gap from the caret.

`inline-autocomplete.css` (included in `styles.css`) keeps the popup in the top layer at the
measured caret position in `@layer lu.core`.

## Keyboard and focus

Focus stays in the text control. `Input` exposes a combobox with an expanded or collapsed
listbox. `Textarea` keeps its native multiline textbox role and exposes list suggestions through
`aria-autocomplete="list"`. Both controls point to the list with `aria-controls` and to the
highlighted suggestion with `aria-activedescendant`. Screen readers can use that reference to
announce the suggestion as you move through the list.

- **While closed:** every key behaves as in a native `<input>` or `<textarea>` (`Enter` inserts a
  newline in `Textarea` or submits in `Input`, `Tab` moves focus, arrows move the caret).
- **While open:** `ArrowDown` and `ArrowUp` move the highlight across enabled items (wrapping),
  `Enter` and `Tab` accept the highlighted item (replacing `<trigger><query>` and preserving undo
  history), and `Escape` closes only the popup without clearing text or closing a parent dialog.
- **Trigger boundaries:** triggers activate at the start of input, after whitespace, or after
  opening punctuation (`(`, `[`, `{`, `'`, `"`, `` ` ``), never inside words like email addresses.
- **IME safety:** keys during input-method composition are never intercepted.

## Without JavaScript

The `<input>` or `<textarea>` stays a normal native text control: typing, newlines, form
submission, validation and refill work with no script. Trigger detection and popup suggestions
require the client script.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-inline-autocomplete).

> **Browser support:** Every browser with `<dialog>`/`popover` support (Chrome and Edge 114, Firefox 125, Safari 17)
> for the top-layer popup. Caret anchoring uses an off-screen mirror element with `place()` in every
> browser. Text insertion uses `document.execCommand("insertText")` to preserve native undo history
> and falls back to `setRangeText()` plus an `input` event.

## Related

- [Textarea](textarea.md): multiline control used by `InlineAutocomplete.Textarea`.
- [Input](input.md): single-line control used by `InlineAutocomplete.Input`.
- [Autocomplete](autocomplete.md): whole-input suggestions for a single field.
- [Combobox](combobox.md): searchable single- or multi-select picker.

## API

### InlineAutocomplete.Root

| Prop              | Type                                                       | Default      |                                                                                       |
| ----------------- | ---------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------- |
| `triggers`        | `readonly string[]`                                        | `["@"]`      | Trigger strings that open the popup before the caret (e.g. `["@", "/", "$"]`)         |
| `filter`          | `"contains" \| "startsWith" \| "none"`                     | `"contains"` | Static client filtering mode, or `"none"` when an island filters asynchronously       |
| `insertSpace`     | `boolean`                                                  | `true`       | Appends a trailing space after `item.value` unless whitespace already follows         |
| `autoHighlight`   | `boolean`                                                  | `true`       | Highlights the first matching item automatically while open                           |
| `keepHighlight`   | `boolean`                                                  | `false`      | Keeps pointer highlight after the pointer leaves the list                             |
| `limit`           | `number`                                                   |              | Maximum number of visible matching items                                              |
| `disabled`        | `boolean`                                                  | `false`      | Disables popup opening and selection                                                  |
| `open`            | `boolean`                                                  |              | Opens or closes the popup in the browser. Pair with `onOpenChange`.                   |
| `onOpenChange`    | `(open: boolean) => void`                                  |              | Called when the popup opens or closes (`openchange` event)                            |
| `onTriggerChange` | `(trigger: string \| null) => void`                        |              | Called when the active trigger changes (`triggerchange` event)                        |
| `onQueryChange`   | `(query: string, trigger: string \| null) => void`         |              | Called when the query after the active trigger changes (`querychange` event)          |
| `onItemSelect`    | `(event: CustomEvent<InlineAutocompleteItemSelectDetail>)` |              | Fired before insertion; call `event.preventDefault()` to handle action items yourself |
| `bind:open`       | `Signal<boolean>`                                          |              | Stands in for `open` and `onOpenChange`                                               |

### InlineAutocomplete.Input and Textarea

Accept every prop of [Input](input.md) or [Textarea](textarea.md) (`value`, `defaultValue`,
`onValueChange`, `bind:value`, `autoResize`, `rows`, `placeholder`, `name`, `required`, etc.).
Inside a [Field](field.md), they inherit `id`, `name`, `disabled`, `aria-describedby` and
`aria-invalid`.

### InlineAutocomplete.Popup, List, Group, Item

- `Popup` and standalone `List` take placement props (`side`, `align`, `sideOffset`, `alignOffset`).
  Default placement is `side="bottom"` and `align="start"`, anchored near the active trigger caret.
- `List` and `Group` accept `trigger?: string` so one server-rendered popup can serve multiple
  triggers (`@`, `/`, `$`) with zero hydration.
- `Item` accepts `value: string` (replaces `<trigger><query>`), `label?: string`,
  `keywords?: string` and `disabled?: boolean`.
