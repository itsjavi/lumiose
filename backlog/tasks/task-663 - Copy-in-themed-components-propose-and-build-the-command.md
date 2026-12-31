---
id: TASK-663
title: 'Copy-in themed components: propose and build the command'
status: In Progress
assignee: []
created_date: '2026-12-30T23:36:19Z'
updated_date: '2026-12-31T01:01:46Z'
field_updated_at:
  status: '2026-12-31T00:46:52.739Z'
  content: '2026-12-31T01:01:46.937Z'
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
priority: high
type: feature
ordinal: 655000
workflow_history:
  - at: '2026-12-30T23:36:21Z'
    status: To Do
  - at: '2026-12-31T00:46:52Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: primitives stay headless, and the opt-in default theme ships as themed wrappers that a CLI command copies into the app, shadcn-style, so each class lands on the right part and `variant` is typed. Today one settings form needed 14 hand-applied classes, on parts that vary per component, and a missing one fails silently (doc-13 F6). TASK-545 (per-component theme stylesheets) is settled by this design.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A proposal for the command's name, the file layout, what it copies (wrappers, CSS) and how copied code takes theme fixes is approved on this task
- [ ] #2 Themed wrappers exist for every component the default theme styles
- [ ] #3 Themed components take a typed `variant`, and authors never write `data-variant`
- [ ] #4 TASK-545 is answered by the approved design
- [ ] #5 The UI docs, the examples and `create-lumiose --ui` use the themed components
- [ ] #6 `npx shadcn add https://lumiose.dev/r/<component>.json` installs a themed component into a Lumiose app, from a registry that apps/web serves on lumiose.dev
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
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
created: 2026-12-31T00:11:49Z

---

User suggestion, 2026-12-30: host our own component registry on lumiose.dev, served by apps/web. The proposal should cover it: each themed component as a registry item (wrapper TSX and its CSS, `@lumiose/ui` as a dependency, the shared tokens file as a registry dependency), served as static JSON (for example `/r/<name>.json`) built from the package's per-component sources. `lumiose ui add` reads the same items, and the format should stay compatible with the shadcn CLI's registry items where that costs little, so `npx shadcn add https://lumiose.dev/r/<name>.json` also works. The proposal checks the current shadcn registry schema and notes where it assumes Tailwind (`cssVars`) or React aliases.

---
<!-- COMMENTS:END -->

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
<!-- SECTION:QUESTIONS:END -->
