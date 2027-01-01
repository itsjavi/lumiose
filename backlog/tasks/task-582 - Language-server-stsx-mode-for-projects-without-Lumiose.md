---
id: TASK-582
title: Language server stsx mode for projects without Lumiose
status: Done
assignee: []
created_date: '2026-10-25T00:31:00Z'
updated_date: '2027-01-01T12:43:41Z'
field_updated_at:
  assignee: '2026-12-22T03:56:29.349Z'
  content: '2027-01-01T12:43:41.708Z'
  status: '2027-01-01T12:43:41.708Z'
labels:
  - tooling
  - stsx
milestone: m-14
dependencies:
  - TASK-581
references:
  - >-
    backlog/decisions/decision-86 -
    .stsx-in-other-JSX-frameworks-through-lumiose-stsx.md
  - packages/language-server/src/workspace.ts
  - packages/language-server/src/providers.ts
priority: medium
ordinal: 574000
workflow_history:
  - at: '2027-01-01T12:43:41Z'
    from: In Progress
    status: Done
    checked: {ac: [4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Implements decision-86's language server mode. A project that depends on @lumiose/stsx but not on lumiose gets an stsx mode of the same server, picked automatically per project.
- **Shadows.** Found from the `rootDirs` pair (including `.lumiose/stsx`).
- **Kept.** TypeScript features, CSS features, and the class-name features, counting both `class` and `className`.
- **Removed.** LUM2xxx and LUM4xxx diagnostics, the execution-contract hovers and the route types.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A project that depends on @lumiose/stsx and not lumiose gets stsx mode; Lumiose projects keep the full mode
- [x] #2 In stsx mode, TypeScript and CSS features work in .stsx files through shadows found from the rootDirs pair
- [x] #3 Only scanner and LUM3xxx diagnostics are shown, with no execution-contract hovers; class-name completion and unused-class checks count className
- [x] #4 Verified in VS Code on a React fixture, with a screenshot in backlog/assets
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-10-25 (Lux): standalone takeover of Beacon's task at the user's request (M14 run).

2026-10-25 (Lux): stsx mode in packages/language-server.
- **Mode selection** (src/stsx-mode.ts): `isStsxProject(root)` is true when package.json depends on @lumiose/stsx and not on lumiose (cached per root).
- **Shadows.** In stsx mode, shadows go to `<root>/.lumiose/stsx/<root-relative path>.stsx.tsx`, the layout `stsx typegen` uses. `syncStsxShadows` writes them without Lumiose's generated tsconfig. The workspace mapping (shadow ↔ source, rewriting shadow paths in TypeScript messages) accepts `.lumiose/shadow` and `.lumiose/stsx`.
- **Diagnostics** (providers.ts): `compileTsx` scanner and style diagnostics, read with `className` when the file writes it, else `class`. No LUM2xxx or LUM4xxx, and no project checks (LUM4003, LUM3012).
- **Hovers.** No execution-contract hovers.
- **Class features** (classes.ts) read `class`, `className` and Solid's `classList` in every mode.
- **Not covered.** A custom shadow directory (a `rootDirs` entry such as `.types/stsx`) is not followed by the language server: only `.lumiose/stsx`.
- **Tests** (src/stsx-mode.test.ts, 4, against the real TypeScript 7 LSP with an stsx-workspace fixture): shadows in `.lumiose/stsx` and no Lumiose files; diagnostics are exactly ts:2322 and lumiose:LUM3005 (`.unused`, read from className); class completion in `className=""`; a hover with no contract. The full language-server suite passes (63).
- **VS Code** activates on `workspaceContains:**/*.stsx` and uses the bundled server, so React projects get it. The README has an Editors section.
- **AC#4 not done.** Verification in VS Code with a screenshot needs a VS Code session, which this run had none of. It is left for the user (or a computer-use pass), so the task stays In Progress.

2027-01-01 — VS Code 1.151.1, Lumiose extension 0.10.0, macOS arm64. Built the extension with `pnpm --filter lumiose-vscode run build` and opened a copy of the stsx-workspace fixture with Playwright Electron in a fresh Extension Development Host. The project used React 19.3.1, React JSX types, TypeScript 7.1.2 and `@lumiose/stsx`, with no `lumiose` dependency.

**AC #4 remains open.** The default bundled server exited before initialization. Its output channel reported `ERR_MODULE_NOT_FOUND: Cannot find package 'vite'` in `server/bin.mjs` on VS Code's Node.js 24.22.3. The build externalizes Vite, but the bundle statically imports `Visitor`, `parseSync` and `normalizePath` through `packages/cli/src/check/island-sites.ts` and `packages/vite/src/packages.ts`. Recheck without a workspace server once the bundle starts on its own.

With `@lumiose/language-server` linked into the fixture, the output channel confirmed the workspace server with takeover off. It wrote `.lumiose/stsx/src/Card.stsx.tsx` without creating the Lumiose shadow directory or generated tsconfig. Hovering over `padding` showed CSS documentation. The following captures are from that workspace server run. Playwright checked the workbench DOM before each capture.

- [Problems](../assets/task-582-vscode-stsx-diagnostics.webp) showed only TS2322 for the number assigned to a string and LUM3005 for `.unused`. The section's `className="card"` counted as a use of `.card`.
- [Completion](../assets/task-582-vscode-stsx-completion.webp) offered `card` and `unused` inside the empty `className` on the heading.
- [Hover](../assets/task-582-vscode-stsx-hover.webp) on `props.title` showed only `(property) title: string`, with no execution contract.

`pnpm check` passed. It does not exercise startup of the bundled server in VS Code.

2027-01-01 — AC #4 verified after TASK-702. Unpacked the darwin-arm64 VSIX and opened the React 19.3.1 fixture in a fresh VS Code 1.151.1 profile with no Vite, `lumiose` or workspace language server. The log confirmed the bundled server on VS Code's Node.js 24.22.3 with TypeScript 7.1.2 and takeover off. The server wrote the matching shadow in `.lumiose/stsx`, and the CSS hover for padding showed its documentation.

Playwright checked the workbench DOM before capturing [TS2322 and LUM3005 for .unused](../assets/task-582-vscode-stsx-diagnostics.webp), [card and unused in className](../assets/task-582-vscode-stsx-completion.webp), and [the title property hover without a contract](../assets/task-582-vscode-stsx-hover.webp). All three lossless WebP files matched the previous captures byte for byte. The full Lumiose VS Code smoke suite and `pnpm check` passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Projects using @lumiose/stsx without lumiose get TypeScript, CSS and className features without execution-contract hovers or Lumiose runtime checks. Verified the bundled extension against a React fixture in VS Code 1.151.1. Custom shadow directories remain unsupported.
<!-- SECTION:FINAL_SUMMARY:END -->
