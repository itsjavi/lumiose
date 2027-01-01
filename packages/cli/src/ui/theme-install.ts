// The same validated selection and install step for create-lumiose and lumiose ui theme.
import { spawnSync } from "node:child_process";
import semver from "semver";
import type { PackageManager } from "../agents/index.ts";
import { fontPackages, parseThemeLink, themeCss } from "./theme-model.ts";

export const THEME_FILE = "src/ui-theme.css";
export const THEME_UI_MINIMUM = "0.5.0";

// The generator can be packed before the first compatible UI release. Later
// generators still need the UI version their starter component copies came from.
export function themeUiRange(version = THEME_UI_MINIMUM) {
  return "^" + (semver.lt(version, THEME_UI_MINIMUM) ? THEME_UI_MINIMUM : version);
}

export function readTheme(link: string) {
  const model = parseThemeLink(link);
  return { css: themeCss(model), fonts: fontPackages(model) };
}

// Only package-manager names and packages selected from the built-in catalogue reach the
// subprocess. Keep its progress off stdout, which belongs to the CLI's JSON envelope.
export function installDependencies(root: string, pm: PackageManager, add: string[] = []) {
  const args = [add.length && pm !== "npm" ? "add" : "install", ...add];
  // cmd.exe treats an unquoted caret as an escape character.
  const windows = process.platform === "win32";
  const result = spawnSync(
    pm,
    windows ? args.map((arg) => (arg.includes("^") ? `"${arg}"` : arg)) : args,
    {
      cwd: root,
      stdio: "ignore",
      shell: windows,
    },
  );
  if (result.status !== 0) {
    throw new Error(
      `Could not install dependencies. Check your registry connection and run "${pm} ${args.join(" ")}" in ${root}.`,
    );
  }
}
