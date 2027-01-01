// `lumiose ui add` and `lumiose ui list` (TASK-663, decision-106, doc-17 section 3): copy the
// default theme's components (a `.tsx` and a `.css` file each, plus the shared `tokens.css` and `items.css`) from
// the installed @lumiose/ui into the app, where they are the app's code. The items come from the
// package's `registry.json` (shadcn's registry format, file contents read next to it), offline and
// matching the installed version, unless --registry supplies a snapshot URL. The first run writes
// `components.json` (where the files go, also read by the shadcn CLI) and the `#/*` import
// of package.json. Every run keeps `ui.css`, the stylesheet the root layout imports. It never
// prompts: a file that differs from the package's copy is kept unless `--overwrite`.

import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { CheckFailure } from "../check/diagnostics.ts";
import { UI_PACKAGE } from "../docs/ui.ts";
import {
  EXIT_FAILURE,
  EXIT_OK,
  EXIT_PROBLEMS,
  failureOf,
  formatEnvelope,
  type OutputFormat,
} from "../output.ts";
import { projectRoot } from "../project.ts";
import { suggest } from "../suggest.ts";

export const COMPONENTS_JSON = "components.json";
export const DEFAULT_UI_DIR = "src/components/ui";
/** The stylesheet in the UI directory that imports `tokens.css` and each component's CSS. */
export const UI_CSS = "ui.css";
const IMPORTS_KEY = "#/*";
const IMPORTS_TARGET = "./src/*";
/** Registry dependencies name items by their lumiose.dev URL, as the shadcn CLI needs. */
const ITEM_URL = /^https:\/\/lumiose\.dev\/r\/([a-z0-9-]+)\.json$/;

/** One themed item: a component, or the shared tokens. */
export interface ThemedItem {
  name: string;
  title: string;
  description: string;
  /** The files it copies, by name in the UI directory, with their contents. */
  files: { name: string; content: string }[];
  /** The items it needs, by name. */
  dependencies: string[];
}

/** The themed items of one @lumiose/ui version, in the order ui.css imports their CSS. */
export interface ThemedItems {
  version: string;
  items: ThemedItem[];
}

interface RegistryJson {
  items?: {
    name: string;
    title?: string;
    description?: string;
    registryDependencies?: string[];
    files: { path: string; content?: string }[];
  }[];
}

/** A package installed in `root`'s node_modules (or a parent's), as in docs/ui.ts. */
export function packageDir(root: string, name: string): string | undefined {
  for (let dir = root; ; dir = dirname(dir)) {
    const candidate = join(dir, "node_modules", name);
    if (existsSync(join(candidate, "package.json"))) return candidate;
    if (dirname(dir) === dir) return undefined;
  }
}

/**
 * Parses a registry index (shadcn's `registry.json`) into items. File contents are inline (a
 * built registry) or read with `readFile` from the paths (the package's source registry).
 */
