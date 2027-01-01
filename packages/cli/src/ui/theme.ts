// Plan the whole edit before invoking the package manager. In particular, a theme never
// regenerates ui.css, tokens.css or the app's local component copies (decision-111).
import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import semver from "semver";
import { parseSync } from "vite";
import { detectPackageManager } from "../agents/index.ts";
import { CheckFailure } from "../check/diagnostics.ts";
import { listFiles, loadCompiler } from "../check/shadow.ts";
import { UI_PACKAGE } from "../docs/ui.ts";
import { EXIT_OK, formatEnvelope, type OutputFormat } from "../output.ts";
import { projectRoot } from "../project.ts";
import { failed, jsonObject, packageDir, resolveDir, UI_CSS } from "./index.ts";
import {
  installDependencies,
  readTheme,
  THEME_FILE,
  THEME_UI_MINIMUM,
  themeUiRange,
} from "./theme-install.ts";
import { isGeneratedThemeCss } from "./theme-model.ts";

const STRUCTURE = "@lumiose/ui/styles.css";
const BUNDLED = "@lumiose/ui/themes/default.css";

function conflict(file: string): never {
  throw new CheckFailure(`Cannot safely update ${file}.`, {
    help: "Use a regular file inside the app. Move any conflicting file, directory or link aside.",
  });
}

// Never follow a symlink out of the app, including a dangling destination or a linked src/.
function source(root: string, file: string): string | undefined {
  let path = root;
  for (const segment of file.split("/")) {
    path = join(path, segment);
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat) return undefined;
    if (path === join(root, file)) {
      if (!stat.isFile() || stat.nlink !== 1) conflict(file);
    } else if (!stat.isDirectory()) conflict(file);
  }
  return readFileSync(path, "utf8");
}

async function entryFile(root: string) {
  const layouts = ["src/routes/layout.stsx", "src/routes/layout.tsx"].filter(
    (path) => source(root, path) !== undefined,
  );
  if (layouts.length === 1) return layouts[0]!;
  if (layouts.length === 0) {
    const pages = await listFiles(join(root, "src/routes"), (name) =>
      /^(?:page|error|not-found)\.(?:stsx|tsx)$/.test(name),
    );
    for (const path of ["src/routes/page.stsx", "src/routes/page.tsx"]) {
      if (pages.length === 1 && pages[0] === join(root, path)) return path;
    }
  }
  throw new CheckFailure("Cannot identify a single root layout in src/routes.", {
    help: "Use one src/routes/layout.stsx or layout.tsx, or a single root page without a layout.",
  });
}

function ambiguous(file: string): never {
  throw new CheckFailure(`Cannot determine the UI stylesheet order in ${file}.`, {
    help: `Import ${STRUCTURE} once, then ui.css or ${BUNDLED}, then the theme last.`,
  });
}

async function withImports(root: string, file: string, text: string) {
  const { dir } = resolveDir(root, undefined);
  if (!/^src(?:\/[\w.-]+)*$/.test(dir) || posix.normalize(dir) !== dir) {
    throw new CheckFailure(
      "Invalid UI directory in components.json. Set aliases.ui to a directory inside src/.",
    );
  }
  const copies = `${dir}/${UI_CSS}`;
  const scan = file.endsWith(".stsx") ? (await loadCompiler()).scan(text, file) : undefined;
  const { program, errors } = parseSync("entry.tsx", scan?.masked ?? text);
  if (errors.length || scan?.diagnostics.some((d) => d.severity === "error")) {
    throw new CheckFailure(`Cannot parse ${file}. Fix its syntax and run the command again.`);
  }

  // Parse real imports, ignoring comments, strings and CSS inside STSX style blocks.
  const imports = new Map<string, { start: number; end: number }>();
  for (const node of program.body) {
    if (node.type !== "ImportDeclaration" || node.importKind === "type") continue;
    const value = node.source.value;
    const path = value.startsWith("#/")
      ? "src/" + value.slice(2)
      : value.startsWith(".")
        ? posix.join(posix.dirname(file), value)
        : value;
    if (path !== STRUCTURE && path !== BUNDLED && path !== THEME_FILE && path !== copies) {
      if (/\/(?:ui|ui-theme)\.css$/.test(value)) ambiguous(file);
      continue;
    }
    if (imports.has(path) || node.specifiers.length) ambiguous(file);
    imports.set(path, node);
  }

  const copied = source(root, copies) !== undefined;
  if (imports.has(copies) && !copied) {
    throw new CheckFailure(
      `${copies} is missing. Restore it or run "lumiose ui add" with your component names.`,
    );
  }
  if (imports.has(copies) && imports.has(BUNDLED)) ambiguous(file);
  const base = imports.has(BUNDLED) || !copied ? BUNDLED : copies;
  const order = [STRUCTURE, base, THEME_FILE];
  const newline = text.includes("\r\n") ? "\r\n" : "\n";
  const first = program.body.find((node) => node.type !== "ExpressionStatement" || !node.directive);
  const additions = new Map<number, string>();
  let last = -1;
  for (const path of order) {
    const found = imports.get(path);
    if (found) {
      if (found.start < last) ambiguous(file);
      last = found.end;
      continue;
    }
    const specifier = path.startsWith("src/") ? posix.relative(posix.dirname(file), path) : path;
    const prefix = path.startsWith("src/") && !specifier.startsWith(".") ? "./" : "";
    const statement = `import "${prefix}${specifier}";`;
    const at = last < 0 ? (first?.start ?? 0) : last;
    const line = last < 0 ? statement + newline : newline + statement;
    additions.set(at, (additions.get(at) ?? "") + line);
  }
  for (const [at, lines] of [...additions].toReversed()) {
    text = text.slice(0, at) + lines + text.slice(at);
  }
  return text;
}

