---
id: doc-17
title: 'Proposal: copy-in themed components and the lumiose.dev registry'
created_date: '2026-12-31T01:01:27Z'
updated_date: '2026-12-31T13:24:40Z'
labels:
  - proposal
  - ui
---
Proposal for TASK-663 (and TASK-663.1, TASK-545), approved on 2026-12-31 with the changes in
TASK-663 Q3, recorded as decision-106: the copied files import no CSS (one app-level `ui.css`
does), the shared item rules go in `items.css`, and the registry serves a snapshot per release.
This document follows decision-106 where they differed. Phase 1 (section 8) is built; section 9
keeps the questions with their answers.

Already decided: decision-93 and TASK-663 Q1 and Q2. The primitives stay headless.
`lumiose ui add <names>` (and `--all`) copies themed wrappers into `src/components/ui/`, with
`--dir` to change the directory and the choice remembered. Each component's theme CSS is copied
next to its wrapper, with one shared tokens file. The package keeps building
`themes/default.css` from the same files. `variant` is typed and renders `data-variant`. A
registry on lumiose.dev installs the same files with `npx shadcn add`.

## Summary

- **A themed component is a small `.tsx` file plus a `.css` file.** The `.tsx` file re-exports
  the headless namespace and replaces only the parts that take a theme class or a variant. It
  imports no CSS: `src/components/ui/ui.css`, which `lumiose ui add` keeps, imports `tokens.css`,
  `items.css` when needed and each added component's CSS, and the root layout imports it once
  after `@lumiose/ui/styles.css`. The app ships the theme CSS of the components it added, and
  decides where it loads.
- **One source in the repo:** `packages/ui/themed/`, a flat folder that looks the same as the
  app's `src/components/ui/`. A script builds `themes/default.css` from it, and a check keeps
  them in sync.
- **One item format, three readers.** Each component is an item in shadcn's registry format. The
  package ships `registry.json` (the index, without contents) and `themed/`, and `lumiose ui add`
  reads them offline from the installed `@lumiose/ui`, so the copy always matches the installed
  version. apps/web serves the items, as snapshots written at each @lumiose/ui release, at
  `https://lumiose.dev/r/<name>.json` for the shadcn CLI.
- **The shadcn CLI works without Tailwind once a `components.json` exists.** The spike
  (section 5) ran `npx shadcn@4.24.1 add` against hand-written items in a scaffolded Lumiose
  app. It wrote the wrapper, its CSS and the tokens file, and the app built and type-checked.
  `shadcn init` cannot run in a Lumiose app (it requires Tailwind), so `lumiose ui add` writes
  `components.json` and an import alias the first time it runs.

## 1. What a themed component is

### The wrapper's shape

The wrapper keeps the headless namespace. It replaces the parts that take a theme class or a
variant and re-exports the rest unchanged. Readers learn one API: the themed `Tabs` has the same
parts and props as `@lumiose/ui`'s `Tabs`, and the class lands on the right part.

```tsx
// src/components/ui/tabs.tsx
import { Tabs as Base, type TabsRootProps } from "@lumiose/ui/tabs";

function Root({ class: className, ...rest }: TabsRootProps) {
  return <Base.Root {...rest} class={["lu-tabs", className]} />;
}

/** @lumiose/ui's Tabs with the default theme. Yours to edit. */
export const Tabs = { ...Base, Root };
```

```tsx
import { Tabs } from "#/components/ui/tabs.tsx";

export function AccountSettings() {
  return (
    <Tabs.Root defaultValue="account">
      <Tabs.List aria-label="Account settings">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="password">Password</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="account">Your name and email.</Tabs.Panel>
      <Tabs.Panel value="password">Change your password.</Tabs.Panel>
    </Tabs.Root>
  );
}
```

Rules every wrapper follows:

- **It imports the primitive from its entry** (`@lumiose/ui/tabs`), not from `@lumiose/ui`. That
  way the build reaches only that module's client scripts (reachable.ts). In the spike, Button,
  Tabs and Dialog wrappers loaded exactly their three scripts.
- **The theme class comes first, then the author's class:** `class={["lu-tabs", className]}`.
  This is the idiom from the styles reference. Scoped classes still pass through: in the spike,
  `<Button class="wide">` rendered `class="lu-button wide"` with the page's scope marker.
- **`variant` is typed and renders `data-variant`.** When `variant` is omitted, no attribute is
  rendered. A typo is a type error: `variant="danger"` failed `lumiose check` in the spike with
  TS2322.
- **It imports no CSS** (decision-106): the library never imports CSS, and the copies are app
  code. `ui.css` imports `tokens.css`, `items.css` when an added component needs it, and each
  added component's CSS, in default.css's order; the app imports `ui.css` once in the root
  layout, after `@lumiose/ui/styles.css`.
- **The files are `.tsx` + `.css`, not `.stsx`.** A `.stsx` style block is scoped. It would not
  reach the elements the primitive renders without `:deep()`, and the shadcn CLI knows `.tsx`.
- **No `cn()` helper and no `lib/utils`.** Lumiose's `class` takes arrays and objects.

