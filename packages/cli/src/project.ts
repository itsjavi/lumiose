// The project as the CLI sees it: its root and the options of `lumiose({ … })` in its Vite config
// (decision-21), which set the route defaults (mode, `ssr`, `prerender`) that route diagnostics and `lumiose routes` use.

import { existsSync, realpathSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  findViteConfig,
  projectOptions,
  type ProjectOptions,
} from "@lumiose/vite/internal/app/project.ts";
import type { CreateRouteManifestOptions } from "lumiose/internal/app/routes/manifest.ts";
import { CheckFailure } from "./check/diagnostics.ts";

/** The CLI has a Vite peer. The bundled editor server can only use the project's copy. */
export function viteEntry(root?: string): string {
  const paths = root === undefined ? [import.meta.dirname] : [import.meta.dirname, root];
  return pathToFileURL(createRequire(import.meta.url).resolve("vite", { paths })).href;
}

/** The real path of an existing project root directory; a tool failure otherwise. */
export function projectRoot(root: string): string {
  const path = resolve(root);
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new CheckFailure(`Project root ${path} does not exist.`, {
      help: "Pass the project directory with --root <dir>, or run the command inside it.",
    });
  }
  return realpathSync(path);
}

/**
 * The project options of `lumiose({ … })`, read by resolving the project's Vite config; `{}` (the
 * defaults) when the project has no Vite config. Vite is loaded only when there is one.
 */
export async function loadProjectOptions(root: string, command: string): Promise<ProjectOptions> {
  const configFile = findViteConfig(root);
  if (configFile === false) return {};
  const { resolveConfig }: typeof import("vite") = await import(viteEntry(root));
  let config;
  try {
    config = await resolveConfig({ root, configFile, logLevel: "silent" }, "serve");
  } catch (error) {
    throw new CheckFailure(
      `Could not load ${configFile}: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
  try {
    return projectOptions(config, command);
  } catch (error) {
    throw new CheckFailure((error as Error).message);
  }
}

/** Route manifest options with the project's default mode, `ssr` and `prerender`. */
export async function routeOptions(
  root: string,
  command = "check",
): Promise<CreateRouteManifestOptions> {
  const options = await loadProjectOptions(root, command);
  return {
    ...(options.mode === undefined ? {} : { defaultMode: options.mode }),
    ...(options.ssr === undefined ? {} : { defaultSsr: options.ssr }),
    ...(options.prerender === undefined ? {} : { defaultPrerender: options.prerender }),
    ...(options.i18n === undefined ? {} : { i18n: options.i18n }),
  };
}
