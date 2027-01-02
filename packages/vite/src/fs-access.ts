// `server.fs.allow` for the files the plugin reads itself (TASK-498).
//
// Vite checks a dev request's file against `server.fs.allow` only when no plugin loads its id. A
// load hook that reads a file (a content module's `.md`/`.html`, a style module's source) checks
// it here, or a URL such as `/@fs/<outside>/notes.md.stsx?import` would serve any file on disk.
// As in Vite, only the dev server's client environment is checked: server environments and
// builds read any file.

import { resolve } from "node:path";
import { isFileLoadingAllowed, normalizePath, type DevEnvironment, type Environment } from "vite";
import { cleanId } from "./styles.ts";

/**
 * Throws when the dev server's client environment loads `file` outside `server.fs.allow`. The
 * error is Vite's own `ERR_DENIED_ID`, which its transform middleware answers with a 403 naming
 * the file and the allow list; elsewhere it fails the load.
 */
export function assertLoadingAllowed(environment: Environment, file: string): void {
  if (environment.mode !== "dev" || environment.config.consumer !== "client") return;
  const normalized = normalizePath(resolve(environment.config.root, cleanId(file)));
  if (isFileLoadingAllowed(environment.config, normalized)) return;
  throw Object.assign(new Error(`Denied ID ${normalized}: it is outside server.fs.allow`), {
    code: "ERR_DENIED_ID",
    id: normalized,
  });
}

/**
 * Lets the browser load the module `id`, whose URL the dev server is writing into a page (a linked
 * package's stylesheet, client script or island), although it may be outside `server.fs.allow`.
 * Vite 8.4 keeps the modules it lets through by environment, so those the server imported no longer
 * count for the browser, and only a module's own imports are added for it. Vite 8.3 has one list
 * for every environment, and no `addSafeModule()`.
 */
export function allowInBrowser(client: DevEnvironment, id: string): void {
  (client as Partial<Pick<DevEnvironment, "addSafeModule">>).addSafeModule?.(id);
}
