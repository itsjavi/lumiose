// `pnpm build` (and `prepack`) of @lumiose/ui: copies the sources to dist/ for the app's Lumiose
// compiler to compile for the server or the browser with the app's own options (targets, strict
// CSP, dev tools); precompiled output would tie it to one runtime version's compiled helpers
// (TASK-353). Left out: tests and their helpers (src/test/), the source of themes/default.css
// (default.rest.css, see scripts/theme.ts), and the testing entry's sources: ./testing runs in
// Node, so it is compiled to JavaScript below.
//
//   node scripts/build.ts

import { execFileSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SKIP = /\.test\.tsx?$|[\\/]src[\\/]test(?:ing)?(?:[\\/]|$)|\.rest\.css$/;

rmSync(`${root}dist`, { recursive: true, force: true });
cpSync(`${root}src`, `${root}dist`, { recursive: true, filter: (source) => !SKIP.test(source) });

// Playwright runs in Node, which cannot strip types under node_modules.
const manifest = createRequire(import.meta.url).resolve("typescript/package.json");
const tsc = join(dirname(manifest), "bin/tsc");
execFileSync(process.execPath, [tsc, "-p", "tsconfig.testing.json"], {
  cwd: root,
  stdio: "inherit",
});
