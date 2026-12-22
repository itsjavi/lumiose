import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { resolveTypeScript } from "./typescript.ts";

let root: string | undefined;

afterEach(() => {
  if (root !== undefined) rmSync(root, { recursive: true, force: true });
  root = undefined;
});

/** A project with a `typescript` package whose `lib/getExePath.js` is `code`. */
function project(version: string, code: string): string {
  root = mkdtempSync(join(tmpdir(), "lumiose-ls-typescript-"));
  const lib = join(root, "node_modules/typescript/lib");
  mkdirSync(lib, { recursive: true });
  writeFileSync(join(root, "package.json"), "{}");
  writeFileSync(
    join(lib, "../package.json"),
    JSON.stringify({ name: "typescript", version, type: "module" }),
  );
  writeFileSync(join(lib, "getExePath.js"), code);
  return root;
}

describe("resolveTypeScript()", () => {
  it("finds the binary of TypeScript 7.0, whose getExePath() takes no argument", async () => {
    const dir = project("7.0.2", `export default function getExePath() { return "/bin/tsc"; }`);
    expect(await resolveTypeScript(dir)).toEqual({ path: "/bin/tsc", version: "7.0.2" });
  });

  it("finds the binary of TypeScript 7.1, whose getExePath() takes the Node modules it uses", async () => {
    const dir = project(
      "7.1.2",
      `export default function getExePath({ fs, module, path, url }) {
  const file = path.join(path.dirname(url.fileURLToPath(import.meta.url)), "../package.json");
  module.createRequire(import.meta.url);
  return "/bin/" + JSON.parse(fs.readFileSync(file, "utf8")).name;
}
`,
    );
    expect(await resolveTypeScript(dir)).toEqual({ path: "/bin/typescript", version: "7.1.2" });
  });
});
