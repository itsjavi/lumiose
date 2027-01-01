# CLI

> The `lumiose` command: every subcommand with its options, JSON output and exit codes.

The command comes with the `@lumiose/cli` package (`pnpm add -D @lumiose/cli`).

```sh
lumiose <command> [options]
lumiose <command> --help        # usage, options, exit codes and examples
lumiose help --format json      # every command, for agents
```

## Output contract

- **Exit codes:** `0` success, `1` problems found (errors, unformatted files, nothing found, a
  failed build, a server that could not start), `2` the tool itself failed or was misused (unknown
  command or option, missing tsconfig or oxlint, a project root that does not exist). Each
  command's `--help` lists its exit codes.
- **`--format json`:** stdout carries one JSON document, `{ "command": "<name>", "ok": <bool>, ... }`.
  `ok` is `true` exactly when the exit code is `0`. When the command could not do its job and no
  diagnostics explain why, `failure: { message, help? }` says so. Fields are only ever added.
  Usage errors are reported the same way (`lumiose chek --format json` prints `{ "command": "chek",
  "ok": false, "failure": {...}, "suggestions": ["check"] }`).
- **Logs** go to stderr with `--format json`, so stdout parses as JSON.
- **Typos** get suggestions: `lumiose chek` prints `Did you mean "lumiose check"?`.

Every option, and the commands it applies to. An option passed to a command it does not apply to
is a usage error (exit 2).

