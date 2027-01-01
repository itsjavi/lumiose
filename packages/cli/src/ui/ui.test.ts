// `lumiose ui add` and `lumiose ui list` (TASK-663) on temp projects whose node_modules link the
// workspace's @lumiose/ui: the first run's setup (components.json, the `#/*` import, ui.css), reruns,
// edited files kept unless `--overwrite`, `--dry-run`, `--all`, unknown names, misuse and JSON.
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { registrySnapshot } from "../../../ui/scripts/registry.ts";
import { main } from "../main.ts";
import { uiCss } from "./index.ts";
import * as installer from "./theme-install.ts";
import { initial, themeCss, themeLink } from "./theme-model.ts";

const UI = fileURLToPath(new URL("../../../ui/", import.meta.url));
const themed = (name: string) => readFileSync(join(UI, "themed", name), "utf8");
const PACKAGE_JSON = '{\n  "name": "app",\n  "private": true,\n  "type": "module"\n}\n';
const LAYOUT = `import "@lumiose/ui/styles.css";
export default function Layout(props: { children?: JSX.Element }) {
  return <div>{props.children}</div>;
}
`;

const temps: string[] = [];
afterAll(() => {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
});

/** A project with package.json, a root layout and @lumiose/ui linked (unless `ui: false`). */
function project(options: { ui?: boolean; files?: Record<string, string> } = {}): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "lumiose-ui-add-")));
  temps.push(root);
  const files = {
    "package.json": PACKAGE_JSON,
    "src/routes/layout.stsx": LAYOUT,
    ...options.files,
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(join(root, file, ".."), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  if (options.ui !== false) {
    mkdirSync(join(root, "node_modules/@lumiose"), { recursive: true });
    symlinkSync(UI, join(root, "node_modules/@lumiose/ui"), "junction");
  }
  return root;
}

async function run(root: string, ...argv: string[]) {
  let stdout = "";
  let stderr = "";
  const code = await main([...argv, "--root", root], {
    cwd: root,
    write: (text) => void (stdout += text),
    writeError: (text) => void (stderr += text),
    color: false,
  });
  return { code, stdout, stderr };
}

async function runJson(root: string, ...argv: string[]) {
  const result = await run(root, ...argv, "--format", "json");
  return { ...result, json: JSON.parse(result.stdout) };
}

const read = (root: string, file: string) => readFileSync(join(root, file), "utf8");
const uiFiles = (root: string) => readdirSync(join(root, "src/components/ui")).toSorted();

const config = (css: string) =>
  JSON.stringify({ aliases: { ui: "#/components/ui" }, tailwind: { css } });

describe("lumiose ui add", () => {
  it("sets the project up on the first run and copies the items and what they need", async () => {
    const root = project();
    const { code, stdout } = await run(root, "ui", "add", "button", "card");
    expect(code).toBe(0);
    expect(uiFiles(root)).toEqual([
      "button.css",
      "button.tsx",
      "card.css",
      "card.tsx",
      "tokens.css",
      "ui.css",
    ]);
    for (const file of ["button.tsx", "button.css", "card.tsx", "card.css", "tokens.css"]) {
      expect(read(root, `src/components/ui/${file}`), file).toBe(themed(file));
    }
    expect(read(root, "src/components/ui/ui.css")).toMatch(
      /\*\/\n@import "\.\/tokens\.css";\n@import "\.\/button\.css";\n@import "\.\/card\.css";\n$/,
    );
    expect(JSON.parse(read(root, "components.json"))).toMatchObject({
      $schema: "https://ui.shadcn.com/schema.json",
      rsc: false,
      tsx: true,
      tailwind: { css: "src/components/ui/ui.css" },
      aliases: { ui: "#/components/ui", components: "#/components" },
    });
    expect(read(root, "package.json")).toBe(
      '{\n  "name": "app",\n  "private": true,\n  "type": "module",\n  "imports": {\n    "#/*": "./src/*"\n  }\n}\n',
    );
    expect(stdout).toContain("Added to src/components/ui (@lumiose/ui ");
    expect(stdout).toMatch(/created {2}tokens\.css {2}needed by button, card/);
    expect(stdout).toContain(
      'Import the theme once in src/routes/layout.stsx, after "@lumiose/ui/styles.css":\n  import "#/components/ui/ui.css";',
    );
    expect(stdout).toContain('import { Card } from "#/components/ui/card.tsx";');
    // The layout is the user's: the command prints the line and leaves the file alone.
    expect(read(root, "src/routes/layout.stsx")).toBe(LAYOUT);
  });

  it("leaves identical files alone on a second run", async () => {
    const root = project();
    await run(root, "ui", "add", "button");
    const { code, stdout } = await run(root, "ui", "add", "button");
    expect(code).toBe(0);
    expect(stdout).toMatch(/^Nothing to write in src\/components\/ui/);
    expect(stdout).not.toContain("components.json");
    expect(stdout).toMatch(/unchanged {2}button\.css/);
  });

  it("keeps a file that differs: exit 1 for a named item, a note for a dependency", async () => {
    const root = project();
    await run(root, "ui", "add", "button");
    const edited = `${themed("button.css")}/* mine */\n`;
    writeFileSync(join(root, "src/components/ui/button.css"), edited);
    writeFileSync(join(root, "src/components/ui/tokens.css"), "/* my tokens */\n");

    const named = await run(root, "ui", "add", "button");
    expect(named.code).toBe(1);
    expect(named.stdout).toContain(
      "Kept src/components/ui/button.css: it differs from @lumiose/ui",
    );
    expect(named.stdout).toContain("Replace it: lumiose ui add button --overwrite");
    expect(read(root, "src/components/ui/button.css")).toBe(edited);

    const dependency = await run(root, "ui", "add", "card");
    expect(dependency.code).toBe(0);
    expect(dependency.stdout).toContain(
      "Kept src/components/ui/tokens.css (needed by card): it differs from @lumiose/ui",
    );
    expect(read(root, "src/components/ui/card.tsx")).toBe(themed("card.tsx"));

    // --overwrite replaces the named items' files, not the dependencies' edits.
    const overwrite = await run(root, "ui", "add", "button", "--overwrite");
    expect(overwrite.code).toBe(0);
    expect(overwrite.stdout).toMatch(/overwritten {2}button\.css/);
    expect(read(root, "src/components/ui/button.css")).toBe(themed("button.css"));
    expect(read(root, "src/components/ui/tokens.css")).toBe("/* my tokens */\n");
    expect((await run(root, "ui", "add", "tokens", "--overwrite")).code).toBe(0);
    expect(read(root, "src/components/ui/tokens.css")).toBe(themed("tokens.css"));
  });

  it("adds typography to ui.css without a wrapper or a component import", async () => {
    const root = project();
    const { code, stdout } = await run(root, "ui", "add", "typography");
    expect(code).toBe(0);
    expect(uiFiles(root)).toEqual(["tokens.css", "typography.css", "ui.css"]);
    expect(read(root, "src/components/ui/typography.css")).toBe(themed("typography.css"));
    expect(read(root, "src/components/ui/ui.css")).toContain(
      '@import "./tokens.css";\n@import "./typography.css";',
    );
    expect(stdout).toContain('import "#/components/ui/ui.css";');
    expect(stdout).not.toContain("import {");
  });

  it("writes nothing with --dry-run", async () => {
    const root = project();
    const { code, stdout } = await run(root, "ui", "add", "badge", "--dry-run");
    expect(code).toBe(0);
    expect(stdout).toMatch(/^Would write to src\/components\/ui/);
    expect(stdout).toContain('Would create components.json (aliases.ui: "#/components/ui")');
    expect(readdirSync(root).toSorted()).toEqual(["node_modules", "package.json", "src"]);
    expect(readdirSync(join(root, "src"))).toEqual(["routes"]);
    expect(read(root, "package.json")).toBe(PACKAGE_JSON);
  });

  it("adds every item with --all, ui.css in the registry's order", async () => {
    const root = project();
    expect((await run(root, "ui", "add", "badge")).code).toBe(0);
    const { code, json } = await runJson(root, "ui", "add", "--all");
    expect(code).toBe(0);
    const files = registrySnapshot("1.2.3")["registry.json"].items.flatMap((item) =>
      item.files.map(({ path }) => path.replace("themed/", "")),
    );
    expect(json.files.map((file: { file: string }) => file.file)).toEqual(
      [...files, "ui.css"].map((file) => `src/components/ui/${file}`),
    );
    expect(uiFiles(root)).toEqual([...readdirSync(join(UI, "themed")), "ui.css"].toSorted());
    const imports = read(root, "src/components/ui/ui.css").match(/^@import .+$/gm);
    expect(imports).toEqual(
      files.filter((file) => file.endsWith(".css")).map((file) => `@import "./${file}";`),
    );
  });

  it("adds transitive styles once and prints the actual component exports", async () => {
    const root = project();
    const { stdout, code } = await run(
      root,
      "ui",
      "add",
      "context-menu",
      "otp-field",
      "radio-group",
    );
    expect(code).toBe(0);
    expect(stdout).toContain('import { OTPField } from "#/components/ui/otp-field.tsx";');
    expect(stdout).toContain(
      'import { Radio, RadioGroup } from "#/components/ui/radio-group.tsx";',
    );
    expect(stdout).toMatch(/items.css +needed by menu/);
    const css = read(root, "src/components/ui/ui.css");
    expect(css.match(/^@import .+$/gm)).toEqual(
      [
        "tokens",
        "button",
        "items",
        "menu",
        "context-menu",
        "fieldset",
        "checkbox",
        "radio-group",
        "otp-field",
      ].map((name) => `@import "./${name}.css";`),
    );
  });

  it("copies both key hints and the loading, table and form patterns", async () => {
    const root = project();
    const names = ["kbd", "table", "skeleton", "button-group", "label"];
    const { code } = await run(root, "ui", "add", ...names);
    expect(code).toBe(0);
    for (const name of names) {
      for (const file of [name + ".tsx", name + ".css"]) {
        expect(read(root, `src/components/ui/${file}`)).toBe(themed(file));
      }
    }
  });

  it("reports unknown names with the closest ones and writes nothing", async () => {
    const root = project();
    const human = await run(root, "ui", "add", "buton");
    expect(human.code).toBe(1);
    expect(human.stderr).toContain('no themed component "buton". Did you mean "button"?');
    const { code, json } = await runJson(root, "ui", "add", "card", "bagde");
    expect(code).toBe(1);
    expect(json).toMatchObject({
      command: "ui add",
      ok: false,
      unknown: [{ name: "bagde", suggestions: ["badge"] }],
    });
    expect(readdirSync(root)).not.toContain("components.json");
  });

  it("answers in the JSON envelope", async () => {
    const root = project({
      files: {
        "src/routes/layout.stsx": `import "@lumiose/ui/styles.css";\nimport "@lumiose/ui/themes/default.css";\nimport "#/components/ui/ui.css";\n`,
      },
    });
    const { code, json } = await runJson(root, "ui", "add", "card");
    expect(code).toBe(0);
    expect(json).toMatchObject({
      command: "ui add",
      ok: true,
      dryRun: false,
      dir: "src/components/ui",
      setup: [
        { file: "components.json", action: "created" },
        { file: "package.json", action: "updated" },
      ],
      layout: {
        file: "src/routes/layout.stsx",
        imported: true,
        import: 'import "#/components/ui/ui.css";',
        importsDefaultTheme: true,
      },
    });
    expect(json.files[0]).toEqual({
      file: "src/components/ui/tokens.css",
      item: "tokens",
      action: "created",
      requested: false,
    });
    const human = await run(root, "ui", "add", "button");
    expect(human.stdout).not.toContain("Import the theme once");
    expect(human.stdout).toContain("also imports @lumiose/ui/themes/default.css");
  });

  it("remembers --dir in components.json and refuses one outside src/", async () => {
    const root = project();
    expect((await run(root, "ui", "add", "badge", "--dir", "src/ui")).code).toBe(0);
    expect(JSON.parse(read(root, "components.json"))).toMatchObject({
      aliases: { ui: "#/ui" },
      tailwind: { css: "src/ui/ui.css" },
    });
    const { stdout } = await run(root, "ui", "add", "card");
    expect(stdout).toContain("Added to src/ui");
    expect(stdout).toContain('import "#/ui/ui.css";');
    // Card comes before Badge in the registry, so its import goes before the existing one.
    expect(read(root, "src/ui/ui.css")).toMatch(/card\.css";\n@import "\.\/badge\.css";\n$/);

    const outside = await runJson(root, "ui", "add", "card", "--dir", "lib/ui");
    expect(outside.code).toBe(2);
    expect(outside.json.failure.message).toBe("--dir lib/ui is not inside src/.");
  });

  it("points shadcn at ui.css on migration and directory changes, preserving custom CSS paths", async () => {
    const root = project({ files: { "components.json": config("") } });
    const path = () => JSON.parse(read(root, "components.json")).tailwind.css;
    await run(root, "ui", "add", "tokens");
    expect(path()).toBe("src/components/ui/ui.css");
    await run(root, "ui", "add", "button", "--dir", "src/ui");
    expect(path()).toBe("src/ui/ui.css");
    writeFileSync(join(root, "components.json"), config("src/styles.css"));
    await run(root, "ui", "add", "badge", "--dir", "src/ui");
    expect(path()).toBe("src/styles.css");
  });

  it("stops when #/* maps elsewhere or @lumiose/ui is missing", async () => {
    const taken = project({
      files: { "package.json": '{ "name": "app", "imports": { "#/*": "./app/*" } }\n' },
    });
    const conflict = await runJson(taken, "ui", "add", "button");
    expect(conflict.code).toBe(2);
    expect(conflict.json.failure.message).toContain('maps "#/*" to "./app/*"');
    expect(readdirSync(taken)).not.toContain("components.json");

    const missing = await run(project({ ui: false }), "ui", "add", "button");
    expect(missing.code).toBe(2);
    expect(missing.stderr).toContain("@lumiose/ui is not installed.");
  });

  it("rejects misuse with exit 2", async () => {
    const root = project();
    expect((await run(root, "ui", "add")).code).toBe(2);
    expect((await run(root, "ui", "add", "button", "--all")).code).toBe(2);
    expect((await run(root, "ui", "list", "--registry", "https://example.org/r/")).code).toBe(2);
    expect((await run(root, "ui", "list", "--overwrite")).code).toBe(2);
    expect((await run(root, "ui", "list", "button")).code).toBe(2);
    expect((await run(root, "check", "--all")).code).toBe(2);
    const typo = await runJson(root, "ui", "lsit");
    expect(typo.code).toBe(2);
    expect(typo.json).toMatchObject({ command: "ui", ok: false, suggestions: ["list"] });
  });
});

describe("lumiose ui list", () => {
  it("lists the items and whether the app has them", async () => {
    const root = project();
    await run(root, "ui", "add", "button");
    writeFileSync(join(root, "src/components/ui/button.css"), "/* mine */\n");
    const { code, json } = await runJson(root, "ui", "list");
    expect(code).toBe(0);
    expect(json).toMatchObject({ command: "ui list", ok: true, dir: "src/components/ui" });
    expect(json.items.map((item: { name: string }) => item.name)).toEqual(
      registrySnapshot("1.2.3")["registry.json"].items.map((item) => item.name),
    );
    expect(json.items).toContainEqual(
      expect.objectContaining({ name: "tokens", status: "installed" }),
    );
    expect(json.items).toContainEqual(
      expect.objectContaining({
        name: "button",
        status: "modified",
        files: ["button.tsx", "button.css"],
        dependencies: ["tokens"],
      }),
    );
    expect(
      json.items.map(({ name, status }: { name: string; status: string }) => [name, status]),
    ).toEqual(
      registrySnapshot("1.2.3")["registry.json"].items.map(({ name }) => [
        name,
        name === "tokens" ? "installed" : name === "button" ? "modified" : "missing",
      ]),
    );
    expect(json.items[1]).toMatchObject({
      files: ["button.tsx", "button.css"],
      dependencies: ["tokens"],
    });
    expect((await run(root, "ui", "list")).stdout).toMatch(/^ {2}card +missing +A surface/m);
  });
});

describe("ui.css", () => {
  const order = ["tokens.css", "button.css", "card.css", "badge.css"];

  it("gains the missing imports in the registry's order and keeps the app's own lines", () => {
    const current =
      '/* mine */\n@import "./tokens.css";\n@import "./badge.css";\n@import "./extra.css";\n';
    expect(uiCss(current, ["button.css", "card.css"], order)).toBe(
      '/* mine */\n@import "./tokens.css";\n@import "./button.css";\n@import "./card.css";\n@import "./badge.css";\n@import "./extra.css";\n',
    );
    expect(uiCss(current, ["tokens.css"], order)).toBe(current);
    expect(uiCss("", ["card.css"], order)).toBe('@import "./card.css";\n');
  });
});

describe("lumiose ui add --registry", () => {
  const base = "https://example.org/r/";
  function serve() {
    const files: Record<string, unknown> = registrySnapshot("1.2.3", UI, base);
    const requests: string[] = [];
    vi.stubGlobal("fetch", async (url: URL) => {
      requests.push(url.href);
      const data = files[url.href.slice(base.length)];
      return data === undefined ? new Response(null, { status: 404 }) : Response.json(data);
    });
    return { files, requests };
  }
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads just the selected files and shared dependencies, in index order", async () => {
    const root = project({ ui: false });
    const { requests } = serve();
    const result = await runJson(
      root,
      "ui",
      "add",
      "card",
      "button",
      "--registry",
      base.slice(0, -1),
    );
    expect(result.code).toBe(0);
    expect(result.json.version).toBe("1.2.3");
    expect(requests).toEqual(
      ["registry", "tokens", "button", "card"].map((n) => `${base}${n}.json`),
    );
    expect(read(root, "src/components/ui/button.tsx")).toBe(themed("button.tsx"));
    expect(read(root, "src/components/ui/ui.css")).toContain(
      '@import "./button.css";\n@import "./card.css";',
    );
  });

  it("supports an explicit index URL, --all and --dry-run, and suggests names from the index", async () => {
    const root = project();
    const { requests } = serve();
    const url = `${base}registry.json`;
    const typo = await runJson(root, "ui", "add", "buton", "--registry", url);
    expect(typo.code).toBe(1);
    expect(typo.json.unknown[0].suggestions).toContain("button");
    expect(requests).toEqual([url]);
    const result = await runJson(root, "ui", "add", "--all", "--dry-run", "--registry", url);
    expect(result.code).toBe(0);
    expect(result.json.files).toContainEqual(expect.objectContaining({ item: "badge" }));
    expect(readdirSync(root)).not.toContain("components.json");
  });

  it("fails before writing on missing files, inconsistent snapshots and unsafe paths", async () => {
    const root = project();
    const { files } = serve();
    const add = () => runJson(root, "ui", "add", "button", "--registry", base);
    const button = files["button.json"] as Record<string, unknown>;
    delete files["button.json"];
    expect((await add()).json.failure.message).toContain("HTTP 404");
    files["button.json"] = { ...button, meta: { lumiose: { ui: "1.2.4" } } };
    expect((await add()).json.failure.message).toContain("does not match");
    for (const path of ["../outside.tsx", "dir\\outside.css", "ui.css", "package.json"]) {
      files["button.json"] = { ...button, files: [{ path, content: "x" }] };
      expect((await add()).code).toBe(2);
    }
    files["registry.json"] = { items: [] };
    expect((await add()).json.failure.message).toContain("No themed components");
    expect((await run(root, "ui", "add", "button", "--registry", "file:///")).code).toBe(2);
    expect(read(root, "package.json")).toBe(PACKAGE_JSON);
    expect(readdirSync(root)).not.toContain("components.json");
    expect(readdirSync(join(root, "src"))).toEqual(["routes"]);
  });
});

