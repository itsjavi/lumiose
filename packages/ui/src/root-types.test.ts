// Every type a component entry exports is also exported from "@lumiose/ui" (TASK-669), so an app
// can import a part's props or a value type (`FormValues`) from either. The check reads the
// sources: `export type X`, `export interface X` and `export type { A, B as C }`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  exports: Record<string, string | Record<string, string>>;
};

/**
 * Types an entry exports for the package's own modules, not for apps: Menu's contexts, which
 * Context Menu and Menubar share.
 */
const INTERNAL = new Set(["MenuContextValue", "MenubarContextValue"]);

/** The type names a module exports. */
function exportedTypes(source: string): Set<string> {
  const names = new Set<string>();
  for (const [, name] of source.matchAll(/^export\s+(?:type|interface)\s+([A-Za-z_$][\w$]*)/gm)) {
    names.add(name!);
  }
  for (const [, list] of source.matchAll(/^export\s+type\s*\{([^}]*)\}/gm)) {
    for (const item of list!.split(",")) {
      const name = item
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (name) names.add(name);
    }
  }
  return names;
}

const read = (entry: string) => readFileSync(join(root, entry), "utf8");

describe("exportedTypes", () => {
  it("reads declarations and re-export lists", () => {
    const source = [
      "export type A = string;",
      "export interface B {}",
      "export type { C, D as E } from './x.ts';",
      "export { F } from './y.ts';",
    ].join("\n");
    expect([...exportedTypes(source)]).toEqual(["A", "B", "C", "E"]);
  });
});

describe('the "@lumiose/ui" root', () => {
  it("exports every type its component entries export", () => {
    const rootTypes = exportedTypes(read(exports["."] as string));
    // Component entries name their .tsx file; ./elements is a types condition.
    const missing = Object.entries(exports)
      .filter((entry): entry is [string, string] => typeof entry[1] === "string")
      .filter(([key, file]) => key !== "." && file.endsWith(".tsx"))
      .flatMap(([key, file]) =>
        [...exportedTypes(read(file))]
          .filter((name) => !rootTypes.has(name) && !INTERNAL.has(name))
          .map((name) => `${name} (${key})`),
      );
    expect(missing).toEqual([]);
  });
});