// The UI and CLI release independently. Check the actual support in the installed package,
// never a project's copies, which may be older or edited (doc-19).
function checkUi(dir: string) {
  const button = join(dir, "themed/button.css");
  if (!existsSync(button) || !readFileSync(button, "utf8").includes("--lu-primary-hover")) {
    const { version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    throw new CheckFailure(`${UI_PACKAGE} ${version} does not support editor themes.`, {
      help: "Update @lumiose/ui and the Lumiose CLI, then apply the theme again.",
    });
  }
}

// A clean checkout can have a lockfile but no node_modules. Adding a font would
// also install the locked UI and change the manifest before checkUi could run.
// Only proceed when every version the declaration allows is new enough.
function checkUninstalledUi(spec: unknown) {
  const range = typeof spec === "string" && semver.validRange(spec);
  if (range && !semver.intersects(range, "<" + THEME_UI_MINIMUM)) return;
  if (range && !semver.intersects(range, ">=" + THEME_UI_MINIMUM)) {
    throw new CheckFailure(`${UI_PACKAGE} ${spec} does not support editor themes.`, {
      help: "Update @lumiose/ui and the Lumiose CLI, then apply the theme again.",
    });
  }
  // A workspace reference, tag or broad range needs the actual package.
  throw new CheckFailure("Cannot verify editor theme support in the declared @lumiose/ui.", {
    help: "Install the project's dependencies first, then apply the theme again.",
  });
}

// A workspace usually keeps its lockfile above the app. The nearest one wins,
// even when npx launched the command inside another package manager's checkout.
function workspaceManager(root: string) {
  for (let dir = root; ; dir = dirname(dir)) {
    const has = (file: string) => existsSync(join(dir, file));
    if (has("pnpm-workspace.yaml")) return "pnpm";
    if (dir !== root && has("package.json")) {
      const locks = ["pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lock", "bun.lockb"];
      if (locks.some(has))
        return detectPackageManager((file) =>
          file !== "package.json" && has(file) ? "" : undefined,
        );
    }
    if (dirname(dir) === dir) return undefined;
  }
}

function ensureDependencies(root: string, fonts: string[]) {
  const manifest = source(root, "package.json");
  if (!manifest) throw new CheckFailure("Missing package.json. Run the command in a Lumiose app.");
  const pkg = jsonObject(manifest, "package.json");
  const declared: Record<string, unknown> = {
    ...(pkg["devDependencies"] as object),
    ...(pkg["dependencies"] as object),
  };
  const required = [UI_PACKAGE, ...fonts];
  const add = required.filter((name) => !Object.hasOwn(declared, name));
  const ui = packageDir(root, UI_PACKAGE);
  if (ui) checkUi(ui);
  if (add.length || required.some((name) => !packageDir(root, name))) {
    // A hoisted or stale copy can pass checkUi but be replaced when adding a font.
    const spec = declared[UI_PACKAGE];
    if (ui && typeof spec === "string" && semver.validRange(spec)) {
      const { version } = jsonObject(
        readFileSync(join(ui, "package.json"), "utf8"),
        "package.json",
      );
      if (typeof version !== "string" || !semver.satisfies(version, spec)) checkUninstalledUi(spec);
    } else if (!ui && Object.hasOwn(declared, UI_PACKAGE)) checkUninstalledUi(spec);
    const pm = detectPackageManager(
      (file) =>
        file === "package.json" ? manifest : existsSync(join(root, file)) ? "" : undefined,
      workspaceManager(root),
    );
    const packages = add.map((name) => (name === UI_PACKAGE ? `${name}@${themeUiRange()}` : name));
    installDependencies(root, pm, packages);
    for (const name of required) {
      const installed = packageDir(root, name);
      if (!installed)
        throw new CheckFailure(
          `Cannot find ${name} after installation. Check your package manager and retry.`,
        );
      if (name === UI_PACKAGE) checkUi(installed);
    }
  }
  return add;
}

export async function uiThemeCommand(options: {
  root: string;
  link: string;
  format: OutputFormat;
  write: (text: string) => void;
  writeError: (text: string) => void;
}) {
  const command = "ui theme";
  try {
    const { css, fonts } = readTheme(options.link);
    const root = projectRoot(options.root);
    const current = source(root, THEME_FILE);
    if (current !== undefined && current !== css && !isGeneratedThemeCss(current)) {
      throw new CheckFailure(
        "src/ui-theme.css has local edits. Move it aside or merge the new theme manually.",
      );
    }
    const entry = await entryFile(root);
    const text = source(root, entry)!;
    const next = await withImports(root, entry, text);
    const added = ensureDependencies(root, fonts);
    // Installation may have run project scripts while the files were open.
    if (source(root, entry) !== text || source(root, THEME_FILE) !== current) {
      throw new CheckFailure(
        "The app changed during installation. Check your edits and run the command again.",
      );
    }
    if (current !== css)
      writeFileSync(join(root, THEME_FILE), css, { flag: current === undefined ? "wx" : "w" });
    if (text !== next) writeFileSync(join(root, entry), next);
    const files = [
      {
        file: THEME_FILE,
        action: current === css ? "unchanged" : current === undefined ? "created" : "updated",
      },
      { file: entry, action: text === next ? "unchanged" : "updated" },
    ];
    if (options.format === "json") options.write(formatEnvelope(command, true, { files, added }));
    else {
      if (added.length) options.write(`Installed ${added.join(", ")}.\n`);
      for (const { file, action } of files) options.write(`${action}  ${file}\n`);
    }
    return EXIT_OK;
  } catch (error) {
    return failed(options, command, error);
  }
}
