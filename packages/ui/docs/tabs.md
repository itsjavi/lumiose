# Tabs

> Use tabs to show one panel at a time. Pair each tab with its panel by giving both the same `value`.

## Examples

```sh
npx lumiose ui add tabs
```

```tsx check
import { Tabs } from "#/components/ui/tabs.tsx";

export function AccountSettings() {
  return (
    <Tabs.Root defaultValue="account">
      <Tabs.List aria-label="Account settings">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="password">Password</Tabs.Tab>
        <Tabs.Tab value="billing" disabled>
          Billing
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="account">Your name and email.</Tabs.Panel>
      <Tabs.Panel value="password">Change your password.</Tabs.Panel>
      <Tabs.Panel value="billing">Invoices and payment methods.</Tabs.Panel>
    </Tabs.Root>
  );
}
```

### Select a tab from a button

Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.
In an island, `bind:value={tab}` is short for `value={tab()}` plus
`onValueChange={(next) => tab.set(next)}`.

```tsx check
import { Tabs } from "#/components/ui/tabs.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function Project() {
  const tab = signal("overview");
  return (
    <>
      <Tabs.Root bind:value={tab}>
        <Tabs.List aria-label="Project" activateOnFocus>
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="settings">Settings</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
        <Tabs.Panel value="settings">Name and members.</Tabs.Panel>
      </Tabs.Root>
      <Button type="button" onClick={() => tab.set("settings")}>
        Open the settings
      </Button>
    </>
  );
}
```

### Slide the indicator

```tsx check
import { Tabs } from "#/components/ui/tabs.tsx";

export function Release() {
  return (
    <Tabs.Root defaultValue="notes">
      <Tabs.List aria-label="Release">
        <Tabs.Tab value="notes">Notes</Tabs.Tab>
        <Tabs.Tab value="changelog">Full changelog</Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Panel value="notes">The highlights.</Tabs.Panel>
      <Tabs.Panel value="changelog">Every change.</Tabs.Panel>
    </Tabs.Root>
  );
}
```

> **Browser support:** CSS anchor positioning places the indicator at first paint in Chrome and Edge 125, Firefox 147, Safari 26.
> Elsewhere it stays hidden until the script measures the selected tab. All current browsers
> support `<lu-tabs>` and the logical `border-inline-end` that follows text direction in vertical lists.

## Anatomy

```tsx
<Tabs.Root>
  <Tabs.List>
    <Tabs.Tab />
    <Tabs.Indicator />
  </Tabs.List>
  <Tabs.Panel />
</Tabs.Root>
```

