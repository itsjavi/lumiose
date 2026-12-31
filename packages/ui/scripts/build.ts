// `pnpm build` (and `prepack`) of @lumiose/ui: copies the sources to dist/, tests and their
// helpers (src/test/) left out, and the source of themes/default.css (default.rest.css, see
// scripts/theme.ts). The
// package ships its `.tsx` components and `.css` as they are, for the app's Lumiose compiler to
// compile for the server or the browser with the app's own options (targets, strict CSP, dev
// tools); precompiled output would tie it to one runtime version's compiled helpers (TASK-353).
//
//   node scripts/build.ts

import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SKIP = /\.test\.tsx?$|[\\/]src[\\/]test(?:[\\/]|$)|\.rest\.css$/;

rmSync(`${root}dist`, { recursive: true, force: true });
cpSync(`${root}src`, `${root}dist`, { recursive: true, filter: (source) => !SKIP.test(source) });