Alternative: flat names in shadcn's style (`TabsList`, `TabsTrigger`). They would match shadcn
habits, but they add a second vocabulary next to the headless docs. Not recommended.

### Variants and other typed props

The theme styles these values today. Each one becomes a typed prop. Omitting the prop gives the
plain look.

| Component      | Prop          | Values                                              | Renders                                 |
| -------------- | ------------- | --------------------------------------------------- | --------------------------------------- |
| Button         | `variant`     | `"primary"`, `"destructive"`                        | `data-variant`                          |
| Badge          | `variant`     | `"secondary"`, `"outline"`, `"destructive"`         | `data-variant`                          |
| Alert          | `variant`     | `"info"` (the default), `"success"`, `"warning"`, `"destructive"` | `data-variant`            |
| Spinner        | `size`        | `"sm"`, `"md"`, `"lg"`                              | `data-size`                             |
| Skeleton.Item  | `shape`       | `"circle"`                                          | `data-shape`                            |
| ButtonGroup    | `orientation` | `"horizontal"` (the default), `"vertical"`          | `data-orientation`                      |
| Progress.Root  | `variant`     | `"circle"`                                          | the `lu-progress-circle` class instead of `lu-progress` |
| Table.Head, Table.Cell | `align` | `"start"` (the default), `"center"`, `"end"`     | `data-align`                            |
| Table.Row      | `selected`    | `boolean`                                           | `data-selected` (TASK-665)              |

Primitives already type these, so the wrappers add nothing for them: NumberField `icons` and
`buttons`, Toast `type` (`data-type`), and `orientation` on Toolbar, Slider, Splitter, Steps,
ToggleGroup, NavigationMenu and Separator.

Each wrapper exports its variant type (`export type ButtonVariant = …`), so other wrappers and
app code can reuse it.

### Button-like parts

A trigger or close button that stands on its own takes `lu-button` today:
`<Dialog.Close class="lu-button" data-variant="destructive">`. The primitives have no `asChild`
or `render` prop, so `<Button>` cannot stand in for the part. The proposal is that these parts
render as themed buttons and take `variant`:

- Dialog.Trigger and Dialog.Close
- Popover.Trigger and Popover.Close
- Drawer.Trigger and Drawer.Close
- Menu.Trigger, when it is not in a Menubar
- FileUpload.Trigger and FileUpload.Clear

The exact list is confirmed per component while building. Triggers that their component's CSS
already styles stay as they are: Select, Combobox, Collapsible, Tabs, Menubar and Toast.Close.

### Samples

