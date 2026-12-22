---
name: verify
description: Check a Lumiose change by running it the way a user would, in an example app, the website, a scaffolded project or the CLI. Use after changing the compiler, runtime, app layer, Vite plugin, CLI, UI components, docs site or examples, before committing. Not needed for backlog notes or comments.
---

# Verify a change by running it

Tests show that the code does what its author expected. This shows what a user gets. For every
change: use the part that changed, try something that should fail, and show the evidence.

## Set up

From a fresh clone, or when `packages/compiler/*.node` is missing:

```sh
pnpm install --frozen-lockfile
pnpm build:compiler
pnpm --filter @lumiose-examples/vite-counter exec playwright install chromium   # add --with-deps on Linux
```

Run `pnpm build:compiler` again after any change in `crates/`, and restart running servers: they
keep the binary they loaded. The build can also rewrite `packages/compiler/index.js`. Leave that file
out of your commit unless the change is about the binding: `git restore packages/compiler/index.js`.

## Pick where the change shows

| Changed                               | Run it in                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------- |
| Compiler, signals, DOM, islands       | `pnpm demo islands-e2e`; `pnpm demo vite-counter` for client-only code    |
| Server rendering, actions, sessions   | `pnpm demo ssr-bookshelf`: seeds its own data and prints the demo sign-in |
| Router, SPA mode, prerendering        | `pnpm demo spa-router-e2e`, `pnpm demo ssg-spa-e2e`                       |
| CSS, scoping, Tailwind                | `pnpm demo ssr-styles-e2e`                                                |
| `@lumiose/ui`                         | `pnpm demo ui-e2e`                                                        |
| Website, docs pages, site-kit         | `pnpm demo web`                                                           |
| `@lumiose/stsx`                       | `pnpm demo stsx-react`, `stsx-react-router` or `stsx-solid`               |
| Adapters                              | `pnpm demo ssr-deploy --prod`                                             |
| CLI, diagnostics                      | `pnpm exec lumiose <command>` inside `examples/ssr-bookshelf`             |
| Packaging, templates, published files | `pnpm pack:check --smoke`: packs the packages and builds an app with them |

`pnpm demo <name> --port <port>` starts the dev server, prints its URL and runs until stopped, so run
it in the background and stop it with `kill <pid>` (a background process ignores `kill -INT`). Add `--prod` for the production build. Check both when the change touches
rendering, hydration, CSS or bundling, because they take different paths.

## Use it

1. Do what a user would with the changed part, in a real browser if it renders anything. `curl` is
   enough for headers, status codes and server-rendered HTML.
2. For a page that hydrates, read the browser console: no errors, and no `LUM4006`.
3. Try something that should fail: invalid input, a missing param, JavaScript off, a signed-out
   request, or code that should raise the diagnostic. Check that it fails the way the docs say.
4. For a visual change, take screenshots in light and dark, and at 390 px wide.

To try a compiler or diagnostics change on new code, edit an example, look at the result, then undo
your edit.

## Run the matching suite

Run the Playwright suite of the example you used, once:

```sh
pnpm --filter @lumiose-examples/<name> test:e2e
```

`apps/web` is `pnpm --filter @lumiose/web test:e2e`. It and `ui-e2e` take 10 minutes or more, so
pass a file or `-g <title>` for a small change. A suite with its own server needs its ports free, so
stop your demo first.

## Finish

Stop the servers you started and undo trial edits. `git status` should list only the change. Then
report what you ran, what you saw (output or screenshot), what failed as it should, and what you
could not check.
