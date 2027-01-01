---
id: TASK-663
title: 'Copy-in themed components: propose and build the command'
status: Done
assignee: []
created_date: '2026-12-30T23:36:19Z'
updated_date: '2027-01-01T12:57:20Z'
field_updated_at:
  status: '2027-01-01T12:57:20.903Z'
  content: '2027-01-01T12:57:20.903Z'
labels:
  - ui
  - dx
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
  - doc-17
decisions:
  - decision-93
  - decision-62
  - decision-106
priority: high
type: feature
ordinal: 655000
workflow_history:
  - at: '2026-12-30T23:36:21Z'
    status: To Do
  - at: '2026-12-31T00:46:52Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:43:10Z'
    checked: {ac: [1]}
  - at: '2026-12-31T13:26:40Z'
    checked: {ac: [4]}
  - at: '2026-12-31T20:04:13Z'
    checked: {ac: [2, 3]}
  - at: '2026-12-31T21:02:10Z'
    checked: {ac: [5]}
  - at: '2027-01-01T12:57:20Z'
    from: In Progress
    status: Done
    checked: {ac: [6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: primitives stay headless, and the opt-in default theme ships as themed wrappers that a CLI command copies into the app, shadcn-style, so each class lands on the right part and `variant` is typed. Today one settings form needed 14 hand-applied classes, on parts that vary per component, and a missing one fails silently (doc-13 F6). TASK-545 (per-component theme stylesheets) is settled by this design.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A proposal for the command's name, the file layout, what it copies (wrappers, CSS) and how copied code takes theme fixes is approved on this task
- [x] #2 Themed wrappers exist for every component the default theme styles
- [x] #3 Themed components take a typed `variant`, and authors never write `data-variant`
- [x] #4 TASK-545 is answered by the approved design
- [x] #5 The UI docs, the examples and `create-lumiose --ui` use the themed components
- [x] #6 `npx shadcn add https://lumiose.dev/r/<component>.json` installs a themed component into a Lumiose app, from a registry that apps/web serves on lumiose.dev
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Study the theme CSS, the CLI, config, apps/web routes and the shadcn registry schema; spike shadcn add against a local item in .local/; write the proposal as one backlog doc; summarise it in the notes.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-31: Proposal written as doc-17 (backlog/docs/proposals). Nothing is built; it waits for the user's approval (AC 1). Summary:
- A themed component is a .tsx + .css pair in packages/ui/themed/ (flat, the same as the app's src/components/ui/). It keeps the headless namespace and replaces only the parts that take a theme class or a variant (`export const Tabs = { ...Base, Root }`), with class={["lu-tabs", className]}. It imports ./tokens.css and its own CSS. Typed `variant`/`size`/`shape`/`orientation` render the existing data-* attributes. Button-like parts (Dialog.Trigger/Close, …) render as themed buttons.
- themes/default.css is generated from themed/*.css, committed and checked (theme:check). The shared item rules are split per component (Q6).
- One registry-item format (shadcn schema): the package ships registry/*.json for `lumiose ui add` (offline, version-matched); apps/web serves the same items at /r/<name>.json and /r/registry.json as prerendered endpoints.
- `lumiose ui add` writes components.json (aliases `#/components/ui`) and package.json "imports": { "#/*": "./src/*" } the first time, never prompts, keeps files that differ (exit 1 for requested items), and has --all, --dir, --overwrite and --dry-run. `lumiose ui diff` comes later.
- Spike (.local, shadcn 4.24.1, published @lumiose/ui 0.3.0 and lumiose 0.9.1): `shadcn init` needs Tailwind, so it cannot be used. With a hand-written components.json and either tsconfig paths or package.json `#/` imports, `shadcn add <url>` installed the wrapper, its CSS and tokens.css. The app passed `lumiose check` and built, with per-page theme CSS. shadcn removes the comment before the first import. Namespaced `@lumiose/<name>` and URL registryDependencies worked.
- Open questions Q1 to Q11 are in doc-17 section 9.

AC #1: the proposal (doc-17) is approved with the changes in Q3: one app-level ui.css instead of per-wrapper CSS imports, a shared items.css, and registry snapshots per release. doc-17 still shows the per-wrapper imports; the implementation updates it.

2026-12-31, phase 1 (doc-17 section 8 step 1, as decision-106 adjusts it), on branch wt/m19-w4-copy-in-themed-components-phase-1:
- packages/ui/themed/: tokens.css (the :root palette, the page colours, --lu-icon-*, --lu-item-*), button.tsx/.css, badge.tsx/.css, card.tsx/.css. The wrappers import no CSS. Button and Badge take a typed `variant` (no "default"; omitted renders no data-variant) and export ButtonVariant/BadgeVariant and their props; the theme class comes first, then the author's. Card is Card.Root/Header/Title (h3)/Description/Content/Footer; Header and Footer render role="none" (TASK-684), so neither is a landmark; an author's role overrides it.
- default.css is generated: scripts/theme.ts (theme:gen, theme:check) builds it from src/themes/default.rest.css (the rules not yet split, a `/* @themed <name> */` marker per file, plus `/* @themed badge forced-colors */` so badge's forced-colours rules keep their cascade position). The only text changes: a "Generated by" comment and the forced-colours block split in two at badge's rules. src/themes/theme.test.ts checks it is current (runs in pnpm test, like docs:check) and that the hash of its rule list (selectors, declarations, at-rule nesting, in order) equals the pre-split file's (9668ef47): equal, 918 rules. Swatch parsing (first :root block) is tested. build.ts leaves default.rest.css out of dist.
- packages/ui/registry.json: the item manifest in shadcn's registry.json format (name, type registry:ui, title, description, files[].path, registryDependencies as https://lumiose.dev/r/<name>.json URLs). Shipped with themed/ through `files`. Phase 2: a generator reads the same file plus themed/ and writes full items (files[].content, dependencies pinned to the release, meta) for the release snapshot apps/web serves; the CLI's parseRegistry already accepts inline contents, so --registry <url> can read /r/registry.json and /r/<name>.json through the same loader, and the manifest stays the source.
- packages/cli/src/ui: `lumiose ui add <names...> | --all [--dir] [--overwrite] [--dry-run]` and `lumiose ui list`, --format json. First run writes components.json (doc-17 section 5's fields, aliases.ui from --dir) and adds "imports": { "#/*": "./src/*" } (exit 2 if #/* maps elsewhere). Keeps ui.css (@import tokens.css, then each item's CSS in registry order; the app's lines stay). Never prompts; identical files untouched; a differing file is kept (exit 1 when it belongs to a named item, a note for a dependency); --overwrite replaces only named items' files. Unknown names exit 1 with suggest.ts suggestions, writing nothing. Prints the layout line unless src/routes/layout.* already imports ui.css; notes a layout that still imports themes/default.css; never edits the layout.
- Docs: packages/ui/docs/themed-components.md (linked from README and installation.md; themes/default.css still documented), CLI reference sections for ui add/list and the new options. Examples on the guide are plain tsx (not `check`): phase 3 teaches examples.test.ts and ui-demos.ts to resolve #/components/ui/. llms files regenerated; apps/web nav test lists the guide.
- Tests: packages/ui 162 files / 1253 tests pass (themed.test.tsx, themed.types.test.tsx with @ts-expect-error for variant="danger"/"default", themes/theme.test.ts incl. registry.json checks); packages/cli ui.test.ts 12 tests pass (first/second run, modified file, --overwrite, --dry-run, --all, unknown names, JSON, --dir, #/* conflict, missing package, misuse, list, ui.css insertion); ui and cli typecheck, lint (no new warnings), oxfmt, docs:check for lumiose and @lumiose/ui, apps/web content tests, ui-e2e theme-lows and theme-page specs (6 passed, dev and build).
- Real app: create-lumiose -t static --ui in .local, packed tarballs of lumiose, @lumiose/{vite,cli,adapter-node,ui,compiler} (the ui tarball has themed/ and registry.json, no default.rest.css). `lumiose ui add button badge card` set up the project; layout switched from themes/default.css to #/components/ui/ui.css; a page using them passed `lumiose check` (variant="danger" failed it with TS2322), `lumiose build` exited 0 (6 prerendered), the built HTML has the classes and data-variant on the right elements, and the bundled ui CSS has no rules of unadded components. Screenshots: backlog/assets/task-663-phase1-light.png, -dark.png, -mobile.png; no console errors.
- Not verified: shadcn CLI against these files (phase 2); Windows paths in the CLI tests beyond the code's slash handling. Pre-existing, not from this branch: packages/cli docs examples test fails on dialog.md example 2 (event.currentTarget typing).
- Integration note: main has since changed default.css (TASK-665: data-state="selected" → data-selected, and others). When merging, port main's default.css edits into themed/*.css or default.rest.css, run theme:gen, compare `node packages/ui/scripts/theme.ts --rules-hash` of main's default.css with the generated one, then update RULES in theme.test.ts to that hash.
- AC 4: TASK-545 (per-component theme CSS) is answered by decision-106's design, which phase 1 implements: the app ships the CSS of the components it added, through ui.css.

Phase 1 on main: packages/ui/themed/ (tokens.css, button, badge, card; wrappers import no CSS; typed variant renders data-variant), src/themes/default.css generated by scripts/theme.ts from themed/*.css plus src/themes/default.rest.css (theme:gen/theme:check; theme.test.ts pins the rules hash, equal to main's pre-split file incl. TASK-665's selector renames, carried into default.rest.css during integration), packages/ui/registry.json (shadcn registry format) shipped with themed/, `lumiose ui add` and `lumiose ui list` (offline, components.json, #/* import, ui.css, never prompts, --overwrite/--dry-run/--all/--dir/JSON), the Themed components guide and CLI reference; doc-17 follows decision-106. Checked after rebase: 1,274 UI tests, 150 CLI tests, type checks of the package, site and fixture, docs and theme checks, pnpm pack:check (the @lumiose/ui tarball ships themed/ and registry.json); before rebase: a scaffolded app with `lumiose ui add button badge card` passes lumiose check and build (screenshots backlog/assets/task-663-phase1-*.png). Next: phase 2 (registry on lumiose.dev, shadcn CLI), phase 3 (every component, TASK-663.1 patterns, docs/demos/create-lumiose), phase 4 (ui diff, skill, MCP).

2026-12-31, phase 2 (decision-106, AC 6):
- packages/ui/scripts/registry.ts generates shadcn registry:ui items and the content-free index from registry.json and themed/. One snapshot in apps/web/src/registry/snapshot.json lets release:ui replace all items together, dropping any retired URLs. The release plan uses the new exact @lumiose/ui version. apps/web prerenders /r/registry.json and /r/<name>.json from that file alone. Static hosting controls caching. The committed index starts empty because 0.3.0 shipped before the registry. Run node packages/ui/scripts/registry.ts to print a local workspace preview. AC 6 is verified locally and remains unchecked until the first UI release with these items and the deployment to lumiose.dev.
- lumiose ui add --registry <url> accepts a registry directory or index. It checks the index and selected items before writing, resolves dependencies within that registry and keeps the installed package as the offline default. Updated the CLI reference and Themed components guide.
- shadcn 4.24.1 supports @ui/ targets and css keys such as @import "./button.css". lumiose ui add tokens sets up components.json with tailwind.css pointing at ui.css (also migrates the old blank path). The layout imports it once after the structural CSS. shadcn merges imports without Tailwind. It strips leading CSS comments and can ask to overwrite tokens.css. Choosing No preserved local edits in a custom directory and the app passed check and build.
- Opt-in node scripts/check-shadcn.ts packs the workspace and runs npx with shadcn pinned to 4.24.1 against a local registry and npm tarball. It installed tokens.css and Button, merged ui.css, passed lumiose check, built six static pages, and verified the themed HTML and linked CSS. Kept the npm install and CLI download out of the default test suite.
- Checked the two vendored shadcn schemas offline. Passed 1287 UI, 154 CLI (four server tests needed local socket access), 63 web, 54 script and one STSX docs tests, type checks for UI, CLI and web, theme:check, all three docs:check, formatting, lint, docs layout in Playwright and pack:check (16 packages). lumiose build with prebuilt compiler assets prerendered 339 files with the workspace preview, 335 with the empty index. Preview returned application/json and 404 for an unknown item. No release, live host or Windows verification.

Phase 2 on main: packages/ui/scripts/registry.ts generates the registry index and full items (registry:ui, inline contents, targets under the ui alias, exact @lumiose/ui version, dependency URLs, variant metadata), validated offline against vendored shadcn registry and registry-item schemas. `pnpm release:ui` writes the snapshot apps/web/src/registry/snapshot.json, and the site prerenders /r/registry.json and /r/<name>.json; the committed index starts empty because published 0.3.0 predates the themed components, so the next UI release fills it (a workspace preview: `node packages/ui/scripts/registry.ts`). `lumiose ui add --registry <url>` reads registry directories or index URLs. For the shadcn path, setup points components.json's tailwind.css at ui.css so the shadcn CLI merges each component's @import there without Tailwind (`npx lumiose ui add tokens` then `npx shadcn add https://lumiose.dev/r/button.json`). `node scripts/check-shadcn.ts` (opt-in, pinned shadcn 4.24.1) installs Button into a packed app and checks lumiose check, build, themed HTML and CSS: passed. AC #6 verified locally; it stays unchecked until the first UI release with the items is deployed. Checked after rebase: 1,293 UI, 217 CLI and site, 54 script tests, typechecks, theme and docs checks; before rebase pack:check (16 packages) and site builds.

Phase 3 (decision-106, AC 2 and 3):
- Added the remaining 52 primitive wrappers and their CSS. The 55 component entries include Button, Badge and Card. Shared tokens and items bring the registry to 57 entries. The separate pattern work in TASK-663.1 adds another five entries. The guide lists the styled parts and typed props. Button-like parts take ButtonVariant, while a Menu in a Menubar keeps the bar's trigger styling.
- Component files own their forced-colours and composition rules. The generator inserts each section in cascade order. All 948 rules retain their order and content, with RULES unchanged at e7733e210ff2873914976925d620036f4ac88d5de1dd64468651d746e8e0ccf8.
- create-lumiose --ui prepares components.json and #/*, copies Button, Card and tokens, imports ui.css after the structural CSS, and uses both components on the home page. Packed static and SSR apps passed lumiose check and build. Verified ui add --all, dev and preview rendering including a hydrated themed Dialog, and rejection of variant="danger" by lumiose check (TS2322). Screenshots of the starter in [light](../assets/task-663-phase3-light.png), [dark](../assets/task-663-phase3-dark.png) and [mobile](../assets/task-663-phase3-mobile.png) views.
- Passed 1,411 UI tests, 155 CLI tests, 27 create tests, 14 pack script tests, package type checks, lint, docs and theme checks, registry validation and pack checks for 16 packages.
- Also tested a disposable combination with TASK-663.1, TASK-692 and TASK-696. The 62 registry entries validated, the rules hash matched, and 1,423 UI, 156 CLI and 63 web tests passed after focused reruns. The ui-e2e example passed lumiose check. During integration keep the guide's summary naming the patterns, its examples and the new table, then regenerate the docs and demos. The task branch itself has not been rebased.
- AC 5 remains open for the docs and examples in TASK-671. AC 6 still needs the public registry snapshot.

Phase 3 is on main as one commit: wrappers for all 55 themed component entries plus tokens and items (registry.json validates 62 entries), the default theme split into themed/*.css with the same 948 rules and rules hash, typed variant/size props, `lumiose ui add --all`, and `create-lumiose --ui` scaffolding Button and Card with `#/*`, components.json and ui.css. During integration the registry items for the pattern components were reordered to match the theme, and the guide merged the wrapper table with the pattern sections. Checked after the rebase: UI typecheck, 1,423 UI tests, apps/web, CLI and scripts tests (229), create-lumiose tests (27), docs:check for ui and lumiose, lumiose check. Not rerun after the rebase: the Playwright suites and the packed-starter smoke tests (the agent ran them before). AC #5 remains for TASK-671 (docs and examples; the starter part is done). AC #6 waits on a UI release and the lumiose.dev deployment.

AC #5 is met: every component page leads with the themed example and its ui add line (TASK-671), the themed-components guide covers the wrappers and patterns, and create-lumiose --ui scaffolds Button and Card. AC #6 still waits on a UI release and the lumiose.dev deployment.

2027-01-01 (orchestrator): AC #6 verified against the published packages. A fresh app from create-lumiose 0.10.0 (minimal template, npm), then `npm install @lumiose/ui` (0.4.0), `npx lumiose ui add tokens`, and `npx shadcn@latest add https://lumiose.dev/r/button.json --yes` (shadcn 4.24.1): it created src/components/ui/button.tsx and button.css and added `@import "./button.css"` to ui.css; it asked to overwrite tokens.css, as the docs warn, and No kept the copy. A page using `<Button variant="primary">` passed `lumiose check` and built: the HTML has `<button class="lu-button" data-variant="primary">` and the CSS bundle has the lu-button rules. The live index lists 62 items.

Found on the way: `lumiose ui add tokens` stops with "@lumiose/ui is not installed" in an app without the package, and the shadcn section of themed-components.md started with that command. The page now installs `@lumiose/ui` first, and the stale note that the index is empty until the first release after 0.3.0 is gone.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-12-31T00:11:49Z

---

User suggestion, 2026-12-30: host our own component registry on lumiose.dev, served by apps/web. The proposal should cover it: each themed component as a registry item (wrapper TSX and its CSS, `@lumiose/ui` as a dependency, the shared tokens file as a registry dependency), served as static JSON (for example `/r/<name>.json`) built from the package's per-component sources. `lumiose ui add` reads the same items, and the format should stay compatible with the shadcn CLI's registry items where that costs little, so `npx shadcn add https://lumiose.dev/r/<name>.json` also works. The proposal checks the current shadcn registry schema and notes where it assumes Tailwind (`cssVars`) or React aliases.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Copy-in themed components: every component the default theme styles has a themed wrapper with a typed variant, installed with lumiose ui add or create-lumiose --ui, and the docs and examples use them. Each UI release publishes a registry snapshot on lumiose.dev/r/, and npx shadcn add https://lumiose.dev/r/<component>.json installs a themed component into a Lumiose app (verified with 0.4.0 and shadcn 4.24.1).
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T00:09:41Z

> What should the copy-in command look like, where does it write, does it copy the CSS, and what does the rendered HTML carry for variants?

Answered 2026-12-31T00:09:41Z

> User, 2026-12-30:
> - Command: `lumiose ui add <names>` (and `--all`), under a `ui` group that leaves room for later commands such as a diff.
> - Location: `src/components/ui/`, changeable with `--dir` and remembered in the project's config.
> - CSS: copy each component's theme CSS next to its wrapper, plus one shared tokens file, so the app owns the whole look and pages ship only the theme CSS of the components they add (settles TASK-545). The package keeps building `themes/default.css` from the same per-component files.
> - Variants: themed components take a typed `variant` and render `data-variant`, as today; authors never write `data-variant`.

### Q2

Asked 2026-12-31T00:20:26Z

> Should the copy-in components also install with the shadcn CLI?

Answered 2026-12-31T00:20:27Z

> User, 2026-12-31: yes, that is the goal. Lumiose serves its own registry on lumiose.dev (from apps/web), and `npx shadcn add https://lumiose.dev/r/{component}.json` installs a themed component, as `lumiose ui add` does.

### Q3

Asked 2026-12-31T11:43:07Z

> doc-17's open questions (Q1 to Q11)

Answered 2026-12-31T11:43:08Z

> User, 2026-12-31, on doc-17's open questions:
> 1. Wrapper shape: keep the headless namespace, replacing only the themed parts (`export const Tabs = { ...Base, Root }`).
>    Theme CSS loading (follow-up to Q1): the copied wrappers import no CSS. `lumiose ui add` keeps one `src/components/ui/ui.css` that `@import`s `tokens.css` and each added component's CSS; the app imports it once in the root layout, after `@lumiose/ui/styles.css`. (The library never imports CSS; the themed files are app code once copied.)
> 2. Setup remembered in `components.json` (`aliases.ui` holds the dir).
> 3. Alias: `lumiose ui add` adds `"imports": { "#/*": "./src/*" }` to package.json; docs write `import { Dialog } from "#/components/ui/dialog.tsx";`.
> 4. Variants: omitting `variant` gives the plain look (no `"default"` value); `size`, `shape`, `orientation`, `align`, `selected` named after the attribute they render; circular progress is `variant="circle"`.
> 5. Standalone trigger and close parts render as themed buttons and take Button's typed `variant`.
> 6. Shared item rules (Menu, Combobox, Select, Command, InlineAutocomplete): a second shared file, `items.css`, next to `tokens.css`.
> 7. Registry versioning: a snapshot written at each @lumiose/ui release (the site serves the latest released items).
> 8. Docs: the themed example first, then a Headless section.
> 9. `create-lumiose --ui`: writes components.json and `#/*`, adds `button` and `card`, imports `ui.css` in the layout and uses them on the home page; no `themes/default.css` import.
> 10. Pattern APIs as proposed in doc-17 section 6.
> 11. Listing `@lumiose` in shadcn's public registry directory: later, after the lumiose.dev registry is live.
<!-- SECTION:QUESTIONS:END -->