**Button** (the spike's file, as installed by shadcn):

```tsx
// src/components/ui/button.tsx (packages/ui/themed/button.tsx has its doc comments)
import { Button as Base, type ButtonProps as BaseProps } from "@lumiose/ui/button";

export type ButtonVariant = "primary" | "destructive";

export type ButtonProps = BaseProps & {
  /** The look: omit it for the plain button. */
  variant?: ButtonVariant;
};

export function Button({ variant, class: className, ...rest }: ButtonProps) {
  return <Base {...rest} class={["lu-button", className]} data-variant={variant} />;
}
```

```html
<!-- <Button variant="primary" class="wide">Save</Button> <Button>Cancel</Button> -->
<button type="button" class="lu-button wide" data-variant="primary" data-lum-r9my71nr>Save</button>
<button type="button" class="lu-button">Cancel</button>
```

**Dialog** (a themed Popup, with button-like Trigger and Close):

```tsx
// src/components/ui/dialog.tsx
import {
  Dialog as Base,
  type DialogCloseProps,
  type DialogPopupProps,
  type DialogTriggerProps,
} from "@lumiose/ui/dialog";
import type { ButtonVariant } from "./button.tsx";

type Themed<Props> = Props & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: Themed<DialogTriggerProps>) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

function Close({ variant, class: className, ...rest }: Themed<DialogCloseProps>) {
  return <Base.Close {...rest} class={["lu-button", className]} data-variant={variant} />;
}

function Popup({ class: className, ...rest }: DialogPopupProps) {
  return <Base.Popup {...rest} class={["lu-dialog", className]} />;
}

export const Dialog = { ...Base, Trigger, Popup, Close };
```

```tsx
import { Dialog } from "#/components/ui/dialog.tsx";

export function DeleteProject() {
  return (
    <Dialog.Root role="alertdialog">
      <Dialog.Trigger>Delete project…</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>
          This removes the project and its deployments.
        </Dialog.Description>
        <footer>
          <Dialog.Close value="cancel">Cancel</Dialog.Close>
          <Dialog.Close variant="destructive" value="delete">
            Delete
          </Dialog.Close>
        </footer>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
```

Today's version of this demo needs four hand-applied classes and one `data-variant`. The themed
version needs none. Pattern components (Card, Table and the others) are in section 6.

## 2. Source of truth in the repo

### Layout

```text
packages/ui/
  themed/                 the copy-in layer: exactly what lands in src/components/ui/
    tokens.css            :root palette, page colours, --lu-icon-*, --lu-item-* (shared)
    items.css             the shared item rules of Menu, Combobox, Select, Command and
                          InlineAutocomplete (phase 3)
    button.tsx  button.css
    dialog.tsx  dialog.css
    card.tsx    card.css
    …
  registry.json           the item index (shadcn's registry.json format): names, files,
                          registryDependencies; shipped, read by lumiose ui add
  src/themes/default.rest.css   the rules not yet split into themed/, with a marker per file
  src/themes/default.css  generated from themed/*.css and default.rest.css; committed, checked
```

- **Flat, like the app.** Relative imports (`./tokens.css`, `./button.tsx`) work the same in the
  repo and in the app, so the files are copied byte for byte.
- **Outside `src/` and outside `exports`.** decision-93 rejected a themed entry point, so these
  files are not importable as `@lumiose/ui/...`. The package ships them through `files`. The
  wrappers import the primitives by package name (`@lumiose/ui/button`), which a package can do
  through its own `exports`.

### Building `themes/default.css`

`node scripts/theme.ts` (in packages/ui, `theme:gen`) writes `src/themes/default.css` from
`src/themes/default.rest.css`: the header comment, `@layer lu.core, lu.theme;` and the rules not
yet split. Each `/* @themed <name> */` line takes the rules inside `themed/<name>.css`'s
`@layer lu.theme { … }` block; a `/* @themed <name> forced-colors */` line takes that file's
`@media (forced-colors: active)` blocks, so they keep their place next to the other components'
forced-colours rules. `theme:check` fails when the file is stale, and `theme.test.ts` checks the
same in `pnpm test`, the way `docs:check` works. The file stays committed, because the workspace
exports `./src/themes/default.css` directly. The test also compares a hash of the file's rules
(selector, declarations and at-rules, in order) with the hash before the split: phase 1 changed
no rule.

Splitting today's file is mostly mechanical: 44 sections, about one per component. Three kinds
of rules need a decision:

- **The shared item contract (TASK-627)** groups selectors of Menu, Combobox, InlineAutocomplete,
  Command and Select. It moves whole into a second shared file, `items.css` (Q6), which those
  five items depend on.
- **Forced colours** is one `@media (forced-colors: active)` block today. Each component's file
  gets its own block.
- **Rules that name two components** (13 selectors, such as `.lu-dialog .lu-command` or
  `.lu-input-group .lu-button`) go in the file of the component that contains the other one.
  They do nothing until both are on the page.

Today's default.css is about 5,800 lines. The generated file keeps the same selectors, so apps
that put classes on parts by hand see no change.

### Docs, demos and the site

- Docs examples import themed components as `import { Dialog } from
  "#/components/ui/dialog.tsx";` (Q3).
- `apps/web/scripts/ui-demos.ts` already generates the demos from the docs. It rewrites
  `#/components/ui/` to the relative path of `packages/ui/themed/`. The /ui pages keep importing
  `themes/default.css`, which has the same rules as the themed files.
- The docs examples test (packages/cli) resolves `#/components/ui/*` to `packages/ui/themed/*`
  when it type-checks the `tsx check` blocks.

### Type checks and tests

- `packages/ui/tsconfig.json` includes `themed/`, so `pnpm check` type-checks every wrapper.
- One test per wrapper renders it on the server and asserts which part has the theme class and
  that `variant` renders `data-variant` (and nothing when omitted). This is the check that was
  missing: a class on the wrong part no longer fails silently.
- Registry tests: every item validates against a pinned copy of shadcn's `registry-item.json`
  schema, and every `registryDependencies` entry resolves.
- `theme:check` and the existing `theme-classes.test.ts` (it reads the generated file).

## 3. `lumiose ui add`

### Usage

```text
lumiose ui add <names...> [--dir <dir>] [--overwrite] [--dry-run]
lumiose ui add --all
lumiose ui diff [names...]              (phase 4)
lumiose ui list                         (names, and which are installed)
```

`ui` is a command group, like `agents init`. The global options (`--root`, `--format json`)
apply.

| Flag               | Does                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `--all`            | Every item                                                                                |
| `--dir <dir>`      | Where the files go (default `src/components/ui`). Must be inside `src/`, which is what `lumiose check` type-checks. Written to the config |
| `--overwrite`      | Replace files that differ from the package's copy                                         |
| `--dry-run`        | Print what would be written, write nothing                                                |
| `--registry <url>` | Read items from a registry URL instead of the installed package (a fork, or lumiose.dev) |

### What it does

1. **Finds the items** in the installed `@lumiose/ui` (`node_modules/@lumiose/ui/registry.json`,
   with the files in `themed/`). It works offline, and the copy matches the version the app
   runs. If `@lumiose/ui` is not installed, or ships no registry.json, it stops (exit 2) and says
   what to install; it never installs packages itself.
2. **Resolves dependencies:** each item's `registryDependencies` (`tokens` always, `button` for
   Dialog, `menu` for ContextMenu and Menubar, `checkbox` for CheckboxGroup). An unknown name is
   an error that suggests the closest name (suggest.ts).
3. **Writes the files**, never asking a question:
   - A missing file is written.
   - An identical file is left alone.
   - A file that differs is kept and reported. If it belongs to an item you named, the command
     exits 1 and points to `--overwrite` or `lumiose ui diff`. If it belongs to a dependency,
     it is a note: you have probably edited `tokens.css` on purpose. `--overwrite` replaces only
     the named items' files.