| Name                    | Type            | Default           | Description                                                                            |
| ----------------------- | --------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`               | All commands. Project root; the default is the current directory. `--cwd` is an alias. |
| `--format <format>`     | `human \| json` | `human`           | All commands. Output format.                                                           |
| `-h, --help`            | `boolean`       | `false`           | All commands. Help for the command.                                                    |
| `-v, --version`         | `boolean`       | `false`           | Without a command. The version (`{ command: "version", ok, version }` in JSON).        |
| `-p, --project <file>`  | `string`        | `tsconfig.json`   | `check`. tsconfig path relative to the root.                                           |
| `--check`               | `boolean`       | `false`           | `fmt`. List unformatted files and exit 1 instead of writing.                           |
| `--mcp`                 | `boolean`       | `false`           | `agents init`. Also register `lumiose mcp` for Claude Code and Codex.                  |
| `--port <n>`            | `number`        | —                 | `dev`, `preview`. Port; `0` picks a free one. Each command has its own default.        |
| `--host <addr>`         | `string`        | `localhost`       | `dev`, `preview`. Listen address (`0.0.0.0`: all addresses).                           |
| `--all`                 | `boolean`       | `false`           | `ui add`. Every themed component.                                                      |
| `--dir <dir>`           | `string`        | see `ui add`      | `ui add`, `ui list`. Where the themed components go, below `src/`.                     |
| `--registry <url>`      | `string`        | installed package | `ui add`. Read a Lumiose registry from a URL.                                          |
| `--overwrite`           | `boolean`       | `false`           | `ui add`. Replace the named components' files that differ from the package's copy.     |
| `--dry-run`             | `boolean`       | `false`           | `ui add`. Print what would be written, write nothing.                                  |

## lumiose dev

Starts the Vite dev server with SSR and HMR, until interrupted.

What an edit updates: a stylesheet or a file's `<style>` block updates in place; an edited
component in an island's own module re-renders its instances in place (the page, its scroll
position, the island's other components and the other islands keep their state; see
[hot updates](./vite.md)); an island module the compiler could not register re-renders the
island's instances from their props. An island module that other client modules import reloads
the page, since they would keep its old exports, and so does other client code (a module an
island or an SPA route imports).

Server-only code (pages, layouts and components that no island or SPA route imports, middleware,
the document) updates the page in place: the page fetches its URL again and patches its DOM to the
new HTML. Islands keep their DOM and state, and focus, scroll positions and form input survive; the
title, meta tags and stylesheets of the head follow the new page. The page reloads instead when
the new HTML changes the `<html>`, `<head>` or `<body>` attributes, adds or removes a script, or
changes an island's props, hydration strategy or slot content; when the response status changed,
redirected or is not HTML; when the page was the result of a form post; and when the render
reported errors (the reload shows the overlay).

With `--format json`, it prints one line once listening:
`{ "command": "dev", "ok": true, "url": "http://localhost:5173/", "urls": { "local": [...], "network": [...] } }`.

Every page gets the in-page inspector: Alt+Shift+L or the corner button opens it, and Alt+click
opens an element's source in your editor ([Dev tools](../concepts/dev-tools.md)).
`lumiose({ inspector: false })` turns it off.

Like Vite, the server stops when its stdin ends; start it with an open stdin when it runs in the
background. A project with its own Node server runs the same dev setup inside it with
[`createDevHandler()`](vite.md#createdevhandler).

```sh
lumiose dev [options]
```

```sh
lumiose dev --port 3000
```

| Name                    | Type            | Default     | Description                                                                             |
| ----------------------- | --------------- | ----------- | --------------------------------------------------------------------------------------- |
| `--port <n>`            | `number`        | `5173`      | Port; `0` picks a free one. The default is Vite's `server.port`, or the next free port. |
| `--host <addr>`         | `string`        | `localhost` | Listen address (`0.0.0.0`: all addresses). The default is Vite's `server.host`.         |
| `--root <dir>`, `--cwd` | `string`        | `.`         | Project root.                                                                           |
| `--format <format>`     | `human \| json` | `human`     | Output format.                                                                          |
| `-h, --help`            | `boolean`       | `false`     | Usage, options, exit codes and examples.                                                |

## lumiose build

Builds the client and server bundles into `dist/`, then prerenders the `static` routes and the `spa`
pages with `prerender`. When every route is prerendered (no `server` route, no `spa` route rendered
per request, no form action), the build
removes `dist/server`: `dist/client` is the whole site, and `serverEntry` is `null`.
`lumiose({ headers })` is written to `dist/client/_headers`.
Route modules' chunks and stylesheets are named after their route folder, since every page is
`page.stsx`: `blog/[slug]/page.stsx` builds to `assets/blog-slug-page-[hash].js` (an `spa` page) and
`assets/blog-slug-page-[hash].css`, `(app)/layout.stsx` to `assets/app-layout-[hash].css`. A Vite
config that sets its own `entryFileNames`, `chunkFileNames` or `assetFileNames` keeps its names.
Servers and deploy adapters cache exactly the files the build named by content hash for a year;
files you put in `public/assets/` revalidate
([`@lumiose/adapter-node`](./adapter-node.md#createstatichandler)).

Route errors (`LUM5002`, `LUM5003`, `LUM5005`, `LUM5006`) and compile errors exit 1. With
`--format json`, the report is
`{ outDir, clientDir, serverEntry, prerendered: [{ path, file, kind }] }`.

```sh
lumiose build [options]
```

```sh
lumiose build --format json
```

| Name                    | Type            | Default | Description                              |
| ----------------------- | --------------- | ------- | ---------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                            |
| `--format <format>`     | `human \| json` | `human` | Output format.                           |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples. |

## lumiose preview

Serves the build output until interrupted. With `dist/server`, it serves it with
`@lumiose/adapter-node` (a dependency of the project), and the app runs with `NODE_ENV=production`
unless `NODE_ENV` is set. Without it (every route prerendered), it serves
`dist/client` as a static site, no adapter needed: page URLs map to `about/index.html` or
`about.html`, and unknown URLs get `404.html` with status 404, as static hosts do. Every response,
static files included, gets `lumiose({ headers })` and Vite's `preview.headers`, which default to
`server.headers` (as with `vite preview`)
([adapter `headers`](./adapter-node.md#createhandler)).
`--format json` prints one line once listening: `{ "command": "preview", "ok": true, "url" }`.

```sh
lumiose preview [options]
```

```sh
lumiose preview --port 8080
```

| Name                    | Type            | Default     | Description                                |
| ----------------------- | --------------- | ----------- | ------------------------------------------ |
| `--port <n>`            | `number`        | `4173`      | Port; `0` picks a free one.                |
| `--host <addr>`         | `string`        | `localhost` | Listen address (`0.0.0.0`: all addresses). |
| `--root <dir>`, `--cwd` | `string`        | `.`         | Project root.                              |
| `--format <format>`     | `human \| json` | `human`     | Output format.                             |
| `-h, --help`            | `boolean`       | `false`     | Usage, options, exit codes and examples.   |

## lumiose check

Type-checks the project: runs typegen (`.lumiose/types/routes.d.ts`), writes shadow TSX files for
every `.stsx` (`.lumiose/shadow/`; also those of used Lumiose packages when the tsconfig extends
`.lumiose/tsconfig.generated.json`, as the template does, see
[tsconfig](./jsx.md#imports-outside-src-and-stsx-from-other-packages)), writes the generated
tsconfig, runs `tsc --noEmit -p tsconfig.json`, maps shadow positions back
to the `.stsx` sources (same line and UTF-16 column), and merges scanner, route, tsconfig and
compiler diagnostics for `.stsx` and `.tsx` files (such as `LUM1006` for a `<style>` block in a
`.tsx` file). For style diagnostics, the modules that `$` constants are imported from are resolved
like TypeScript resolves them (relative paths, tsconfig `paths`, package `exports`). Route
diagnostics use the project's default mode from `lumiose({ mode })`.

For `@lumiose/ui`, the check reports a part passed to an island outside its Root
([LUM4012](../errors/LUM4012.md)) and warns when a page uses components without
structural CSS ([LUM3022](../errors/LUM3022.md)).

With `--format json`, the report is
`{ command, ok, diagnostics: [...], summary: { errors, warnings, hints, files } }`.
Each JSON diagnostic has `source` (`ts`, `lumiose`, `oxlint`, `stylelint`), `code`, `severity`,
`file`, `line`, `column`, `endLine`, `endColumn`, `message`, and optional `help`, `docs` and
`fix`. A `fix` is `{ message, edits: [{ line, column, endLine, endColumn, text }] }`, with the same
positions as diagnostics; apply all its edits together.

TypeScript errors inside a raw-CSS `<style>` block of a `.tsx` file are dropped: `LUM1006` reports
the block, and renaming the file to `.stsx` removes them. TypeScript errors on an island call site
for a prop that cannot be serialized are reported as `LUM4002` on the prop (see
[LUM4002](../errors/LUM4002.md)). While the project has syntax errors, TypeScript reports no type
errors yet: the report then ends with a note (JSON: `notes: [...]`), and another run after the
fixes shows them.

```sh
lumiose check [options]
```

```sh
lumiose check -p tsconfig.app.json
```

| Name                    | Type            | Default         | Description                              |
| ----------------------- | --------------- | --------------- | ---------------------------------------- |
| `-p, --project <file>`  | `string`        | `tsconfig.json` | tsconfig path, relative to the root.     |
| `--root <dir>`, `--cwd` | `string`        | `.`             | Project root.                            |
| `--format <format>`     | `human \| json` | `human`         | Output format.                           |
| `-h, --help`            | `boolean`       | `false`         | Usage, options, exit codes and examples. |

## lumiose typegen

Writes the route types (`.lumiose/types/routes.d.ts`), the generated tsconfig
(`.lumiose/tsconfig.generated.json`) and syncs the shadow TSX files (`.lumiose/shadow/`), without
type-checking: what a bare `tsc` or an editor needs. With `--format json`, the report is
`{ routeTypes: { file, changed }, routes, shadows: { dir, files, written, deleted }, diagnostics, summary }`.
Exits 1 when the routes have errors.

```sh
lumiose typegen [options]
```

```sh
lumiose typegen --format json
```

| Name                    | Type            | Default | Description                              |
| ----------------------- | --------------- | ------- | ---------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                            |
| `--format <format>`     | `human \| json` | `human` | Output format.                           |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples. |

## lumiose routes

Lists the routes in match order, with their kind, mode (from the route, its layouts or the project
default `lumiose({ mode })`) and layouts. `spa (shell)` marks a `spa` page with `ssr = false`, and
`spa (prerendered)` a `spa` page rendered to HTML at build time, by its own `export const prerender`,
a layout's or `lumiose({ prerender })`.
With `lumiose({ i18n })`, the header names the locales and a `LOCALES` column lists the locales
each route declares (its own `locales` export, a layout's, or the default locale alone);
`locales() in <file>` marks a route whose `locales({ params })` function decides per params.
When the app has middleware, a `MIDDLEWARE` column shows each route's chain in the order it runs:
`src/middleware.ts`, then the folder `middleware.ts` files from the outermost folder in.

Paths in JSON are project-relative. Exits 1 when the routes have errors. With `--format json`, the
report is
`{ routesDir, defaultMode, i18n?, routes: [{ pattern, file, kind, mode, ssr?, prerender?, layouts, middleware, params, locales?, localesFrom? }], diagnostics, summary }`.

```sh
lumiose routes [options]
```

```sh
$ lumiose routes
Routes in src/routes (default mode: static): 2 pages, 1 endpoint

