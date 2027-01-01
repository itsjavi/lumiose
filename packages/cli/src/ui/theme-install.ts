// The same validated selection and install step for create-lumiose and lumiose ui theme.
import { spawnSync } from "node:child_process";
import type { PackageManager } from "../agents/index.ts";
import { fontPackages, parseThemeLink, themeCss } from "./theme-model.ts";

export const THEME_FILE = "src/ui-theme.css";

export function readTheme(link: string) {
  const model = parseThemeLink(link);
  return { css: themeCss(model), fonts: fontPackages(model) };
}

// Only package-manager names and packages selected from the built-in catalogue reach the
// subprocess. Keep its progress off stdout, which belongs to the CLI's JSON envelope.
export function installDependencies(root: string, pm: PackageManager, add: string[] = []) {
  const args = [add.length && pm !== "npm" ? "add" : "install", ...add];
  const result = spawnSync(pm, args, {
    cwd: root,
    stdio: "ignore",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    throw new Error(
      `Could not install dependencies. Check your registry connection and run "${pm} ${args.join(" ")}" in ${root}.`,
    );
  }
}