4. **Sets up the project the first time:** it writes `components.json` and adds
   `"imports": { "#/*": "./src/*" }` to package.json (Q2, Q3). If `#/*` already maps elsewhere,
   it stops with help.
5. **Keeps `ui.css`**: a new one imports `tokens.css` and every themed CSS file in the folder; an
   existing one gains an `@import` for each added item's CSS, in the registry's order, and keeps
   the app's own lines.
6. **Prints the layout line** (`import "#/components/ui/ui.css";`, after
   `@lumiose/ui/styles.css`) unless the root layout (`src/routes/layout.*`) already imports
   `ui.css`. It never edits the layout.
7. **Notes** a root layout that still imports `@lumiose/ui/themes/default.css` (section 7).

```text
$ lumiose ui add button card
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

Use them:
  import { Button } from "#/components/ui/button.tsx";
  import { Card } from "#/components/ui/card.tsx";
```

```text
$ lumiose ui add button
…
Kept src/components/ui/button.css: it differs from @lumiose/ui 0.3.0's copy.
  Replace it: lumiose ui add button --overwrite
```

With `--format json`: `{ "command": "ui add", "ok": true, "dryRun": false, "version": "0.3.0",
"dir": "src/components/ui", "files": [{ "file", "item", "action", "requested" }], "setup":
[{ "file", "action" }], "layout": { "file", "imported", "import", "importsDefaultTheme"? } }`,
where `action` is `created`, `overwritten`, `updated` (ui.css), `unchanged` or `kept`; unknown
names add `unknown: [{ name, suggestions }]`. Exit codes: 0 written or unchanged, 1 a requested
file was kept or a name is unknown, 2 misuse or the tool failed. `lumiose ui diff` joins the
"Replace it" hint in phase 4.

### How copied code takes theme fixes

The app owns the copy, so fixes never arrive on their own. Three steps, from cheapest:

1. The changelog of `@lumiose/ui` lists the themed files each release changes.
2. `lumiose ui diff [names]` (phase 4) prints a unified diff between each installed file and the
   installed package's copy. Plain `lumiose ui diff` lists the files that differ. shadcn has the
   same thing (`shadcn add --diff`).
3. `lumiose ui add <name> --overwrite` takes the new copy; git shows what you lose.

Later, if needed: record each item's version in `components.json`. Then `diff` can do a
three-way merge with the base taken from that version's tarball. Not proposed now.

## 4. The registry on lumiose.dev

### URLs

| URL                                   | Holds                                                     |
| ------------------------------------- | --------------------------------------------------------- |
| `https://lumiose.dev/r/<name>.json`   | One item (`button`, `dialog`, `tokens`, `card`, …)        |
| `https://lumiose.dev/r/registry.json` | The index: shadcn's `registry.json` schema, items without `content` |