PATTERN        KIND      MODE    FILE                   LAYOUTS
/              page      static  page.stsx              layout.stsx
/api/search    endpoint  server  api/search/route.ts
/blog/[slug]   page      server  blog/[slug]/page.stsx  layout.stsx, blog/layout.stsx

$ lumiose routes   # with lumiose({ i18n })
Routes in src/routes (default mode: static, locales: en, es, fr (default en)): 3 pages, 0 endpoints

PATTERN       KIND  MODE    FILE                   LOCALES                             LAYOUTS
/             page  static  page.stsx              en, es, fr
/about        page  static  about/page.stsx        en, es
/blog/[slug]  page  static  blog/[slug]/page.stsx  locales() in blog/[slug]/page.stsx

$ lumiose routes   # with src/middleware.ts and src/routes/admin/middleware.ts
Routes in src/routes (default mode: server): 2 pages, 0 endpoints

PATTERN       KIND  MODE    FILE                   MIDDLEWARE                                LAYOUTS
/             page  server  page.stsx              src/middleware.ts                         layout.stsx
/admin/users  page  server  admin/users/page.stsx  src/middleware.ts > admin/middleware.ts  layout.stsx
```

| Name                    | Type            | Default | Description                              |
| ----------------------- | --------------- | ------- | ---------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                            |
| `--format <format>`     | `human \| json` | `human` | Output format.                           |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples. |

## lumiose lint

Runs oxlint on the project, including `.stsx` files (through their shadow TSX, with diagnostics
inside style blocks dropped) and leaving out `node_modules` and `.lumiose`, and, when the project
installs and configures stylelint, on each
block's CSS with `$` references replaced by same-length identifiers. The JSON report has the shape
of `lumiose check`'s.

```sh
lumiose lint [options]
```

```sh
lumiose lint --format json
```

| Name                    | Type            | Default | Description                              |
| ----------------------- | --------------- | ------- | ---------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                            |
| `--format <format>`     | `human \| json` | `human` | Output format.                           |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples. |

## lumiose fmt

Formats `.stsx` files: the TSX with oxfmt (each block replaced by a placeholder), then each block's
CSS separately with its `$` references protected, then re-indents and stitches the file together.
With `--check`, a `formatted` file is one that is not formatted yet. With `--format json`, the
report is
`{ check, files: [{ file, status, warnings, error? }], summary: { files, formatted, errors } }`.

```sh
lumiose fmt [paths...] [options]
```

```sh
lumiose fmt src/components --check
```

| Name                    | Type            | Default | Description                                           |
| ----------------------- | --------------- | ------- | ----------------------------------------------------- |
| `[paths...]`            | `string[]`      | `src`   | The files and folders to format.                      |
| `--check`               | `boolean`       | `false` | List unformatted files and exit 1 instead of writing. |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                                         |
| `--format <format>`     | `human \| json` | `human` | Output format.                                        |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples.              |

## oxlint, ESLint and Prettier

Projects that run the tools themselves add Lumiose through plugins. The lint rules are thin
adapters over the compiler: they report its `LUMxxxx` diagnostics (with help, the docs topic and
fixes), so every tool agrees with `lumiose check`. Project-wide checks (`LUM4003`, `LUM3012`, `LUM3022`) and the
style diagnostics of `$` constants imported from other modules need the whole project: run
`lumiose check` for those.

**oxlint** (JS plugins, alpha in oxlint): lints `.tsx` files; oxlint cannot parse `.stsx` yet, so
`lumiose lint` covers those.

```json
// .oxlintrc.json
{
  "jsPlugins": ["@lumiose/eslint-plugin"],
  "rules": { "lumiose/compiler": "error", "lumiose/compiler-warnings": "warn" }
}
```

**ESLint 9** (flat config): the recommended config also lints `.stsx` files through a processor
that hands ESLint the masked TSX (same offsets, so positions and fixes apply to the source). Parse
TSX with a TypeScript parser, such as typescript-eslint's.

```js
// eslint.config.js
import lumiose from "@lumiose/eslint-plugin";
import tseslint from "typescript-eslint";