export function parseRegistry(
  json: string | RegistryJson,
  version: string,
  readFile: (path: string) => string,
): ThemedItems {
  const registry = typeof json === "string" ? (JSON.parse(json) as RegistryJson) : json;
  const items = (registry.items ?? []).map((item) => ({
    name: item.name,
    title: item.title ?? item.name,
    description: item.description ?? "",
    files: item.files.map((file) => ({
      name: file.path.slice(file.path.lastIndexOf("/") + 1),
      content: file.content ?? readFile(file.path),
    })),
    dependencies: (item.registryDependencies ?? []).map(
      (dependency) => ITEM_URL.exec(dependency)?.[1] ?? dependency.replace(/^@lumiose\//, ""),
    ),
  }));
  return { version, items };
}

/** The themed items of the @lumiose/ui installed for `root`; a tool failure when there are none. */
export function installedItems(root: string): ThemedItems {
  const dir = packageDir(root, UI_PACKAGE);
  if (dir === undefined) {
    throw new CheckFailure(`${UI_PACKAGE} is not installed.`, {
      help: `Install it first (pnpm add ${UI_PACKAGE}, or your package manager's equivalent).`,
    });
  }
  const { version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as {
    version: string;
  };
  const index = join(dir, "registry.json");
  if (!existsSync(index)) {
    throw new CheckFailure(`${UI_PACKAGE} ${version} has no themed components.`, {
      help: `Update ${UI_PACKAGE}: themed components need a version that ships registry.json.`,
    });
  }
  return parseRegistry(readFileSync(index, "utf8"), version, (path) =>
    readFileSync(join(dir, path), "utf8"),
  );
}

// --- the project's setup ---------------------------------------------------------------------

type Action = "created" | "updated" | "overwritten" | "unchanged" | "kept";

interface PlannedFile {
  /** Relative to the root, with `/`. */
  file: string;
  action: Action;
  content: string;
}

function readText(path: string): string | undefined {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
}

function slash(path: string): string {
  return path.split(sep).join("/");
}

/** The indentation of a JSON file, so rewriting it changes only what was added. */
function jsonIndent(text: string): string | number {
  return /^[{[]\r?\n([ \t]+)/.exec(text)?.[1] ?? 2;
}

export function jsonObject(text: string, file: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new CheckFailure(`${file} is not valid JSON: ${(error as Error).message}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new CheckFailure(`${file} is not a JSON object.`);
  }
  return parsed as Record<string, unknown>;
}

// shadcn merges registry items' CSS imports into this file, even without Tailwind.
function cssPath(alias: string) {
  return `${alias.replace(/^#/, "src")}/${UI_CSS}`;
}

/** The `components.json` the first run writes (doc-17 section 5): what the shadcn CLI expects too. */
export function componentsJson(uiAlias: string): Record<string, unknown> {
  return {
    $schema: "https://ui.shadcn.com/schema.json",
    style: "new-york",
    rsc: false,
    tsx: true,
    tailwind: { config: "", css: cssPath(uiAlias), baseColor: "neutral", cssVariables: false },
    aliases: {
      components: "#/components",
      ui: uiAlias,
      utils: "#/lib/utils",
      lib: "#/lib",
      hooks: "#/hooks",
    },
    registries: { "@lumiose": "https://lumiose.dev/r/{name}.json" },
  };
}

/** The `#/` alias of a directory below `src/`, or undefined for one outside it. */
function aliasOf(dir: string): string | undefined {
  return dir === "src" ? "#" : dir.startsWith("src/") ? `#/${dir.slice(4)}` : undefined;
}

/**
 * Where the themed files go, relative to the root: `--dir`, else `components.json`'s `aliases.ui`,
 * else src/components/ui. Plus the `components.json` to write, when it changes.
 */
export function resolveDir(
  root: string,
  dirOption: string | undefined,
): { dir: string; componentsJson: PlannedFile } {
  const path = join(root, COMPONENTS_JSON);
  const current = readText(path);
  const config = current === undefined ? undefined : jsonObject(current, COMPONENTS_JSON);
  let dir: string;
  if (dirOption !== undefined) {
    const absolute = isAbsolute(dirOption) ? dirOption : resolve(root, dirOption);
    dir = slash(relative(root, absolute));
    if (aliasOf(dir) === undefined || dir.split("/").includes("..")) {
      throw new CheckFailure(`--dir ${dirOption} is not inside src/.`, {
        help: "The themed files are app code: put them below src/, which lumiose check type-checks.",
      });
    }
  } else {
    const aliases = config?.["aliases"] as Record<string, unknown> | undefined;
    const ui = aliases?.["ui"];
    if (ui === undefined) dir = DEFAULT_UI_DIR;
    else if (typeof ui === "string" && /^#\/[^.]/.test(ui)) dir = `src/${ui.slice(2)}`;
    else {
      throw new CheckFailure(`${COMPONENTS_JSON} sets aliases.ui to ${JSON.stringify(ui)}.`, {
        help: 'lumiose ui add reads "#/…" aliases (package.json "imports": { "#/*": "./src/*" }), such as "#/components/ui". Change it, or pass --dir.',
      });
    }
  }
  dir = dir.replace(/\/+$/, "");
  const alias = aliasOf(dir)!;
  let content: string;
  let action: Action;
  if (config === undefined) {
    content = `${JSON.stringify(componentsJson(alias), null, 2)}\n`;
    action = "created";
  } else {
    const aliases = (config["aliases"] ?? {}) as Record<string, unknown>;
    const tailwind = config["tailwind"] as Record<string, unknown> | undefined;
    const previous = aliases["ui"];
    // Migrate the original blank path and follow --dir, leaving a custom stylesheet alone.
    const managed =
      tailwind &&
      (tailwind["css"] === "" ||
        (typeof previous === "string" && tailwind["css"] === cssPath(previous)));
    const updateCss = managed && tailwind["css"] !== cssPath(alias);
    if (previous === alias && !updateCss) {
      content = current!;
      action = "unchanged";
    } else {
      if (updateCss) tailwind["css"] = cssPath(alias);
      config["aliases"] = { ...aliases, ui: alias };
      content = `${JSON.stringify(config, null, jsonIndent(current!))}\n`;
      action = "updated";
    }
  }
  return { dir, componentsJson: { file: COMPONENTS_JSON, action, content } };
}

/** package.json with `"imports": { "#/*": "./src/*" }`, which the themed files' docs import through. */
function packageJsonImports(root: string): PlannedFile {
  const current = readText(join(root, "package.json"));
  if (current === undefined) {
    throw new CheckFailure(`No package.json in ${root}.`, {
      help: "Run it in the app's directory, or pass --root <dir>.",
    });
  }
  const manifest = jsonObject(current, "package.json");
  const imports = manifest["imports"];
  if (imports !== undefined && (typeof imports !== "object" || imports === null)) {
    throw new CheckFailure('package.json "imports" is not an object.');
  }
  const mapped = (imports as Record<string, unknown> | undefined)?.[IMPORTS_KEY];
  if (mapped === IMPORTS_TARGET)
    return { file: "package.json", action: "unchanged", content: current };
  if (mapped !== undefined) {
    throw new CheckFailure(
      `package.json "imports" maps "${IMPORTS_KEY}" to ${JSON.stringify(mapped)}, not "${IMPORTS_TARGET}".`,
      {
        help: `The themed components are imported as "#/components/ui/<name>.tsx", which needs "${IMPORTS_KEY}": "${IMPORTS_TARGET}". Change it, then run lumiose ui add again.`,
      },
    );
  }
  manifest["imports"] = {
    ...(imports as Record<string, unknown> | undefined),
    [IMPORTS_KEY]: IMPORTS_TARGET,
  };
  const content = `${JSON.stringify(manifest, null, jsonIndent(current))}${current.endsWith("\n") ? "\n" : ""}`;
  return { file: "package.json", action: "updated", content };
}

const CSS_IMPORT = /^@import\s+(?:url\(\s*)?["']\.\/([^"']+)["']/;

const UI_CSS_HEADER = `/*
 * The default theme of the components in this folder. Import it once in the root layout, after
 * "@lumiose/ui/styles.css". \`lumiose ui add\` adds a line for each component it adds.
 */
`;

/**
 * ui.css with an `@import` for each of `wanted` (CSS file names, in the registry's order) that it
 * lacks, each placed after the imports that come before it in that order. Other lines stay.
 */
export function uiCss(
  current: string | undefined,
  wanted: readonly string[],
  order: readonly string[],
): string {
  const lines = (current ?? UI_CSS_HEADER).split("\n");
  const rank = (file: string) => {
    const index = order.indexOf(file);
    return index === -1 ? order.length : index;
  };
  const present = new Set(lines.map((line) => CSS_IMPORT.exec(line)?.[1]).filter(Boolean));
  for (const file of wanted) {
    if (present.has(file)) continue;
    const imports = lines.flatMap((line, index) => {
      const imported = CSS_IMPORT.exec(line)?.[1];
      return imported === undefined ? [] : [{ index, rank: rank(imported) }];
    });
    const before = imports.filter((entry) => entry.rank <= rank(file)).at(-1);
    const after = imports.find((entry) => entry.rank > rank(file));
    let at: number;
    if (before) at = before.index + 1;
    else if (after) at = after.index;
    else {
      // After the leading comment, before any rule (an @import must come first).
      const end = lines.findIndex((line) => line.includes("*/"));
      at = /^\s*\/\*/.test(lines[0] ?? "") && end !== -1 ? end + 1 : 0;
    }
    lines.splice(at, 0, `@import "./${file}";`);
    present.add(file);
  }
  const text = lines.join("\n");
  return text.endsWith("\n") ? text : `${text}\n`;
}

/** The root layout, if it is where it usually is. */
function rootLayout(root: string): string | undefined {
  for (const extension of ["stsx", "tsx", "jsx", "ts", "js"]) {
    const file = `src/routes/layout.${extension}`;
    if (existsSync(join(root, file))) return file;
  }
  return undefined;
}

function componentExports(name: string): string {
  if (name === "otp-field") return "OTPField";
  if (name === "radio-group") return "Radio, RadioGroup";
  return name.replace(/(?:^|-)([a-z0-9])/g, (_match, char: string) => char.toUpperCase());
}

// --- lumiose ui add ---------------------------------------------------------------------------

export interface UiAddOptions {
  root: string;
  names: string[];
  registry?: string;
  all?: boolean;
  dir?: string;
  overwrite?: boolean;
  dryRun?: boolean;
  format: OutputFormat;
  write: (text: string) => void;
  writeError: (text: string) => void;
  /** The items to copy; the installed @lumiose/ui's by default. */
  items?: ThemedItems;
}

interface AddedFile {
  file: string;
  item: string;
  action: Action;
  /** The file belongs to an item that was named (or `--all`), not only needed by one. */
  requested: boolean;
}

export function failed(options: UiListOptions, command: string, error: unknown): number {
  const failure = failureOf(error);
  if (options.format === "json") options.write(formatEnvelope(command, false, { failure }));
  else {
    options.writeError(
      `lumiose ${command}: ${failure.message}\n${failure.help ? `${failure.help}\n` : ""}`,
    );
  }
  return EXIT_FAILURE;
}

/** Resolve the requested components and their dependencies in stylesheet order, also for create-lumiose. */
export function selectItems(source: ThemedItems, names: string[]): ThemedItem[] {
  const byName = new Map(source.items.map((item) => [item.name, item]));
  const needed = new Set<string>();
  const visit = (name: string) => {
    if (needed.has(name)) return;
    needed.add(name);
    for (const dependency of byName.get(name)?.dependencies ?? []) visit(dependency);
  };
  for (const name of names) visit(name);
  return source.items.filter((item) => needed.has(item.name));
}

/** `lumiose ui add`: exit 0 when every file is written or unchanged, 1 when a named file was kept or a name is unknown, 2 when it cannot run. */
export async function uiAddCommand(options: UiAddOptions): Promise<number> {
  const command = "ui add";
  let root: string;
  let source: ThemedItems;
  let remote: Awaited<ReturnType<typeof import("./remote.ts").remoteRegistry>> | undefined;
  try {
    root = projectRoot(options.root);
    if (options.registry !== undefined) {
      const { remoteRegistry } = await import("./remote.ts");
      remote = await remoteRegistry(options.registry);
      source = parseRegistry(remote, remote.version, () => "");
    } else {
      source = options.items ?? installedItems(root);
    }
  } catch (error) {
    return failed(options, command, error);
  }
  const byName = new Map(source.items.map((item) => [item.name, item]));
  const names = options.all ? source.items.map((item) => item.name) : options.names;
  const unknown = names.filter((name) => !byName.has(name));
  if (unknown.length > 0) {
    const entries = unknown.map((name) => ({
      name,
      suggestions: suggest(name, [...byName.keys()]),
    }));
    const help = remote
      ? `See ${remote.url} for the available names.`
      : `Run "lumiose ui list" for the ${source.items.length} names.`;
    if (options.format === "json") {
      options.write(
        formatEnvelope(command, false, {
          unknown: entries,
          failure: { message: `Unknown themed component: ${unknown.join(", ")}.`, help },
        }),
      );
    } else {
      for (const { name, suggestions } of entries) {
        const hint =
          suggestions.length > 0
            ? ` Did you mean ${suggestions.map((s) => `"${s}"`).join(" or ")}?`
            : "";
        options.writeError(`lumiose ui add: no themed component "${name}".${hint}\n`);
      }
      options.writeError(`${help}\n`);
    }
    return EXIT_PROBLEMS;
  }

  let dir: string;
  let setup: PlannedFile[];
  try {
    const resolved = resolveDir(root, options.dir);
    dir = resolved.dir;
    setup = [resolved.componentsJson, packageJsonImports(root)];
  } catch (error) {
    return failed(options, command, error);
  }

  // The named items and what they need, in the registry's order.
  const named = new Set(names);
  const items = selectItems(source, names);
  if (remote) {
    try {
      await Promise.all(items.map(remote.load));
    } catch (error) {
      return failed(options, command, error);
    }
  }
  const neededBy = (name: string) =>
    items.filter((item) => item.dependencies.includes(name)).map((item) => item.name);

  const planned: (AddedFile & { content: string })[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    for (const { name, content } of item.files) {
      const file = `${dir}/${name}`;
      if (seen.has(file)) continue;
      seen.add(file);
      const current = readText(join(root, file));
      const isRequested = named.has(item.name);
      const action: Action =
        current === undefined
          ? "created"
          : current === content
            ? "unchanged"
            : options.overwrite && isRequested
              ? "overwritten"
              : "kept";
      planned.push({ file, item: item.name, action, requested: isRequested, content });
    }
  }

  // ui.css: a new one imports every themed CSS file in the folder; an existing one gains the added items'.
  const order = source.items
    .flatMap((item) => item.files.map((file) => file.name))
    .filter((name) => name.endsWith(".css"));
  const uiCssFile = `${dir}/${UI_CSS}`;
  const currentUiCss = readText(join(root, uiCssFile));
  const addedCss = items
    .flatMap((item) => item.files.map((file) => file.name))
    .filter((name) => name.endsWith(".css"));
  const wanted =
    currentUiCss === undefined
      ? order.filter((name) => addedCss.includes(name) || existsSync(join(root, dir, name)))
      : addedCss;
  const nextUiCss = uiCss(currentUiCss, wanted, order);
  const uiCssAction: Action =
    currentUiCss === undefined ? "created" : currentUiCss === nextUiCss ? "unchanged" : "updated";

  const writes = [
    ...planned.filter((file) => file.action === "created" || file.action === "overwritten"),
    ...(uiCssAction === "unchanged" ? [] : [{ file: uiCssFile, content: nextUiCss }]),
    ...setup.filter((file) => file.action !== "unchanged"),
  ];
  if (!options.dryRun) {
    try {
      for (const { file, content } of writes) {
        await mkdir(dirname(join(root, file)), { recursive: true });
        await writeFile(join(root, file), content);
      }
    } catch (error) {
      return failed(options, command, error);
    }
  }

  const layout = rootLayout(root);
  const layoutText = layout === undefined ? undefined : readText(join(root, layout));
  const uiCssImport = `${aliasOf(dir)}/${UI_CSS}`;
  // Imported through the alias or a relative path: `#/components/ui/ui.css`, `../components/ui/ui.css`.
  const tail = `${dir.slice(4)}/${UI_CSS}`
    .replace(/^\//, "")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const imported =
    layoutText !== undefined && new RegExp(`["'][^"']*/${tail}["']`).test(layoutText);
  const importsDefaultTheme = layoutText?.includes(`${UI_PACKAGE}/themes/default.css`) === true;
  const kept = planned.filter((file) => file.action === "kept");
  const ok = !kept.some((file) => file.requested);
  const files: AddedFile[] = [
    ...planned.map(({ file, item, action, requested }) => ({ file, item, action, requested })),
    { file: uiCssFile, item: "ui.css", action: uiCssAction, requested: false },
  ];

  if (options.format === "json") {
    options.write(
      formatEnvelope(command, ok, {
        dryRun: options.dryRun === true,
        version: source.version,
        dir,
        files,
        setup: setup.map(({ file, action }) => ({ file, action })),
        layout: {
          file: layout ?? null,
          imported,
          import: `import "${uiCssImport}";`,
          ...(importsDefaultTheme ? { importsDefaultTheme } : {}),
        },
      }),
    );
    return ok ? EXIT_OK : EXIT_PROBLEMS;
  }

  const lines: string[] = [];
  const heading = options.dryRun
    ? "Would write to"
    : writes.length > 0
      ? "Added to"
      : "Nothing to write in";
  lines.push(`${heading} ${dir} (${UI_PACKAGE} ${source.version}):`);
  const width = Math.max(...files.map(({ action }) => action.length));
  const fileWidth = Math.max(...files.map(({ file }) => file.length - dir.length - 1));
  for (const { file, item, action, requested } of files) {
    const why =
      item === "ui.css"
        ? "imports their CSS"
        : requested
          ? ""
          : `needed by ${neededBy(item).join(", ")}`;
    const name = file.slice(dir.length + 1);
    lines.push(`  ${action.padEnd(width)}  ${why ? `${name.padEnd(fileWidth)}  ${why}` : name}`);
  }
  const verb = (past: string, present: string) => (options.dryRun ? present : past);
  const configured = setup.flatMap(({ file, action }) =>
    action === "unchanged"
      ? []
      : file === "package.json"
        ? [
            `${verb("added", "add")} "imports": { "${IMPORTS_KEY}": "${IMPORTS_TARGET}" } to package.json`,
          ]
        : [
            `${action === "created" ? verb("created", "create") : verb("updated", "update")} ${COMPONENTS_JSON} (aliases.ui: "${aliasOf(dir)}")`,
          ],
  );
  if (configured.length > 0) {
    const sentence = `${options.dryRun ? "Would " : ""}${configured.join(" and ")}.`;
    lines.push(`${sentence[0]!.toUpperCase()}${sentence.slice(1)}`);
  }
  for (const { file, item, requested } of kept) {
    lines.push(
      "",
      requested
        ? `Kept ${file}: it differs from ${UI_PACKAGE} ${source.version}'s copy.`
        : `Kept ${file} (needed by ${neededBy(item).join(", ")}): it differs from ${UI_PACKAGE} ${source.version}'s copy, so your edits stay.`,
      `  Replace it: lumiose ui add ${item}${remote ? ` --registry ${remote.url}` : ""} --overwrite`,
    );
  }
  if (!imported) {
    lines.push(
      "",
      `Import the theme once in ${layout ?? "the root layout"}, after "${UI_PACKAGE}/styles.css":`,
      `  import "${uiCssImport}";`,
    );
  }
  if (importsDefaultTheme) {
    lines.push(
      "",
      `${layout} also imports ${UI_PACKAGE}/themes/default.css, which has the same rules.`,
      "Remove it once no page needs it: while it loads, a declaration you delete from a copy still applies.",
    );
  }
  const components = items.filter(
    (item) => named.has(item.name) && item.files.some((file) => file.name.endsWith(".tsx")),
  );
  if (components.length > 0) {
    lines.push("", components.length === 1 ? "Use it:" : "Use them:");
    for (const item of components) {
      const tsx = item.files.find((file) => file.name.endsWith(".tsx"))!.name;
      lines.push(`  import { ${componentExports(item.name)} } from "${aliasOf(dir)}/${tsx}";`);
    }
  }
  options.write(`${lines.join("\n")}\n`);
  return ok ? EXIT_OK : EXIT_PROBLEMS;
}

// --- lumiose ui list --------------------------------------------------------------------------

export interface UiListOptions {
  root: string;
  dir?: string;
  format: OutputFormat;
  write: (text: string) => void;
  writeError: (text: string) => void;
  items?: ThemedItems;
}

type ItemStatus = "installed" | "modified" | "partial" | "missing";

/** `lumiose ui list`: the themed items and whether the app has them; exit 0, or 2 when it cannot run. */
export function uiListCommand(options: UiListOptions): number {
  const command = "ui list";
  let root: string;
  let source: ThemedItems;
  let dir: string;
  try {
    root = projectRoot(options.root);
    source = options.items ?? installedItems(root);
    dir = resolveDir(root, options.dir).dir;
  } catch (error) {
    return failed(options, command, error);
  }
  const items = source.items.map((item) => {
    const contents = item.files.map((file) => ({
      file,
      current: readText(join(root, dir, file.name)),
    }));
    const present = contents.filter(({ current }) => current !== undefined);
    const status: ItemStatus =
      present.length === 0
        ? "missing"
        : present.some(({ file, current }) => current !== file.content)
          ? "modified"
          : present.length < contents.length
            ? "partial"
            : "installed";
    return {
      name: item.name,
      title: item.title,
      description: item.description,
      files: item.files.map((file) => file.name),
      dependencies: item.dependencies,
      status,
    };
  });
  if (options.format === "json") {
    options.write(formatEnvelope(command, true, { version: source.version, dir, items }));
    return EXIT_OK;
  }
  const nameWidth = Math.max(...items.map(({ name }) => name.length));
  const statusWidth = Math.max(...items.map(({ status }) => status.length));
  const lines = [`Themed components in ${UI_PACKAGE} ${source.version}, for ${dir}:`];
  for (const { name, status, description } of items) {
    lines.push(`  ${name.padEnd(nameWidth)}  ${status.padEnd(statusWidth)}  ${description}`);
  }
  lines.push("", "Add them: lumiose ui add <names...> (or --all)");
  options.write(`${lines.join("\n")}\n`);
  return EXIT_OK;
}