| Part        | Renders                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-tabs>`, the element that handles the keys and the selection.                                                         |
| `List`      | `<div role="tablist">`, with `aria-orientation="vertical"` when vertical. Name it with `aria-label` or `aria-labelledby`. |
| `Tab`       | `<button type="button" role="tab" value="…" aria-selected="…" aria-controls="…" tabindex="…">`.                           |
| `Indicator` | `<span aria-hidden="true" data-indicator>`, over the selected tab's box and behind its text. Optional.                    |
| `Panel`     | `<div role="tabpanel" tabindex="0" aria-labelledby="…">`, `hidden` unless its tab is selected.                            |

Keep panels inside their own `Root`. All stay mounted, with unselected panels hidden.
The script switches only panels in that root, regardless of the ids the tabs name.

## Headless

```ts
import { Tabs } from "@lumiose/ui"; // or "@lumiose/ui/tabs"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/tabs.css` (0.27 kB brotli) in `lu.core` makes `Root` a block
and places `[data-indicator]` behind the text using `--lu-tabs-anchor` and the
[measurements](how-it-works.md#lu-tabs) on `Root`. The variables are
`--lu-tabs-indicator-left`, `--lu-tabs-indicator-top`, `--lu-tabs-indicator-width` and
`--lu-tabs-indicator-height`.

Use `class`, `[role="tab"]`, `[aria-selected="true"]`, `[aria-disabled="true"]`,
`[role="tablist"][aria-orientation="vertical"]` and `[role="tabpanel"]`.
[Mark selection](theming.md#mark-the-selected-tab) with more than colour at 3:1 contrast.

The [theme](themed-components.md#import-uicss) uses `lu-tabs` on `Root`. Tabs wrap in a row
or stack vertically along a rule. The `--lu-selection` bar under or beside the selected tab slides
in 0.2s with `Indicator`, instantly with reduced motion. Disabled tabs fade. Tabs and panels
have focus rings.

## Keyboard and focus

Follow the [tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

- Tab enters on the selected tab, then moves to its panel.
- Left and Right move focus horizontally (reversed in RTL), Up and Down vertically.
  Arrows wrap unless `loopFocus={false}`. They ignore composition and Alt, Ctrl or Meta.
- Home and End focus the first and last tab.
- Enter, Space or a main-button click selects. Like Base UI, selection is manual by default.
  With `activateOnFocus`, focus also selects. Disabled tabs accept focus only.
  Selection never navigates or submits.

[Field](field.md) selects the tab containing the first invalid control before focusing it,
updating `bind:value`. Keep required controls out of disabled tabs.

## Without JavaScript, and the element's script

Server HTML sets roles, `aria-selected`, one tab stop and the visible panel. Selecting another
tab needs JavaScript. Hidden fields can still block submission, so keep required controls visible
or give each form its own page. The theme marks selection even without the indicator.

> **Script:** 1.55 kB Brotli, once per page without the Lumiose runtime, also in islands.
> It adds keyboard navigation and selection. `value`, `onValueChange` and `bind:value` need an island.

## Related

- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Web components](https://lumiose.dev/docs/guides/web-components/): custom elements, their properties and
  `bind:` on them.
- [How it works](how-it-works.md#lu-tabs) covers the element, disabled tabs and indicator placement.

## API

### Tabs.Root

| Prop            | Type                         | Default               |                                                  |
| --------------- | ---------------------------- | --------------------- | ------------------------------------------------ |
| `value`         | `string`                     |                       | Selects the tab with this value when it changes. |
| `defaultValue`  | `string`                     | the first enabled tab | The tab selected at first, without `value`.      |
| `onValueChange` | `(value: string) => void`    |                       | Called after the user selects another tab.       |
| `bind:value`    | `Signal<string>`             |                       | Stands in for `value` and `onValueChange`.       |
| `orientation`   | `"horizontal" \| "vertical"` | `"horizontal"`        | Which arrow keys move between the tabs.          |

`Root` also takes the props of an element (`class`, `style`, `data-*`, events) and passes them to
`<lu-tabs>`.

### Tabs.List

| Prop              | Type      | Default |                                                                                            |
| ----------------- | --------- | ------- | ------------------------------------------------------------------------------------------ |
| `activateOnFocus` | `boolean` | `false` | Selects a tab as soon as it receives focus (automatic activation), as Zag does by default. |
| `loopFocus`       | `boolean` | `true`  | The arrow keys go from the last tab to the first and back.                                 |

### Tabs.Tab and Tabs.Panel

| Prop       | On    | Type      |                                                               |
| ---------- | ----- | --------- | ------------------------------------------------------------- |
| `value`    | both  | `string`  | Pairs a tab with its panel. Required.                         |
| `disabled` | `Tab` | `boolean` | The tab takes focus but cannot be selected (`aria-disabled`). |

Each takes the props of the element it renders. A `Tab`'s `id` names it, and its `Panel` points at
it; a `Panel` keeps its own `id`, which its tab points at (see [Ids](README.md#ids)). `role`,
`value`, `aria-selected`, `aria-controls`, `aria-labelledby`, `tabindex` on tabs and `hidden` stay
the parts' own.

When the selected tab becomes disabled, the first enabled tab takes over.
If all are disabled, none is selected and the first is the tab stop.

### Tabs.Indicator

Takes the props of a `<span>` without children. Put it after the tabs inside `Tabs.List`.
It hides when no tab can be selected.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Tab` | — | A function that forwards props to the native button. |
| `nativeButton` | `Tab` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `List`, `Panel`, `Indicator` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Tabs.Indicator.** The `--lu-tabs-indicator-*` variables are on `Root`,
instead of Base UI's `--active-tab-*` on the indicator, and there is no `renderBeforeHydration`:
anchor positioning places it from the server HTML. No `data-activation-direction`.