### Item format

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "dialog",
  "type": "registry:ui",
  "title": "Dialog",
  "description": "A modal or non-modal dialog, with the default theme.",
  "dependencies": ["@lumiose/ui@^0.4.0"],
  "registryDependencies": [
    "https://lumiose.dev/r/tokens.json",
    "https://lumiose.dev/r/button.json"
  ],
  "files": [
    { "path": "ui/dialog.tsx", "type": "registry:ui", "content": "…" },
    { "path": "ui/dialog.css", "type": "registry:ui", "content": "…" }
  ],
  "docs": "Import it from #/components/ui/dialog.tsx. Docs: https://lumiose.dev/ui/dialog/",
  "meta": { "lumiose": { "ui": "0.4.0", "variants": { "Dialog.Close": ["destructive", "primary"] } } }
}
```

- `registryDependencies` are full URLs. A bare name such as `"button"` means shadcn/ui's own
  Button. `lumiose ui add` reads the same URLs and maps them to its local items.
- A file may belong to several items: Autocomplete ships `combobox.css`. When the content is the
  same, the second write is skipped as identical.
- `meta.lumiose.variants` lets the MCP and the docs list the variants without parsing TSX.

### Building and serving

One generator in packages/ui (`registryItems({ version, baseUrl })`) reads `themed/` and returns
the items. Three readers use it:

- `pnpm release:ui` writes the items, with their contents, into a committed snapshot that
  apps/web serves (decision-106). The package itself ships `registry.json` and `themed/`, which
  `lumiose ui add` reads.
- apps/web serves the items as static endpoints:
  `src/routes/r/[item]/route.ts` exports `GET` and `staticPaths()`, and returns
  `{ params: { item: "button.json" } }` for each item. The prerender writes an endpoint to its
  URL path (`dist/client/r/button.json`), as it does for `search.json`.
  `src/routes/r/registry.json/route.ts` serves the index.
- Tests use it directly.

Caching: GitHub Pages serves `.json` as `application/json`, cached for a few minutes, and allows
cross-origin requests. I haven't checked this for lumiose.dev; item URLs are not hashed, so
nothing needs longer caching.

### Versioning

Decided (Q7, decision-106): a snapshot written at each @lumiose/ui release. `pnpm release:ui`
writes the items into a committed folder that the site serves, so the items on lumiose.dev always
match the latest release on npm, while the /ui docs follow `main`. Items pin
`@lumiose/ui@^<released version>` and record it in `meta`. `lumiose ui add` reads the installed
package's items by default, so it is always version-matched. Rejected: following `main` (an item
could use an unreleased prop) and versioned paths (`/r/0.4.0/…`).

## 5. shadcn CLI compatibility

### Mapping onto `registry-item`

| shadcn field           | Lumiose use                                                                      |
| ---------------------- | -------------------------------------------------------------------------------- |
| `type`                 | `registry:ui` for the item and every file. Files then go to `aliases.ui` and stay together, so `./tokens.css` resolves. `registry:file` needs a fixed `target`, which would ignore the app's directory. |
| `files[].target`       | Not set. The `ui` alias decides, as for shadcn/ui's own components.              |
| `dependencies`         | `@lumiose/ui@^x.y.z`. shadcn runs the package manager when it is missing (not tested). |
| `registryDependencies` | Full URLs (above).                                                               |
| `cssVars`, `css`, `tailwind` | Not used. They write into the Tailwind CSS file named in `components.json`. Lumiose ships plain CSS files with `--lu-` properties instead. |
| `registry:style`, `registry:theme`, `registry:base` | Not used. `tokens` is a `registry:ui` item with one CSS file.        |
| `docs`, `meta`, `title`, `description` | Filled in (above).                                               |

### What the shadcn CLI assumes, and how we handle it

| Assumption                         | In a Lumiose app                                             | Handling                                                                    |
| ---------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `components.json` exists           | No. Without it, `add` offers to run `init`                   | `lumiose ui add` writes it (or the docs show it to paste)                   |
| `init` works                       | No: it requires Tailwind (checked: "No Tailwind CSS configuration found") | Never run `shadcn init`. Our `components.json` sets `tailwind.css` to `""` |
| An import alias                    | None. Without one, `add` wrote into a literal `@/` folder    | package.json `"imports": { "#/*": "./src/*" }` and aliases `#/components/ui` |
| Tailwind classes, `cn()`, `lib/utils` | Not used                                                  | Wrappers use `class` arrays; no utils item                                  |
| `"use client"` (RSC)               | Lumiose has no RSC                                           | `"rsc": false`                                                              |
| `.tsx` → `.jsx` when `tsx: false`  | Lumiose apps are TypeScript                                  | `"tsx": true`                                                               |
| Framework detection                | It detected "Vite"; only `init` uses it                      | Not needed                                                                  |
| Comments                           | It **removed the comment before the first import** (line and JSDoc) | Put the file's header comment after the imports                     |
| Overwrites                         | It asks per file, even with `--yes`; `--overwrite` replaces  | Same result as ours; documented                                             |

The `components.json` that `lumiose ui add` writes (the one the spike used, with `#/` aliases):

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": { "config": "", "css": "", "baseColor": "neutral", "cssVariables": false },
  "aliases": {
    "components": "#/components",
    "ui": "#/components/ui",
    "utils": "#/lib/utils",
    "lib": "#/lib",
    "hooks": "#/hooks"
  },
  "registries": { "@lumiose": "https://lumiose.dev/r/{name}.json" }
}
```

`style`, `tailwind` and `baseColor` mean nothing to Lumiose, but shadcn expects them. With
`registries`, `npx shadcn add @lumiose/dialog` works too. Listing `@lumiose` in shadcn's public
registry directory would make that work without the config line. That is an outside
submission, for later (Q10).

### The spike

Setup: `create-lumiose -t static --ui` in `.local/`, installed from npm (`@lumiose/ui` 0.3.0,
`lumiose` 0.9.1). Hand-written `tokens`, `button`, `card` and `badge` items were served from a
local static server. shadcn CLI 4.24.1. What happened:

1. **No `components.json`:** `shadcn add <url> --yes` stopped on a prompt ("You need to create a
   components.json file… Proceed?"). Answering yes ran `init`. After the component library and
   preset prompts, it failed: "No Tailwind CSS configuration found" and "Could not find valid
   path aliases or package imports".
2. **`components.json` without an alias that resolves:** `add` succeeded but wrote
   `@/components/ui/button.tsx` into a literal `@/` folder at the project root.
3. **tsconfig `paths` `"@/*": ["./src/*"]`:** it wrote `src/components/ui/{tokens.css,
   button.tsx, button.css}`. The CSS was byte for byte the same. The `.tsx` lost its first
   line, a `//` comment.
4. **package.json `"imports": { "#/*": "./src/*" }` and `#/` aliases instead:** the same
   result, with no tsconfig change. A page importing `#/components/ui/button.tsx` passed
   `lumiose check` and `lumiose build`. The page's CSS linked `tokens`, `button` and `card`
   after the layout's `styles.css`, and only on that page.
5. **Dependencies and overwrites:** `card` depended on `button` by URL. shadcn fetched the
   dependency, skipped the identical files and asked before replacing an edited `button.css`
   (kept when declined). `--dry-run` listed the files and "+ @lumiose/ui". A JSDoc block before
   the imports was also removed. Relative `./button.tsx` imports were left alone.
