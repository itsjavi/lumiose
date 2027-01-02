# Inline Autocomplete

> Inline Autocomplete suggests mentions, commands or variables at the text cursor. Choose a suggestion to replace just the word you’re typing.

## Examples

```sh
npx lumiose ui add inline-autocomplete
```

Add the label with `npx lumiose ui add label`.

```tsx check
import { InlineAutocomplete } from "#/components/ui/inline-autocomplete.tsx";
import { Label } from "#/components/ui/label.tsx";

export function InlineMentionComposer() {
  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <Label for="inline-msg">Message</Label>
      <InlineAutocomplete.Root triggers={["@", "/", "$"]}>
        <InlineAutocomplete.Textarea
          id="inline-msg"
          rows={3}
          placeholder="Type @ to mention, / for commands, or $ for variables"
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

### Run a slash command

Use `filter="none"` to filter in an island, including when loading matches asynchronously.
For `/clear`, `preventDefault()` lets the action run without inserting its name.

```tsx check
import { InlineAutocomplete } from "#/components/ui/inline-autocomplete.tsx";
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
    const items = trigger() === "/" ? [{ value: "/clear", label: "Clear draft" }] : PEOPLE;
    return items.filter((item) => item.label.toLowerCase().includes(query().toLowerCase()));
  };

  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <InlineAutocomplete.Root
        triggers={["@", "/"]}
        filter="none"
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

The `lu.core` rules place the top-layer popup at the measured caret. Style `class`,
`[role="listbox"]`, `[role="option"]`, `[data-highlighted]`, `[aria-disabled="true"]`,
`[data-side]` and `[data-align]`. Adjust `--lu-side-offset` and `--lu-align-offset` on the popup.

The [theme](themed-components.md#import-uicss) uses `lu-inline-autocomplete` on `Root`,
`lu-input` on `Input` and `lu-textarea` on `Textarea`. [Shared item styles](themed-components.md#the-components)
in `items.css` draw the popup, group labels and separators, dim disabled items and invert
the highlight. Like Command, suggestions reserve no space for checkmarks.

## Keyboard and focus

Focus stays in the native text control. Screen readers can follow the highlighted
suggestion through `aria-activedescendant`.

- With the popup closed, arrows move the caret, Tab moves focus and Enter adds
  a newline in `Textarea` or submits in `Input`.
- With it open, Up and Down wrap among enabled items. Enter or Tab replaces
  `<trigger><query>` and preserves undo. Escape dismisses only the popup,
  keeping the text and any parent dialog open.
- Triggers activate at the start of input, after whitespace, or after
  opening punctuation (`(`, `[`, `{`, `'`, `"`, `` ` ``), never inside words like email addresses.
- During input method composition, the control leaves every key to the input method.

## Without JavaScript

Typing, newlines, submission, validation and refill work. Trigger detection and popup suggestions
need the [element’s script](how-it-works.md#lu-inline-autocomplete), which runs without an island.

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
| `onOpenChange`    | `(open: boolean) => void`                                  |              | Called when the popup opens or closes                                                 |
| `onTriggerChange` | `(trigger: string \| null) => void`                        |              | Called when the active trigger changes                                                |
| `onQueryChange`   | `(query: string, trigger: string \| null) => void`         |              | Called when the query after the active trigger changes                                |
| `onItemSelect`    | `(event: CustomEvent<InlineAutocompleteItemSelectDetail>)` |              | Fired before insertion; call `event.preventDefault()` to handle action items yourself |
| `bind:open`       | `Signal<boolean>`                                          |              | Combines `open` and `onOpenChange`                                                    |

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

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Popup`, `List`, `Group`, `GroupLabel`, `Item`, `Empty`, `Status` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
