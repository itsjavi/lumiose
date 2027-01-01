---
id: TASK-702
title: Start the bundled VS Code language server without Vite
status: Done
assignee: []
created_date: '2027-01-01T12:36:38Z'
updated_date: '2027-01-01T12:43:40Z'
field_updated_at:
  content: '2027-01-01T12:43:40.790Z'
  status: '2027-01-01T12:43:40.790Z'
labels:
  - tooling
  - vscode
  - bug
dependencies: []
references:
  - packages/vscode/scripts/build.ts
modified_files:
  - packages/cli/src/check/compile.ts
  - packages/cli/src/check/index.ts
  - packages/cli/src/check/island-props.ts
  - packages/cli/src/check/island-sites.ts
  - packages/cli/src/check/ui.ts
  - packages/cli/src/project.ts
  - packages/language-server/src/diagnostics.ts
  - packages/language-server/src/jsx.test.ts
  - packages/language-server/src/jsx.ts
  - packages/lumiose/docs/guides/editors.md
  - packages/lumiose/docs/llms-full.txt
  - packages/vite/src/packages.ts
  - packages/vscode/scripts/build.ts
ordinal: 696000
workflow_history:
  - at: '2027-01-01T12:36:40Z'
    status: In Progress
  - at: '2027-01-01T12:43:40Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
During TASK-582 verification in VS Code 1.151.1 the bundled server exited before initialization with ERR_MODULE_NOT_FOUND: Cannot find package 'vite' imported from server/bin.mjs. The extension ships without node_modules.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The packaged extension's bundled server starts in VS Code on a project without Vite installed.
- [x] #2 An automated test or packaging check detects missing runtime dependencies in the server bundle.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Remove the Vite startup imports from package discovery and island diagnostics while keeping the CLI parser.
2. Reject external runtime imports other than Node built-ins in the emitted server before packaging.
3. Unpack the VSIX and verify the bundled server on the TASK-582 React fixture without Vite or a workspace server. Run pnpm check.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2027-01-01 — Fixed in 20facd69. Package discovery imported normalizePath from Vite and the island prop check imported parseSync and Visitor. The extension marked Vite external and used `vsce package --no-dependencies`, so Node could not resolve those static imports. Package discovery now uses node:path. The editor uses its JSX lexer for LUM4002 while the CLI keeps its parser. Route config and UI checks resolve Vite on demand. Without Vite the editor uses route defaults and skips the UI slot check.

The build checks Rolldown's static and dynamic import lists for non-built-ins before packaging. It failed on the original Vite import and then caught the lazy imports too. This works when packaging for a different platform because the check never executes the target's native compiler.

- Built the darwin-arm64 VSIX, unpacked it, and used Playwright Electron to run VS Code 1.151.1 on the TASK-582 React fixture. Neither the fixture nor the extension resolved Vite or a workspace server. The log confirmed the bundled server on VS Code's Node.js 24.22.3. See the [Problems panel](../assets/task-582-vscode-stsx-diagnostics.webp).
- The bundled VS Code smoke suite also passed with takeover in a Lumiose project. Direct LSP checks against the unpacked server preserved LUM4002 and plain TS2322 with and without Vite. With project Vite 8.4.6 the same UI slot also produced LUM4012.
- `pnpm check` and `pnpm --filter lumiose docs:check` passed. After the final lexer adjustment for default exports and spaced directives, the focused regression test, language server type check, lint, VSIX packaging and a bundled LUM4002 check passed. Only macOS arm64 was exercised.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Removed the bundled language server's startup dependency on Vite and added a build check for external imports. Verified the packaged server in VS Code with React and in Lumiose takeover mode on macOS arm64.
<!-- SECTION:FINAL_SUMMARY:END -->