6. **Namespaced registry:** with `"registries": { "@lumiose": "http://localhost:5460/r/{name}.json" }`,
   `shadcn add @lumiose/badge` worked, and so did the dependency `@lumiose/tokens`.
7. **Namespace wrappers** (Tabs, Dialog, written by hand in the app): `lumiose check` passed.
   The built HTML had `<lu-tabs class="lu-tabs">` and `<dialog … class="lu-dialog">`, and it
   loaded the Button, Tabs and Dialog client scripts.

Unrelated to the proposal: `lumiose build` of the fresh app exited 1 with ENOENT for
`dist/client/assets/loader-*.js` after prerendering every route, with or without the themed
page. That was the published 0.9.1; I haven't checked it against `main`.

Not checked: shadcn installing `@lumiose/ui` when it is missing; `shadcn add --all`, `search`
and `view` against `/r/registry.json`; Node 24's own resolver for `#/` imports (Vite and
TypeScript 7 resolve them; the app runs on Node 26 here); a real lumiose.dev deployment.

## 6. Pattern components (TASK-663.1)

These have no headless primitive (decision-93), so the themed file is the whole component. Each
one renders the ARIA that theming.md asks authors to copy today.

### Card

```tsx
// src/components/ui/card.tsx (excerpt)
type Div = JSX.IntrinsicElements["div"];

function Root({ class: className, ...rest }: Div) {
  return <div {...rest} class={["lu-card", className]} />;
}
function Header(props: JSX.IntrinsicElements["header"]) {
  return <header {...props} />;
}
function Title(props: JSX.IntrinsicElements["h3"]) {
  return <h3 {...props} />;
}
// Description (<p>), Content (<div>) and Footer (<footer>) likewise.

export const Card = { Root, Header, Title, Description, Content, Footer };
```

```tsx
<Card.Root>
  <Card.Header>
    <Card.Title>Production</Card.Title>
    <Card.Description>Deployed 2 minutes ago</Card.Description>
  </Card.Header>
  <Card.Content>All health checks are passing.</Card.Content>
  <Card.Footer>
    <Button>Logs</Button>
    <Button variant="primary">Promote</Button>
  </Card.Footer>
</Card.Root>
```

The parts map onto the selectors the theme has today (`> header`, `> :not(header, footer)`,
`> footer`). `Card.Title` is an `<h3>`. A page that needs another heading level edits its copy.
A `level` prop is an alternative.

### Table

```tsx
type Labelled = { "aria-label": string } | { "aria-labelledby": string };
type RootProps = JSX.IntrinsicElements["div"] & Labelled;

function Root({ class: className, children, ...rest }: RootProps) {
  return (
    <div {...rest} class={["lu-table", className]} role="region" tabindex={0}>
      <table>{children}</table>
    </div>
  );
}
type Align = "start" | "center" | "end";
function Cell({ align, ...rest }: JSX.IntrinsicElements["td"] & { align?: Align }) {
  return <td {...rest} data-align={align === "start" ? undefined : align} />;
}
function Row({ selected, ...rest }: JSX.IntrinsicElements["tr"] & { selected?: boolean }) {
  return <tr {...rest} data-selected={selected ? "" : undefined} />;
}
// Head (<th>, with align) likewise.

export const Table = { Root, Row, Head, Cell };
```

```tsx
<Table.Root aria-label="Recent invoices">
  <caption>Recent invoices</caption>
  <thead>
    <Table.Row>
      <Table.Head scope="col">Invoice</Table.Head>
      <Table.Head scope="col" align="end">Amount</Table.Head>
    </Table.Row>
  </thead>
  <tbody>
    <Table.Row selected>
      <Table.Head scope="row">INV-001</Table.Head>
      <Table.Cell align="end">$250.00</Table.Cell>
    </Table.Row>
  </tbody>
</Table.Root>
```

The scroll region is labelled and focusable, so keyboard users can scroll it. The label is
required by the type: `<Table.Root>` without `aria-label` or `aria-labelledby` fails
`lumiose check`. `<thead>`, `<tbody>`, `<tfoot>` and `<caption>` stay plain elements, because
the theme styles them by descendant selectors and they need no props.

### Skeleton

```tsx
function Root(props: JSX.IntrinsicElements["div"] & { "aria-label": string }) {
  return <div {...props} role="status" aria-busy="true" />;
}
type ItemProps = Omit<JSX.IntrinsicElements["div"], "children"> & { shape?: "circle" };
function Item({ shape, class: className, ...rest }: ItemProps) {
  return <div {...rest} class={["lu-skeleton", className]} data-shape={shape} aria-hidden="true" />;
}
export const Skeleton = { Root, Item };
```

```tsx
<Skeleton.Root aria-label="Loading profile">
  <Skeleton.Item shape="circle" style={{ "inline-size": "2.5rem", "block-size": "2.5rem" }} />
  <Skeleton.Item style={{ "block-size": "0.875rem" }} />
</Skeleton.Root>
```

