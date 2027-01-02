# Maintenance log

One entry per weekly maintenance run, newest first. Read [Pins](#pins) before updating a dependency, and [Areas reviewed](#areas-reviewed) before choosing what to review.

## Pins

| Dependency                                                 | Stays at         | Reason                                                                                                                                                                                                                               | Look again when                                    |
| ---------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Playwright                                                 | 1.63.0 on main   | 1.66.1 passes in Chromium and Firefox. WebKit 27.2 clones all options into `<selectedcontent>` (10 failures) and misses `:focus-visible` on date inputs. Menu scrolling also failed intermittently (TASK-601).                       | a Playwright release has a newer WebKit            |
| pnpm                                                       | 11               | 12 was declined in TASK-599. Its breaking changes look harmless here (one lockfile rewrite, unknown workspace settings fail)                                                                                                         | it is decided                                      |
| OpenTelemetry (`api`, `sdk-node`, `resources`, exporter)   | 1.9, 0.223, 2.12 | held in TASK-599. `sdk-trace-base` and `sdk-trace-web` are deprecated upstream, so the Sentry and OpenTelemetry guides need a pass for 3.x                                                                                           | the guides are updated                             |
| posthog-node                                               | 5                | 6 is a major that the guide's type-checked example has to follow; not tried                                                                                                                                                          | the guide is updated                               |
| Prisma                                                     | 7                | npm's `latest` for the `prisma` CLI is 8.0.1 since 2026-12-22, but `@prisma/client` and `@prisma/adapter-libsql` are still 7.10.1 there                                                                                              | the client and the adapter have an 8.x on `latest` |
| @babel/core (SSR benchmark)                                | 7                | `babel-preset-solid` requires 7                                                                                                                                                                                                      | the preset supports 8                              |
| solid-js in SolidStart and `@lumiose/stsx`                 | 1.9              | SolidStart 2.2 and `vite-plugin-solid` 2 require 1.x                                                                                                                                                                                 | they support 2.0                                   |
| typescript in the Astro, Nuxt and SvelteKit benchmark apps | 6.0.3            | their checkers need the JavaScript API. In SvelteKit, `@typescript/native` stays at 7.0.2 because `svelte-check --tsgo` with TypeScript 7.1.2 requires `@sveltejs/ts-content-mapper` and a `contentMappers` entry in `tsconfig.json` | the checkers support 7                             |
| @types/node, Node.js in CI                                 | 24               | the lowest supported Node (`engines`)                                                                                                                                                                                                | `engines` changes                                  |
| @types/vscode                                              | 1.100            | must match the extension's `engines.vscode`                                                                                                                                                                                          | `engines.vscode` changes                           |
| cssparser, getrandom (Cargo)                               | 0.37, 0.3        | must match the versions Lightning CSS uses                                                                                                                                                                                           | Lightning CSS updates                              |
| tar, for `@mapbox/node-pre-gyp` only                       | override to 8    | node-pre-gyp asks for tar 7, whose advisories are fixed only in 8                                                                                                                                                                    | node-pre-gyp depends on tar 8: remove the override |
| css-select, css-what, for `svgo` only                      | override to 7, 8 | svgo 4.1.0 asks for css-select 6 / css-what 7, whose `domutils` and `css-what` advisories are fixed only in 4.1 / 8.1 (#11)                                                                                                          | svgo updates to css-select 7 / css-what 8          |

## Areas reviewed

| Area                                                                                                                                   | Last reviewed           |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `packages/lumiose/src/app/server`: handler, body limits, cookies, CSRF, CSP, static files, Node bridge                                 | 2026-12-22              |
| `packages/lumiose/src/server`: escaping, attributes, serialization, strict styles                                                      | 2026-12-22              |
| `packages/lumiose/src/app/routes`, `app/headers.ts`, `app/i18n`                                                                        | 2026-12-22              |
| `packages/adapter-*`, `packages/vite/src/app/production/prerender.ts`                                                                  | 2026-12-22              |
| `crates/lumiose_compiler`: parsing limits only                                                                                         | 2026-12-22              |
| `packages/lumiose/src/core`: stores, `reconcile()`, `snapshot()`, `resource()`, `optimistic()`; `dom/list.ts`, `spread.ts`, `state.ts` | 2026-12-22 (second run) |
| the rest of `packages/lumiose/src/core` and `dom` (reactive core, async runs, hydration)                                               | 2026-12-28              |
| `packages/lumiose/src/app/router`, `app/cache`, `app/actions` in the browser                                                           | 2026-12-22 (second run) |
| `packages/vite/src` beyond the dev server's file access and prerendering                                                               | 2027-01-02              |
| `crates/lumiose_css`, `lumiose_svg`, `lumiose_content`                                                                                 | 2026-12-31              |
| `crates/lumiose_compiler` codegen                                                                                                      | not yet                 |
| `packages/cli/src/mcp`, `packages/create/src/scaffold.ts`, `packages/query`                                                            | 2026-12-22 (second run) |
| `packages/cli` otherwise, `language-server`, `eslint-plugin`, `prettier-plugin`, `vscode`                                              | not yet                 |
| `packages/ui`: every component against Base UI 1.10                                                                                    | 2026-12-26              |
| `packages/stsx`                                                                                                                        | not yet                 |

## 2027-01-02

**Pull requests**

- #31 benchmarks: `astro` 7.5.8, `svelte` 5.64.0, `@sveltejs/kit` 3.7.1, `@sveltejs/adapter-node` 6.0.9, `nitro` 3.0.26123000, and `vue` 3.5.49. Left `@solidjs/start@2.2.7` on pnpm's `minimumReleaseAge` cooldown. Published benchmark results still need a quiet rerun on the reference machine.
- #32 dependencies: `pnpm` 11.29.2, GitHub Actions `taiki-e/install-action` v2.91.16 (across four workflows), `ajv` 8.21.0, `@inlang/paraglide-js` 3.5.2, `ovsx` ^1.5.1, `tm-grammars` ^1.34.8, and `posthog-js` 1.469.0.
- #33 a11y-parity: resolves all eight technical items from #7 with unit and Playwright regression tests and regenerated UI docs (Menu exit `inert` and Shadow DOM `composedPath()`/`activeIn()`, Radio Group checked-disabled transient `tabindex="0"` for WebKit plus Shift+Tab redirect for Base UI #6193, Tabs untransformed layout indicator metrics, Placement `ResizeObserver` repositioning for Base UI #6046 and `placement.css` comment fix, Drawer open-only non-passive `touchmove`, and Scroll Area `@property` `inherits: false` with cached custom properties and deferred hidden measurements for Base UI #6390 / #6485).
- #34 security: hardens `@lumiose/vite` dev file access normalization and `ERR_DENIED_ID` handling, `new URL(..., import.meta.url)` server-only resolution, linked-package `server.fs.deny` rules (realpaths and `node_modules` symlinks), and prerendered redirect URL validation/escaping.
- #35 fixes: eight bug fixes from reviewing `packages/vite/src` (virtual CSS `/@id/` links, non-stylesheet HMR invalidation for watched SSR modules, per-caller island manifest cleanup on recompile and delete, linked CSS HMR path decoding and `content.moduleFilter`, `400 Bad Request` on malformed static-preview URLs, skipping CSS combining when later stylesheets contain `@import`, settling/aborting precompression workers on build failure, and omitting empty `loader` chunks in island-free hydrating SPAs).
- the pull request with this file.

**Issues.** Commented on #7 linking #33 for the eight technical items; only the Combobox pointer-open highlight decision remains open on #7. #9 remains blocked upstream (TypeScript stable is still 7.1.2).

**CI.** `main` was green across CI, UI browsers, Pages, Binaries, and nightly Fuzz runs. Note: the `Release` workflow on `v0.10.0` and `v0.11.0` failed in `vscode-open-vsx` pending Open VSX publisher agreement sign-off; `@lumiose/ui@0.5.0` released cleanly.

**Pins.** Reconciled every row in [Pins](#pins) against the repository manifests and upstream registries; all existing pins still apply. Rust stable remains 1.101.0 and `@base-ui/react` remains 1.10.0.

**CVE review.** Zero new advisories published between 2026-12-31 and 2027-01-02 across the covered npm packages, Node.js core, Deno, and Bun.

**Skipped, or next**

- Packages waiting on pnpm's `minimumReleaseAge` cooldown: `@solidjs/start@2.2.7`.
- Open decisions/blockers: #7 Combobox pointer-open first-option highlight; #9 waiting on TypeScript 7.2; Open VSX publisher agreement for `vscode-open-vsx` releases.
- Code review next: `crates/lumiose_compiler` codegen, `packages/stsx`, or `packages/cli` / editor packages.

## 2026-12-31

**Pull requests**

- #25 benchmarks: `@solidjs/start` 2.2.6, `astro` 7.5.5, `@astrojs/node` 11.2.3, `svelte` 5.63.1, `isbot` 5.2.11, and `@types/node` 24.19.5 in `benchmarks/evals` (not executed). Left `svelte@5.64.0` because it has not cleared pnpm's `minimumReleaseAge` cooldown. Published benchmark results still need a quiet rerun on the reference machine.
- #26 dependencies: Cargo `wasm-bindgen` 0.2.132 (plus CI workflows and `.github/CONTRIBUTING.md`); GitHub Actions `taiki-e/install-action` v2.91.14; npm `oxfmt` 0.85.0, `oxlint` 1.100.0, `@tanstack/query-core` 5.109.0, `@sentry/{browser,node,vite-plugin}` 11.30.0, `marked` 18.4.5, `tm-grammars` 1.34.7, `posthog-js` 1.467.18, and `isbot` 5.2.11. Left `posthog-js@1.468.x` and `tm-grammars@1.34.8` on cooldown.
- #27 a11y-parity: ten fixes from #7 with unit regression tests and updated `combobox` / `toast` docs (Combobox `#6376` re-rendered highlight, `#5997` Space selection and chip key forwarding preserving nested Remove buttons, Autocomplete controlled `value`, Popover `#6016` clicked-trigger focus return and opener cleanup, Dialog `#5971` skip hidden openers on close, Drawer `#6450` nested swipe and `#6559` RTL scroll edges, Toast `#5972` / `#6352`, Tabs `#6526` scroll selected tab into view on load).
- #28 fixes: eight bugs from the code review of `crates/lumiose_css`, `lumiose_svg`, and `lumiose_content` (selector comments in `Parser::block`, lossless `f64` integer comparison in `fold.rs`, `;` inside parentheses in `prepass.rs`, longest-first restore in `shield.rs`, leading whitespace inside `url( "#id" )` in `lumiose_svg`, UTF-8 char-boundary diagnostic spans, SVG/MathML `<style>` escape handling, percent-decoded delimiter validation in `assets.rs`), each with a regression test.
- #29 security (draft): build-time hardening in `lumiose_css` (`LUM3021` value validation, quoted `url()` parenthesis counting, bounded `strip_nested`) and `lumiose_content` (open-element stack for `LUM1009`, Markdown attribute-quoted comment handling and `<template>` `<script>` stripping). Left as draft because five HTML5 tokenizer/tree-builder pre-scan edge cases in `lumiose_content` remain open.
- the pull request with this file.

**CI.** `main` was green across CI, UI browsers, Pages, Binaries, and nightly Fuzz runs. Three recent 2026-12-30 failures (`apps/web` NumberField 24px target and `ui-e2e` marquee/Firefox/WebKit) were already fixed on `main`.

**Pins.** Reconciled every row in [Pins](#pins) against the repository manifests and upstream registries; all existing pins still apply.

**CVE review.** 10 new advisories published since 2026-12-28 (`ws` 4, `vite-plus` 5, `bun` 1); none affect Lumiose. `examples/ssr-realtime` already pins `ws@8.23.4`, which fixes all four `ws` advisories. Node.js core and Deno had no new advisories.

**Skipped, or next**

- Packages waiting on pnpm's `minimumReleaseAge` cooldown: `posthog-js@1.468.x`, `tm-grammars@1.34.8`, `svelte@5.64.0`.
- From #7, next: Drawer passive `touchmove`, Menu exit `inert` and shadow-root click, Scroll Area `#6390` / `#6485`, Tabs scaled dialog indicator, Placement `#6046`, Radio Group `#6193`, Combobox pointer open.
- Lower-priority Rust code-review follow-ups not included in #28: CSS Nesting selectors inside `<style>` in `crates/lumiose_svg/src/prefix.rs`, fragment misclassification in `crates/lumiose_content/src/lib.rs` (`is_document`), and MathML `<style>` scanning in `crates/lumiose_compiler/src/scanner/jsx.rs`.
- Code review next: `packages/vite/src`, `crates/lumiose_compiler` codegen, or `packages/stsx`.

## 2026-12-28

**Pull requests**

- #17 dependencies: Cargo `oxc_*` 0.165.1 and `comrak` 1.5.0; GitHub Actions `taiki-e/install-action` v2.91.11; npm `@types/node` 24.19.5, `posthog-node` 5.74.0, `solid-js` 1.9.21, `i18next` 27.2.17, and `isbot` 5.2.10. Left `oxfmt@0.85.0`, `oxlint@1.100.0`, `@tanstack/query-core@5.109.0`, and `tm-grammars@1.34.5` at their current versions because they have not cleared pnpm's `minimumReleaseAge` cooldown.
- #18 fixes: eleven bugs from the code review of `packages/lumiose/src/core` and `packages/lumiose/src/dom` (throwing `computed()`, re-entrant `cleanupError`, self-disposing effect cleanups, `<ErrorBoundary>` forwarding hydration `MISMATCH`, async mismatch disposal, streamed `<Suspense>` island wakeup and detached marker guards, null-prototype maps in `setClass` and hydration slots, restoring `event.currentTarget` after delegated dispatch, `<Title>`/`<Meta>` throw cleanup, and frozen `mergeProps` sources), each with a regression test.
- #19 a11y-parity: ten fixes from the Base UI 1.10 parity list in #7 (Field `aria-describedby` merging, `aria-invalid` preservation, and `RadioGroup` `validate`; Number Field `parseNumber`, scientific-notation `step`, and no-JS refill; Combobox `Enter` without highlight and `readonly`; Select late-arriving controlled options; scoping `button.script.ts` via `data-lu-disabled`; Tabs `Panel` before `List` custom `id`).
- the pull request with this file.

**CI.** `main` was green across CI, UI browsers, Pages, Binaries, and nightly Fuzz runs.

**CVE review.** Zero new advisories published between 2026-12-26 and 2026-12-28 across the covered npm packages, Node.js core, Deno, and Bun.

**Skipped, or next**

- Benchmark dependency updates (`vue-tsc` 3.4.5, `isbot` 5.2.10, `solid-js` 1.9.21, `@types/node` 24.19.5) were verified locally (all benchmark apps built and typechecked) but were not pushed in this run; `@solidjs/start@2.2.6` was still inside pnpm's `minimumReleaseAge` cooldown.
- Packages waiting on pnpm's `minimumReleaseAge` cooldown: `oxfmt@0.85.0`, `oxlint@1.100.0`, `@tanstack/query-core@5.109.0`, `tm-grammars@1.34.5`, `@solidjs/start@2.2.6`.
- From #7, next: Popover/Dialog focus return and shared tab-stop list, Drawer nested swipe and RTL scroll edges, Scroll Area thumb padding and layout thrash, Combobox re-rendered option highlight and Space/chip keys. Note PasswordField was implemented in `2e04ae15` (TASK-633).
- Code review next: `crates/lumiose_css`, `lumiose_svg`, `lumiose_content`, and codegen, or `packages/vite/src`.

## 2026-12-26

Started by hand on a Saturday, so the Monday work ran. It included a component-by-component comparison of `@lumiose/ui` with Base UI 1.10.

**Pull requests**

- #12 dependencies: npm minor and patch updates, napi 3.18, wasm-bindgen 0.2.131, Rust 1.101.0. It also fixes the client build with Vite 8.4.6, whose Rolldown 1.6 imports `__vitePreloadThunk` from the preload helper that Lumiose replaces. oxfmt 0.84 formats Svelte files, which `.oxfmtrc.json` now ignores, as it does Astro files.
- #13 a11y-parity: ten fixes from the Base UI comparison, each with a test.
- #14 benchmarks: Astro 7.5.3, SvelteKit 3.7, Nitro 3.0 stable for SolidStart. Vite 8.4.6 in the benchmark apps once #12 was merged.
- #15 fixes: the release script updates the compiler loader's version again. It first also carried the Vite 8.4.6 fix, which reached `main` with #12.
- the pull request with this file

**Issues:** #7 now lists, by component, every finding of the Base UI comparison that #13 did not fix, and the decisions they need.

**CI.** `main` was green. The red runs of 2026-12-22 were already fixed: `audit` by #11, an axe failure by ad5d183, and a Windows test by 5755c36. The nightly fuzz runs passed.

**CVE review.** 2 advisories since 2026-12-22, neither affecting Lumiose:

- hono, `Host` in the Lambda adapters' URL: `toWebRequest` reduces the origin to scheme, host and port.
- sanitize-html, an SMIL `attributeName` with an extra colon: Lumiose's SVG sanitizer refuses `javascript:` values whatever the attribute, and Chromium ignores such a name.

Node.js, Deno and Bun had none.

**Found**

- The 0.9.0 release left `packages/compiler/index.js` expecting 0.8.1 binaries. The release script's pattern no longer matched the loader that the napi CLI now generates, which wraps the version in `__napiStripBuildMetadata()`. Fixed in #15.
- `pnpm fmt` reformats the table that the release wrote into `CHANGELOG.md`.

**Skipped, or next**

- GitHub Actions versions were not checked. This session's GitHub access covers this repository only.
- From the Base UI list in #7, next: the Number Field parser, Field's `aria-describedby`, the Combobox highlight on a pointer open, and Select's controlled value.
- Code review: `packages/lumiose/src/dom` and `core`, then `crates/lumiose_css`.

## 2026-12-22, second run

Started three hours after the first, with all of its pull requests still open, so it took the first run's open items and unreviewed code.

**Pull requests** (updated, none opened)

- #3 security: two more hardening commits, for plain data in stores, restored state and the async cache
- #5 fixes: `submit()` with a form field named `method`, and links to a fragment that is not a valid escape in browsers without the Navigation API
- #10 records: this file and the ledger

**CVE review.** Node.js core (94), Deno (14) and Bun (1) advisories since 2025-12-22. None affects Lumiose's own code. Node.js 26 before 26.15.1 has a critical flaw in `JSON.parse()` (CVE-2026-143945) that any app on it inherits.

**Looked into, no change**

- `modulepreload` of islands imported by package name: the hint names `/@id/<package>`, and the browser imports the same module as `/@fs/…`. It answers 200 when `server.fs.allow` covers the package, and the 404 of the first run was not reproduced. In dev it is a wasted request, with no wrong behaviour.

**Skipped, or next**

- Dependencies and benchmarks: not checked again, three hours after the first run.
- The rest of `packages/lumiose/src/dom` and `core` next, then `crates/lumiose_css`.

## 2026-12-22

First run.

**Pull requests**

- #2 dependencies, Rust toolchain and GitHub Actions. Also fixes the `audit` job, and dev pages of linked packages with Vite 8.4
- #3 security: hardening from the advisory review
- #4 (draft) OXC 0.164, which needs a codegen migration and fixes a compiler hang. Merge after #2
- #5 fix: the language server starts TypeScript 7.1
- #6 benchmarks: current framework versions, Solid 2 stable. Merge after #2
- the pull request with this file

**Issues:** #7 Base UI 1.10 parity, #8 paths in middleware, #9 TypeScript 7.1 completions.

**CI.** `main` was red only in `audit`, because of new advisories in `cross-spawn`, `tar` and `minimatch`. The nightly fuzz workflow failed on 2026-11-29 and 2026-12-04, both in `compile_client`, both the hang that #4 fixes. Later runs passed because fuzzing is random. The CI failures of October and November were already fixed.

**CVE review.** 506 advisories, 11 of them affecting Lumiose, through 9 causes, all fixed in #3. See [cve-review.md](cve-review.md).

**Skipped, or next**

- Advisories of Node.js core, Deno and Bun: not in the database used. Done in the second run.
- Published benchmark numbers need a re-run on the reference machine after #6.
- After #4: check whether `depth::MAX_SPECULATION` is still needed (TASK-600), and run the fuzz targets on the new parser.
- TASK-601: note the WebKit finding above on the task. Whether released Safari 27.2 has the bug, and whether to report it, is open.
- `modulepreload` links of islands imported by package name (`/@id/<package>`) answered 404 in a dev server test with a linked package. The island still loads through its manifest. See the second run.
- `adapter-node` "skips unreadable entries" fails when tests run as root, as in the maintenance VM. It passes in CI.
- `@lumiose/vite`'s peer range `vite: ^8.3.0` still allows 8.3.0 to 8.3.6, which have a critical dev server advisory (GHSA-p4f5-76q4-ffq7). Raising it to `^8.3.7` needs a decision.