describe("lumiose ui theme", () => {
  const editor = "https://lumiose.dev/ui/theme-editor/";
  const link = themeLink(initial(), editor);
  const css = "src/ui-theme.css";
  const entry = "src/routes/layout.stsx";
  const manifest = JSON.stringify({ dependencies: { "@lumiose/ui": "^0.4.0" } });
  afterEach(() => vi.restoreAllMocks());

  it("documents the command and rejects missing, extra and unsupported arguments", async () => {
    const root = project();
    expect((await runJson(root, "ui", "--help")).json.examples).toContain(
      "lumiose ui theme '<link>'",
    );
    for (const args of [
      [],
      [link, link],
      ["bad"],
      [link, "--overwrite"],
      [link, "--dir", "src/ui"],
      [link.replace("#v1=", "#v9=")],
    ]) {
      const result = await runJson(root, "ui", "theme", ...args);
      expect(result.code).toBe(2);
      expect(result.json.ok).toBe(false);
      expect(result.json.failure.message).toBeTruthy();
    }
    expect(read(root, entry)).toBe(LAYOUT);
    expect(existsSync(join(root, css))).toBe(false);
  });

  it("installs missing UI and fonts once, importing the bundled theme in order", async () => {
    const model = { ...initial(), body: "Inter", heading: "Inter", density: "Spacious" } as const;
    const url = themeLink(model, editor);
    const plain = '// Example: import "@lumiose/ui/styles.css";\nexport default () => <main />;\n';
    const root = project({ ui: false, files: { [entry]: plain, "pnpm-lock.yaml": "" } });
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {
      mkdirSync(join(root, "node_modules/@lumiose"), { recursive: true });
      symlinkSync(UI, join(root, "node_modules/@lumiose/ui"), "junction");
      mkdirSync(join(root, "node_modules/@fontsource-variable/inter"), { recursive: true });
      writeFileSync(join(root, "node_modules/@fontsource-variable/inter/package.json"), "{}");
      writeFileSync(
        join(root, "package.json"),
        JSON.stringify({
          dependencies: { "@lumiose/ui": "*", "@fontsource-variable/inter": "*" },
        }),
      );
    });
    const result = await runJson(root, "ui", "theme", url);
    expect(result.json).toMatchObject({
      command: "ui theme",
      ok: true,
      added: ["@lumiose/ui", "@fontsource-variable/inter"],
    });
    expect(install).toHaveBeenCalledWith(root, "pnpm", [
      "@lumiose/ui@^0.5.0",
      "@fontsource-variable/inter",
    ]);
    expect(read(root, css)).toBe(themeCss(model));
    expect(read(root, entry)).toContain(`import "@lumiose/ui/styles.css";
import "@lumiose/ui/themes/default.css";
import "../ui-theme.css";
export default`);
    const times = () =>
      [entry, css, "package.json"].map(
        (file) => statSync(join(root, file), { bigint: true }).mtimeNs,
      );
    const before = times();
    expect((await run(root, "ui", "theme", url)).stdout).toContain("unchanged  src/ui-theme.css");
    expect(times()).toEqual(before);
    expect(install).toHaveBeenCalledTimes(1);
  });

  it("keeps a bundled import and updates only a pristine generated stylesheet", async () => {
    const layout = LAYOUT.replace(
      "export default",
      "import '@lumiose/ui/themes/default.css'\r\nexport default",
    );
    const root = project({ files: { "package.json": manifest, [entry]: layout } });
    expect((await run(root, "ui", "theme", link)).code).toBe(0);
    const before = read(root, entry);
    expect(before).toContain('default.css\'\r\nimport "../ui-theme.css";');
    const mono = initial(true);
    expect((await run(root, "ui", "theme", themeLink(mono, editor))).code).toBe(0);
    expect(read(root, entry)).toBe(before);
    expect(read(root, css)).toBe(themeCss(mono));
    writeFileSync(join(root, css), themeCss(mono) + "/* edited */");
    const result = await run(root, "ui", "theme", link);
    expect(result.code).toBe(2);
    expect(result.stderr).toContain(
      "src/ui-theme.css has local edits. Move it aside or merge the new theme manually.",
    );
    expect(read(root, css)).toContain("/* edited */");
  });

  it("preserves older copies and token overrides in a custom directory through ui add", async () => {
    const layout = LAYOUT.replace("export default", 'import "#/kit/ui.css";\nexport default');
    const root = project({ files: { [entry]: layout, "package.json": manifest } });
    expect((await run(root, "ui", "add", "button", "--dir", "src/kit")).code).toBe(0);
    const local = {
      "src/kit/button.css": ".lu-button { color: red }",
      "src/kit/tokens.css": ":root { --lu-primary: blue }",
    };
    for (const [file, text] of Object.entries(local)) writeFileSync(join(root, file), text);
    const ui = read(root, "src/kit/ui.css");
    expect((await run(root, "ui", "theme", link)).code).toBe(0);
    expect(read(root, "src/kit/ui.css")).toBe(ui);
    expect(read(root, entry)).toContain('import "#/kit/ui.css";\nimport "../ui-theme.css";');
    expect((await run(root, "ui", "add", "dialog")).code).toBe(0);
    expect(read(root, "src/kit/ui.css")).toContain("dialog.css");
    for (const [file, text] of Object.entries(local)) expect(read(root, file)).toBe(text);
    expect(read(root, css)).toBe(themeCss(initial()));
  });

  it("stops on unsafe paths, ambiguous layouts and incompatible UI before installing", async () => {
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {});
    for (const files of [
      { "src/routes/layout.tsx": LAYOUT },
      { [entry]: 'import "../ui-theme.css";\n' + LAYOUT },
      { [entry]: "import '@lumiose/ui/styles.css';\n" + LAYOUT },
      { "components.json": JSON.stringify({ aliases: { ui: "#/kit/../../outside" } }) },
      { "src/ui-theme.css/keep": "mine" },
      { "node_modules/@lumiose/ui/package.json": '{"version":"0.2.0"}' },
    ] as Record<string, string>[]) {
      const root = project({ ui: false, files });
      const result = await runJson(root, "ui", "theme", link);
      expect(result.code, result.stdout).toBe(2);
      expect(result.json.failure.message).toBeTruthy();
      expect(read(root, entry)).toBe(files[entry] ?? LAYOUT);
      expect(read(root, "package.json")).toBe(PACKAGE_JSON);
    }
    const root = project({ ui: false });
    symlinkSync(join(root, "missing"), join(root, css), "file");
    expect((await run(root, "ui", "theme", link)).code).toBe(2);
    expect(existsSync(join(root, "missing"))).toBe(false);
    expect(install).not.toHaveBeenCalled();
  });

  it.each(["0.4.0", "^0.3.0", "^0.4.0", "^0.4.1", "*", "workspace:*", "0.4.0 || ^0.5.0"])(
    "keeps a clean checkout intact when UI %s could lack theme support",
    async (spec) => {
      const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {});
      const pkg = JSON.stringify({ dependencies: { "@lumiose/ui": spec } });
      const root = project({
        ui: false,
        files: { "package.json": pkg, "package-lock.json": "{}" },
      });
      const url = themeLink({ ...initial(), body: "Inter" }, editor);
      const result = await runJson(root, "ui", "theme", url);
      expect(result.code).toBe(2);
      expect(result.json.failure.message).toContain("@lumiose/ui");
      expect(result.json.failure.help).toBeTruthy();
      expect(install).not.toHaveBeenCalled();
      expect(read(root, "package.json")).toBe(pkg);
      expect(read(root, "package-lock.json")).toBe("{}");
      expect(read(root, entry)).toBe(LAYOUT);
      expect(existsSync(join(root, css))).toBe(false);
    },
  );

  it("does not mistake a hoisted UI for the older version a nested app requires", async () => {
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {});
    const pkg = JSON.stringify({ dependencies: { "@lumiose/ui": "0.3.0" } });
    const root = project({ files: { "app/package.json": pkg, ["app/" + entry]: LAYOUT } });
    const app = join(root, "app");
    const url = themeLink({ ...initial(), body: "Inter" }, editor);
    expect((await runJson(app, "ui", "theme", url)).code).toBe(2);
    expect(install).not.toHaveBeenCalled();
    expect(read(app, "package.json")).toBe(pkg);
    expect(read(app, entry)).toBe(LAYOUT);
    expect(existsSync(join(app, css))).toBe(false);
  });

  it("installs a compatible declaration in a clean checkout without replacing its range", async () => {
    const pkg = JSON.stringify({ devDependencies: { "@lumiose/ui": "^0.5.0" } });
    const root = project({ ui: false, files: { "package.json": pkg } });
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {
      mkdirSync(join(root, "node_modules/@lumiose"), { recursive: true });
      symlinkSync(UI, join(root, "node_modules/@lumiose/ui"), "junction");
    });
    expect((await runJson(root, "ui", "theme", link)).code).toBe(0);
    expect(install).toHaveBeenCalledWith(root, "npm", []);
    expect(read(root, "package.json")).toBe(pkg);
    expect(read(root, css)).toBe(themeCss(initial()));
  });

  it("honours a shared pnpm workspace and won't overwrite edits made during installation", async () => {
    const root = project({
      ui: false,
      files: {
        "pnpm-workspace.yaml": "packages: [app]",
        "app/package.json": PACKAGE_JSON,
        ["app/" + entry]: LAYOUT,
      },
    });
    const app = join(root, "app");
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {
      mkdirSync(join(app, "node_modules/@lumiose"), { recursive: true });
      symlinkSync(UI, join(app, "node_modules/@lumiose/ui"), "junction");
      writeFileSync(join(app, entry), "// edited while installing");
    });
    const result = await runJson(app, "ui", "theme", link);
    expect(install).toHaveBeenCalledWith(app, "pnpm", ["@lumiose/ui@^0.5.0"]);
    expect(result.json.failure.message).toContain("changed during installation");
    expect(read(app, entry)).toBe("// edited while installing");
    expect(existsSync(join(app, css))).toBe(false);
  });

  it("prefers the nearest workspace lockfile to an outer pnpm checkout", async () => {
    const root = project({
      ui: false,
      files: {
        "pnpm-workspace.yaml": "packages: [examples/*]",
        "sample/package.json": JSON.stringify({ workspaces: ["app"] }),
        "sample/package-lock.json": "{}",
        "sample/app/package.json": PACKAGE_JSON,
        ["sample/app/" + entry]: LAYOUT,
      },
    });
    const app = join(root, "sample/app");
    const install = vi.spyOn(installer, "installDependencies").mockImplementation(() => {
      mkdirSync(join(app, "node_modules/@lumiose"), { recursive: true });
      symlinkSync(UI, join(app, "node_modules/@lumiose/ui"), "junction");
    });
    expect((await runJson(app, "ui", "theme", link)).code).toBe(0);
    expect(install).toHaveBeenCalledWith(app, "npm", ["@lumiose/ui@^0.5.0"]);
  });

  it("keeps app sources intact when the package manager fails", async () => {
    const root = project({ ui: false });
    vi.stubEnv("PATH", "");
    try {
      const result = await runJson(root, "ui", "theme", link);
      expect(result.code).toBe(2);
      expect(result.json.failure.message).toContain("npm install @lumiose/ui@^0.5.0");
    } finally {
      vi.unstubAllEnvs();
    }
    expect(read(root, entry)).toBe(LAYOUT);
    expect(existsSync(join(root, css))).toBe(false);
  });
});