Screen readers hear one busy status with a name, not a run of empty boxes. A `Skeleton.Item`
outside a `Skeleton.Root` is still possible. The docs say not to do that, and the wrapper test
covers the pair.

### ButtonGroup, Badge, Kbd, KbdGroup, Label

```tsx
type ButtonGroupProps = JSX.IntrinsicElements["div"] &
  Labelled & { orientation?: "horizontal" | "vertical" };

export function ButtonGroup({ orientation, class: className, ...rest }: ButtonGroupProps) {
  return (
    <div
      {...rest}
      role="group"
      class={["lu-button-group", className]}
      data-orientation={orientation === "vertical" ? "vertical" : undefined}
    />
  );
}
```

```tsx
<ButtonGroup aria-label="Time range">
  <Button>Day</Button>
  <Button>Week</Button>
  <Button>Month</Button>
</ButtonGroup>
```

| Component    | Renders                                  | Props beyond the element's                 |
| ------------ | ---------------------------------------- | ------------------------------------------ |
| ButtonGroup  | `<div role="group" class="lu-button-group">` | `aria-label` or `aria-labelledby` (required), `orientation` |
| Badge        | `<span class="lu-badge">`                | `variant`                                  |
| Kbd          | `<kbd class="lu-kbd">`                   |                                            |
| KbdGroup     | `<span class="lu-kbd-group">`            |                                            |
| Label        | `<label class="lu-label">`               | `disabled` (renders `data-disabled`)       |

Kbd and KbdGroup share `kbd.tsx` and `kbd.css`. A Badge that is a link or a button is left out
of the first version: the app edits its copy, or puts `lu-badge` on an `<a>`.

## 7. Migration and docs

### Existing apps keep working

- `@lumiose/ui/themes/default.css` stays, generated with the same selectors. Hand-applied
  classes and `data-variant` keep working, and nothing has to change.
- **Moving over:** run `lumiose ui add` for the components the app uses, import
  `#/components/ui/ui.css` in the root layout, swap the imports from `@lumiose/ui` to
  `#/components/ui/…`, delete the `class="lu-…"` and `data-variant` attributes, then remove the
  `themes/default.css` import.
- **Using both is safe, but wasteful.** The rules are the same and in the same layer, so nothing
  breaks. But an edit in a copy that *removes* a declaration has no visible effect while
  default.css still applies it. `lumiose ui add` notes when the root layout still imports
  default.css. Later, `lumiose check` can warn too.
- **Layer order.** Every copied CSS file starts with `@layer lu.core, lu.theme;`, as default.css
  does. The copies are the app's own files, and the layout imports `ui.css` after `styles.css`,
  so the app still decides where `lu` goes among its layers, which is the point of decision-96.

### The docs

- **A new page, "Themed components"** (`packages/ui/docs/themed-components.md`): add a
  component, use it, edit it, take updates, install with the shadcn CLI. It follows the
  writing guide: a runnable example first, then the command's output.
- **Component pages lead with the themed example** and its `lumiose ui add` line. A "Headless"
  section follows, with the primitive's import and the styling hooks (Q8).
- **theming.md** keeps the class table as the CSS contract that the themed files and hand-made
  CSS share. It adds the four classes missing from the table today (`lu-input-group`,
  `lu-splitter`, `lu-file-upload`, `lu-password-field`). Its Structural classes section becomes
  the pattern components' pages: `lumiose docs card` then finds a page (doc-13 F6).
- **create-lumiose `--ui`** writes `components.json` and the `#/*` import, adds a starter set
  (Q9) and stops importing `themes/default.css`.

### Agents

- **The `lumiose-ui` skill:** use the themed components in `src/components/ui`. Add a missing
  one with `lumiose ui add <name>`. Never write `lu-*` classes or `data-variant` by hand. Edit
  the copies for app-wide changes.
- **The MCP `ui_components`** gains an `install` line, the themed import and the variants (from
  `meta.lumiose.variants`), and lists the pattern components. No new MCP tool: agents run the
  CLI.
- **`llms.txt` and the README** list the pattern components (TASK-663.1 AC 5).

## 8. Risks, costs and the plan

### Risks and costs

- **Copies drift.** That is the price of shadcn's model, which decision-93 chose. `ui diff` and
  the changelog make it visible.
- **Two outputs from one source.** The generator and `theme:check` keep default.css honest.
- **Changes in the shadcn CLI.** It already rewrites files (it drops leading comments). Pin a
  version in a test that runs `shadcn add` against a local registry. That test needs the network
  to install shadcn, so it fits a Playwright-style suite or a manual check, not `pnpm check`.
- **Package size.** The tarball gains `themed/` (about the size of today's 192 KB default.css
  source, plus the wrappers) and the small `registry.json`. The site's snapshot holds the same
  content again as JSON, outside the package.
- **Many small files.** About 60 items mean about 120 files. Each is small and is a file the app
  owns.
- **The `#/` alias** is a new convention for Lumiose apps. It is standard (Node subpath
  imports), resolved by Vite and TypeScript with no config, and shadcn accepts it.

### Plan

