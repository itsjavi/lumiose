# Installation

> Add `@lumiose/ui` and import `@lumiose/ui/styles.css` once in the root layout. The default theme is optional.

**Status:** in development, on npm with its own 0.x versions, apart from the version the other
Lumiose packages share.

## Add the package

`@lumiose/ui` needs a Lumiose app: it ships its components as TSX, which the app's build compiles
with the app's own code, and `lumiose` is its peer dependency. Install it from npm:

```sh
pnpm add @lumiose/ui
```

A new app can start with it: `create-lumiose --ui` adds the dependency, imports the stylesheets in
the root layout and adds the UI agent files (the `lumiose-ui` skill and a UI part in `AGENTS.md`).
In an app that already depends on it, `lumiose agents init` adds those agent files.

## Import the stylesheets

Import the structural CSS once in the root layout (`src/routes/layout.stsx`) so every page
has it. Add the default theme if you want its look.

```ts
import "@lumiose/ui/styles.css";
import "@lumiose/ui/themes/default.css"; // optional: the default theme
```

They sit in cascade layers, so your own CSS overrides them without specificity games
([Theming](theming.md#cascade-layers)). The default theme also paints the page in its colours, light
or dark, so the app needs no page background of its own.

For the theme's look without writing its classes, add [themed components](themed-components.md)
instead: `lumiose ui add button card` copies them into `src/components/ui/`, and the layout
imports their `ui.css` in place of `themes/default.css`.

`lumiose check` warns with [LUM3022](https://lumiose.dev/docs/errors/LUM3022/) when a
page renders UI components without structural CSS. The theme alone leaves popups and
panels without their positioning and hiding rules.

### Load individual stylesheets

You can choose per-component entries instead, such as `@lumiose/ui/dialog.css` for a
page that only uses Dialog. Check the package exports before adding an entry. Some
components have none, and LUM3022 checks only whether any structural CSS reaches the page.

```ts
import "@lumiose/ui/dialog.css";
```

## Use a component

Import a component from `@lumiose/ui` (or its own entry, `@lumiose/ui/popover`) and compose its
parts. In a page or a server component it renders as server HTML that works before any script
loads. The page loads the small scripts for the components it renders. With the default theme,
the `lu-` classes give it its look.

```tsx check
import { Popover } from "@lumiose/ui";

export function Help() {
  return (
    <Popover.Root>
      <Popover.Trigger class="lu-button">Help</Popover.Trigger>
      <Popover.Popup class="lu-popover">
        <Popover.Title>Help</Popover.Title>
        <Popover.Description>
          Server HTML: this popover opens without JavaScript.
        </Popover.Description>
      </Popover.Popup>
    </Popover.Root>
  );
}
```

To keep a component's state in a signal (`bind:open`, `bind:value`), render it inside an
[island](https://lumiose.dev/docs/concepts/islands/). Each component's page lists its parts,
props, keyboard contract and what works without JavaScript.

## Related

- [UI components](README.md): the approach and the components.
- [Themed components](themed-components.md): the default theme's components, copied into your app.
- [Theming](theming.md): the default theme's classes and `--lu-` properties, and your own CSS.
- [Getting started](https://lumiose.dev/docs/getting-started/): a new Lumiose app.
