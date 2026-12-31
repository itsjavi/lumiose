// TASK-663. Run with node scripts/check-shadcn.ts after building the native compiler.
// Opt in: packs the workspace, installs an app and downloads the pinned shadcn CLI through npm.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { registrySnapshot } from "../packages/ui/scripts/registry.ts";
import { packAll } from "./pack.ts";

const repo = fileURLToPath(new URL("..", import.meta.url));
const scratch = join(repo, ".local");
mkdirSync(scratch, { recursive: true });
const dir = mkdtempSync(join(scratch, "check-shadcn-"));
const app = join(dir, "app");
const read = (file: string) => readFileSync(join(app, file), "utf8");
const run = (command: string, ...args: string[]) =>
  execFileSync(command, args, { cwd: app, stdio: "inherit", shell: process.platform === "win32" });

async function check() {
  const { packed, failures } = packAll(
    join(dir, "packages"),
    false,
    (name) =>
      [
        "lumiose",
        "@lumiose/ui",
        "@lumiose/cli",
        "@lumiose/vite",
        "@lumiose/adapter-node",
        "@lumiose/compiler",
        `@lumiose/compiler-${process.platform}-${process.arch}`,
      ].includes(name) || name.startsWith(`@lumiose/compiler-${process.platform}-${process.arch}-`),
  );
  assert.deepEqual(failures, []);
  const overrides = Object.fromEntries(packed.map((p) => [p.name, `file:${p.tarball}`]));
  const ui = packed.find((p) => p.name === "@lumiose/ui")!;
  const version = ui.manifest.version;
  execFileSync(
    process.execPath,
    [join(repo, "packages/create/src/bin.ts"), "app", "-t", "static", "--yes"],
    { cwd: dir },
  );
  const manifest = JSON.parse(read("package.json"));
  manifest.dependencies["@lumiose/ui"] = overrides["@lumiose/ui"];
  for (const deps of [manifest.dependencies, manifest.devDependencies]) {
    for (const name of Object.keys(deps)) if (name in overrides) deps[name] = overrides[name];
  }
  delete overrides["@lumiose/ui"];
  writeFileSync(join(app, "package.json"), JSON.stringify({ ...manifest, overrides }, null, 2));
  run("npm", "install", "--no-audit", "--no-fund", "--prefer-offline");
  const bin = join(app, "node_modules/@lumiose/cli/dist/bin.js");
  run(process.execPath, bin, "ui", "add", "tokens");
  const folder = "src/components/ui";
  // Leave the app setup in place but make shadcn fetch and install the shared file too.
  rmSync(join(app, folder, "tokens.css"));
  const css = `${folder}/ui.css`;
  writeFileSync(join(app, css), read(css) + "/* keep my rules */\n");
  const requests: string[] = [];
  const server = createServer((req, res) => {
    const path = req.url!;
    requests.push(path);
    // shadcn invokes npm install even for an installed file: dependency. Resolve the
    // exact pin back to this tarball, including when that version is not on npm yet.
    if (decodeURIComponent(path) === "/@lumiose/ui") {
      const pkg = { ...ui.manifest, dist: { tarball: `${origin}/ui.tgz` } };
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          name: ui.name,
          "dist-tags": { latest: version },
          versions: { [version]: pkg },
        }),
      );
      return;
    }
    if (path === "/ui.tgz") {
      res.end(readFileSync(ui.tarball));
      return;
    }
    const item = files.get(path);
    res.writeHead(item ? 200 : 404, { "Content-Type": "application/json" });
    res.end(JSON.stringify(item));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address === "object");
  const origin = `http://127.0.0.1:${address.port}`;
  writeFileSync(join(app, ".npmrc"), `@lumiose:registry=${origin}/\n`);
  const url = `${origin}/r/`;
  const files = new Map(
    Object.entries(registrySnapshot(version, undefined, url)).map(([name, item]) => [
      `/r/${name}`,
      item,
    ]),
  );
  try {
    const child = spawn("npx", ["--yes", "shadcn@4.24.1", "add", `${url}button.json`, "--yes"], {
      cwd: app,
      stdio: ["ignore", "inherit", "inherit"],
      shell: process.platform === "win32",
      timeout: 120_000,
    });
    const [exit] = await once(child, "exit");
    assert.equal(exit, 0);
  } finally {
    server.close();
  }
  assert(requests.includes("/r/tokens.json"));
  assert.match(read(`${folder}/button.tsx`), /@lumiose\/ui\/button/);
  for (const file of ["tokens.css", "button.css"]) {
    // shadcn strips a leading comment from registry:ui files, including stylesheets.
    const original = readFileSync(join(repo, "packages/ui/themed", file), "utf8");
    assert.equal(read(`${folder}/${file}`), original.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  }
  assert.deepEqual(read(css).match(/@import [^;]+;/g), [
    '@import "./tokens.css";',
    '@import "./button.css";',
  ]);
  assert.match(read(css), /keep my rules/);
  writeFileSync(
    join(app, "src/routes/layout.stsx"),
    'import "@lumiose/ui/styles.css";\nimport "#/components/ui/ui.css";\n' +
      read("src/routes/layout.stsx"),
  );
  const route = join(app, "src/routes/themed");
  mkdirSync(route);
  writeFileSync(
    join(route, "page.tsx"),
    `import { Button } from "#/components/ui/button.tsx";

export default function Themed() {
  return <Button variant="primary">Publish</Button>;
}
`,
  );
  run(process.execPath, bin, "check");
  run(process.execPath, bin, "build");
  const html = read("dist/client/themed/index.html");
  assert.match(
    html,
    /<button[^>]*class="lu-button"[^>]*data-variant="primary"[^>]*>Publish<\/button>/,
  );
  const styles = [...html.matchAll(/href="\/([^"]+\.css)"/g)]
    .map(([, path]) => read(`dist/client/${path}`))
    .join("");
  assert.match(styles, /\.lu-button\[data-variant=/);
  assert.match(styles, /--lu-primary:/);
  console.log(
    "shadcn 4.24.1 installed Button and merged ui.css. Check, build, themed HTML and CSS passed.",
  );
}

try {
  await check();
} finally {
  rmSync(dir, { recursive: true, force: true });
}