1. **Smallest useful slice (built).** `themed/` with `tokens`, `button`, `badge` and `card`;
   default.css generated from them plus `default.rest.css`; `registry.json`; `lumiose ui add`
   and `lumiose ui list` (offline, with `components.json`, `#/` and `ui.css`); the wrapper,
   generator and CLI tests; the "Themed components" page and the CLI reference. A fresh app ran
   `lumiose ui add button badge card`, `lumiose check` and `lumiose build`.
2. **The registry.** A generator in packages/ui turns `registry.json` plus the `themed/` files
   into full items (`files[].content`, `dependencies: ["@lumiose/ui@^x.y.z"]`, `meta`); the
   release snapshot, the `/r/` endpoints on apps/web, the schema test and the pinned-shadcn
   check. `lumiose ui add` keeps one loader seam (`parseRegistry`, which already accepts inline
   contents), so `--registry <url>` reads `/r/registry.json` and `/r/<name>.json` through the
   same code. Result: `npx shadcn add https://lumiose.dev/r/button.json` works (TASK-663 AC 6).
3. **Every component.** Split the rest of default.css and write every wrapper and the pattern
   components (TASK-663.1). Move the docs examples, the demos and create-lumiose `--ui` to the
   themed components (AC 2 to 5).
4. **Updates and agents.** Add `lumiose ui diff`, the skill and MCP changes, and the
   `lumiose check` warning about default.css.

## 9. Questions, answered

All answered on 2026-12-31 (TASK-663 Q3, decision-106): Q1 (a); Q2 (a); Q3 (a); Q4 (a); Q5 (a);
Q6 (b), a shared `items.css`; Q7 (b), a snapshot at each release; Q8 (a); Q9 (a), without a
`themes/default.css` import; Q10 as written; Q11 later. Also: the copies import no CSS, and
the app imports one `ui.css`. The questions as asked:

**Q1. Wrapper shape.**
(a) Keep the headless namespace and replace only the themed parts: `Tabs.Root`, `Dialog.Popup`.
(b) Flat names in shadcn's style: `TabsList`, `DialogContent`.
Suggested: (a).

**Q2. Where `--dir` and the setup are remembered.**
(a) `components.json`, which both CLIs read: `aliases.ui`.
(b) A `lumiose({ ui: { dir } })` option in vite.config. The CLI would have to edit TypeScript,
and shadcn still needs (a).
(c) A `"lumiose"` key in package.json, plus (a) for shadcn.
Suggested: (a).

**Q3. The import alias, and what the docs show.**
(a) `lumiose ui add` adds `"imports": { "#/*": "./src/*" }` to package.json, and the docs write
`import { Dialog } from "#/components/ui/dialog.tsx";`.
(b) tsconfig `paths` `"@/*"` (shadcn's habit), plus a Vite alias.
(c) No alias: relative imports in the docs. shadcn still needs (a) or (b).
Suggested: (a).

**Q4. Variant names and the other typed props.**
(a) As in the table in section 1: omitting `variant` gives the plain look, so there is no
`"default"` value. `size`, `shape`, `orientation`, `align` and `selected` are named after the
attribute they render. Progress uses `variant="circle"`.
(b) shadcn's habit of an explicit `variant="default"`, and `ProgressCircle` as its own
component.
Suggested: (a).

**Q5. Button-like parts** (Dialog.Trigger and Close, Popover, Drawer, Menu.Trigger, FileUpload).
(a) They render as themed buttons and take `variant`.
(b) Authors keep writing `class="lu-button"` on them.
Suggested: (a).

**Q6. The shared item rules** of Menu, Combobox, Select, Command and InlineAutocomplete.
(a) Split them per component, using the shared `--lu-item-*` tokens, with a test that keeps the
copies in step.
(b) A second shared file, `items.css`.
Suggested: (a), which keeps "one shared tokens file".

**Q7. Registry versioning.**
(a) Follow `main`, like the docs.
(b) A snapshot written at release.
(c) Versioned paths (`/r/0.4.0/…`) on top of (b).
Suggested: (a) now, and (b) if the drift causes problems.

**Q8. Docs order on component pages.**
(a) The themed example first, then a Headless section.
(b) Headless first, then themed.
Suggested: (a).

**Q9. create-lumiose `--ui`.**
(a) Set up `components.json` and `#/`, add `button` and `card`, and use them on the template's
home page.
(b) Set up only, and add nothing.
(c) Keep importing `themes/default.css` as today.
Suggested: (a).

**Q10. Pattern component APIs and names.**
Card as `Card.Root/Header/Title/Description/Content/Footer` (Title an `<h3>`). Table as
`Table.Root/Row/Head/Cell`, with a required `aria-label` or `aria-labelledby`. Skeleton as
`Skeleton.Root` (a labelled busy status) and `Skeleton.Item`. Flat `ButtonGroup` (label
required), `Badge`, `Kbd`, `KbdGroup` and `Label`. Files in kebab case (`button-group.tsx`),
named after the docs topics.
Suggested: as written. Alternatives: a `level` prop on `Card.Title`, and `label` instead of
`aria-label`.

**Q11. Listing `@lumiose` in shadcn's public registry directory**, so that `npx shadcn add
@lumiose/button` works without the `registries` line. This is an outside submission.
Suggested: later, after phase 2.