export default [
  ...lumiose.configs.recommended,
  { files: ["**/*.tsx", "**/*.stsx/*.tsx"], languageOptions: { parser: tseslint.parser } },
];
```

**Prettier**: `@lumiose/prettier-plugin` formats `.stsx` like `lumiose fmt` (the TSX and each block's
CSS with Prettier's printers, re-indented at their placement), following Prettier's options; a
file with scanner or syntax errors is reported, not changed. oxfmt has no plugin API, so
`lumiose fmt` remains the way to format `.stsx` with oxfmt.

```json
// .prettierrc.json
{ "plugins": ["@lumiose/prettier-plugin"] }
```

## lumiose docs

Prints the version-matched docs from `node_modules/lumiose/docs`. When the project has
`@lumiose/ui` installed, its docs, which ship in its package and match its own version
(`node_modules/@lumiose/ui/docs`), join them as `ui/` topics. A bare name prefers concepts over
reference pages and lists the other matches. An exported name (case-sensitive, such as `signal`,
`Link` or `fail`) prints the section of the reference page that documents it. A search requires
every term to occur in a page.
Exits 1 when nothing matches.

```sh
lumiose docs [topic...] [options]
```

```sh
lumiose docs                  # the docs index
lumiose docs signals          # a topic by name...
lumiose docs concepts/signals # ...or by path
lumiose docs deploy           # a section's index (deploy/README), like errors
lumiose docs LUM2001          # a diagnostic page (also errors/LUM2001, diagnostics/LUM2001)
lumiose docs fetchJSON        # an exported name: its section of the API reference
lumiose docs bind:value       # no topic matches: search, best matches first
lumiose docs --format json    # { topics: [{ topic, title, summary }] }
lumiose docs signals --format json   # { topic, title, summary, related, content }
lumiose docs Link --format json      # { topic, heading, content }
lumiose docs "await island" --format json   # { query, results: [{ topic, title, score, snippet }] }
lumiose docs ui               # with @lumiose/ui installed: its index (ui/README)
lumiose docs dialog           # ...and a component's page (ui/dialog)
```

| Name                    | Type            | Default | Description                                                                          |
| ----------------------- | --------------- | ------- | ------------------------------------------------------------------------------------ |
| `[topic...]`            | `string[]`      | —       | A topic, a diagnostic code, an exported name or search terms. Without it: the index. |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                                                                        |
| `--format <format>`     | `human \| json` | `human` | Output format.                                                                       |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples.                                             |

## lumiose explain

Prints the long-form explanation of a diagnostic code: what it means, an example, and how to fix
it. Exits 1 for an unknown code and 2 for text that is not a code.

```sh
lumiose explain <code> [options]
```

```sh
lumiose explain LUM3010
lumiose explain lum3010 --format json   # { code, title, severity, category, topic, content }
```

| Name                    | Type            | Default | Description                                        |
| ----------------------- | --------------- | ------- | -------------------------------------------------- |
| `<code>`                | `string`        | —       | The diagnostic code, in any letter case. Required. |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                                      |
| `--format <format>`     | `human \| json` | `human` | Output format.                                     |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples.           |

## lumiose agents init

Makes an existing project agent-ready, as `create-lumiose` does for new ones: a Lumiose section in
`AGENTS.md` (between `<!-- lumiose:start … -->` and `<!-- lumiose:end -->`, pointing at
`node_modules/lumiose/docs`, the `.stsx` format, the key rules, such as islands for reactive UI
and `?client` scripts for small behaviour, and `lumiose check`), a `CLAUDE.md`
that references `@AGENTS.md`, the `lumiose` skill (`.claude/skills/lumiose/SKILL.md`) and the
`*.stsx linguist-language=TSX` line in `.gitattributes`, and a `tsconfig.json` that extends
`.lumiose/tsconfig.generated.json` when the project has none (an existing one is left alone).
When `package.json` depends on `@lumiose/ui`, the Lumiose section gets a UI part (its docs, the
`ui_components` tool, composing parts, the island boundary, the CSS import, the theme's classes
and the accessibility rules) and the
`lumiose-ui` skill (`.claude/skills/lumiose-ui/SKILL.md`) is written too; once the dependency is
gone, the next run drops the UI part. Re-running it updates only those parts. The Markdown it
writes is already formatted as oxfmt formats it, so running oxfmt over the project does not make
the next run update the files. `--mcp` also
registers `lumiose mcp` for Claude Code and
Codex, run with the package manager of the lockfile (see [MCP](mcp.md#register-it)); the JSON
report then has `mcp: { command, args, note }`.

```sh
lumiose agents init [options]
```

```sh
lumiose agents init
lumiose agents init --mcp           # also .mcp.json (Claude Code) and .codex/config.toml (Codex)
lumiose agents init --format json   # { files: [{ file, action: "created" | "updated" | "unchanged" }] }
```

| Name                    | Type            | Default | Description                                                                                 |
| ----------------------- | --------------- | ------- | ------------------------------------------------------------------------------------------- |
| `--mcp`                 | `boolean`       | `false` | Also register `lumiose mcp` for Claude Code (`.mcp.json`) and Codex (`.codex/config.toml`). |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                                                                               |
| `--format <format>`     | `human \| json` | `human` | Output format.                                                                              |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples.                                                    |

## lumiose ui add

Copies `@lumiose/ui`'s themed components into the app: each one's `.tsx` and `.css` file, the
items they need (every one needs the shared `tokens.css`), and an `@import` for each component's
CSS in `ui.css`, which the root layout imports once. By default it reads the items from the installed
`@lumiose/ui` (its `registry.json` and `themed/` folder), so it works offline and the copies match
that version. This default needs `@lumiose/ui` installed (exit 2 if missing). The first run writes
`components.json` (`aliases.ui`, in the format the shadcn CLI reads) and adds
`"imports": { "#/*": "./src/*" }` to `package.json`; it stops with exit 2 if `#/*` maps elsewhere.
It never prompts: a missing file is written, an identical one is left alone, and one that differs
is kept and reported. A kept file of a named component exits 1; a kept file of an item they need,
such as an edited `tokens.css`, is a note. After writing, it prints the import to add to the root
layout (`src/routes/layout.*`) unless it is already there; it never edits the layout. It also
notes a layout that still imports `@lumiose/ui/themes/default.css`. An unknown name exits 1 with
the closest names. See [Themed components](https://lumiose.dev/ui/themed-components/).

```sh
lumiose ui add <names...> [options]
lumiose ui add --all [options]
```

```sh
lumiose ui add button card
lumiose ui add button --registry https://lumiose.dev/r/
lumiose ui add --all --dry-run       # what would be written; nothing is
lumiose ui add button --overwrite    # take the package's copy of an edited file
lumiose ui add badge --dir src/ui    # another directory, remembered in components.json
lumiose ui add card --format json    # { dryRun, version, dir, files, setup, layout }
```

Pass a trusted Lumiose registry directory or its `registry.json` to `--registry`. The command
reads the index and fetches each requested item and its dependencies from that directory.
It reports the snapshot version and leaves npm dependencies alone. Install the matching
`@lumiose/ui` version in the app. A failed request or inconsistent snapshot exits 2 before
the command writes any files.

With `--format json`, `files` lists each file as `{ file, item, action, requested }`, where
`action` is `"created"`, `"overwritten"`, `"updated"` (ui.css), `"unchanged"` or `"kept"`, and
`requested` is false for an item that a named one needs. `setup` holds the actions on
`components.json` and `package.json`, and `layout` is
`{ file, imported, import, importsDefaultTheme? }`. Unknown names give
`unknown: [{ name, suggestions }]`.

| Name                    | Type            | Default             | Description                                                                                                             |
| ----------------------- | --------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `<names...>`            | `string[]`      | —                   | The components to add, such as `button` or `card`. Required, unless `--all`.                                            |
| `--all`                 | `boolean`       | `false`             | Every themed component.                                                                                                 |
| `--dir <dir>`           | `string`        | `src/components/ui` | Where the files go, below `src/`. Written to `components.json`; without it, `aliases.ui` there decides.                 |
| `--registry <url>`      | `string`        | installed package   | HTTP or HTTPS URL of a Lumiose registry directory or its index.                                                         |
| `--overwrite`           | `boolean`       | `false`             | Replace the named components' files that differ from the package's copy. Files of the items they need stay as they are. |
| `--dry-run`             | `boolean`       | `false`             | Print what would be written, write nothing.                                                                             |
| `--root <dir>`, `--cwd` | `string`        | `.`                 | Project root.                                                                                                           |
| `--format <format>`     | `human \| json` | `human`             | Output format.                                                                                                          |
| `-h, --help`            | `boolean`       | `false`             | Usage, options, exit codes and examples.                                                                                |

## lumiose ui list

Lists the themed components of the installed `@lumiose/ui`, each with its state in the app:
`installed` (every file matches the package's copy), `modified` (a file differs), `partial` (a file
is missing) or `missing`.

```sh
lumiose ui list [options]
```

```sh
lumiose ui list
lumiose ui list --format json   # { version, dir, items: [{ name, title, description, files, dependencies, status }] }
```

| Name                    | Type            | Default             | Description                                            |
| ----------------------- | --------------- | ------------------- | ------------------------------------------------------ |
| `--dir <dir>`           | `string`        | `src/components/ui` | The directory to look in (default: `components.json`). |
| `--root <dir>`, `--cwd` | `string`        | `.`                 | Project root.                                          |
| `--format <format>`     | `human \| json` | `human`             | Output format.                                         |
| `-h, --help`            | `boolean`       | `false`             | Usage, options, exit codes and examples.               |

## lumiose ui theme

Applies a link from the [theme editor](https://lumiose.dev/ui/theme-editor/) to an existing app.
The CLI reads the choices locally and uses the app's package manager to install missing
`@lumiose/ui` and Fontsource packages. That step may need the package registry.

```sh
lumiose ui theme <link> [options]
```

```sh
npx lumiose ui theme '<link>'
lumiose ui theme '<link>' --format json
```

The root layout (or the only root page) loads `src/ui-theme.css` after the structural CSS
and the copied or bundled UI styles. Copied components and tokens stay intact. Repeating
a link leaves an unchanged setup alone. Another link can replace an unedited generated file.
If the file has local edits, move it aside or merge the new theme manually.

If `package.json` has no UI dependency, the CLI requests `@lumiose/ui@^0.5.0`.
Otherwise it keeps the declared range and checks for theme support before adding
fonts. On a fresh checkout, a workspace reference or a range that allows older versions
can leave the version uncertain. Install the project's dependencies first so the CLI can
check the installed package.

With `--format json`, `files` lists each path and action, and `added` lists new dependencies.
The command exits 2 on failure. For an unsupported link, update the CLI or copy a fresh
link. Update `@lumiose/ui` if it lacks editor theme support. If the CLI can't identify
the entry point, use a single root layout in `src/routes/`.

| Name                    | Type            | Default | Description                               |
| ----------------------- | --------------- | ------- | ----------------------------------------- |
| `<link>`                | `string`        | —       | Full editor link, including the fragment. |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                             |
| `--format <format>`     | `human \| json` | `human` | Output format.                            |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples.  |

## lumiose mcp

Starts the MCP server on stdio for coding agents: the tools `docs_search`, `docs_get`, `check`,
`routes`, `components`, `compile`, `render`, `dev_logs` and `ui_components`, and the docs and the
route manifest as resources. With `@lumiose/ui` installed, call `ui_components()` for the index,
then `ui_components({ name: "Dialog" })` for one component. The server runs until the client
disconnects. See [MCP server](mcp.md).

```sh
lumiose mcp [options]
```

```sh
lumiose mcp
claude mcp add lumiose -- npx lumiose mcp   # register it with Claude Code
```

| Name                    | Type            | Default | Description                              |
| ----------------------- | --------------- | ------- | ---------------------------------------- |
| `--root <dir>`, `--cwd` | `string`        | `.`     | Project root.                            |
| `--format <format>`     | `human \| json` | `human` | Output format.                           |
| `-h, --help`            | `boolean`       | `false` | Usage, options, exit codes and examples. |
