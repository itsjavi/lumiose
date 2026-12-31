// The `lu-*` tags are an implementation detail (decision-94, TASK-664): importing "@lumiose/ui"
// adds none to JSX, so none shows in an app's autocomplete, and only the opt-in
// "@lumiose/ui/elements" entry types them. The package's own tsconfig includes elements.d.ts, so it
// cannot check this: each fixture in src/test/app-types is type-checked as an app's program is,
// its own file plus what that file imports.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const fixtures = fileURLToPath(new URL("./test/app-types/", import.meta.url));
const tsc = join(
  dirname(createRequire(import.meta.url).resolve("typescript/package.json")),
  "bin/tsc",
);

/** Type-checks a fixture project and returns tsc's report, empty when it passes. */
function check(project: string): string {
  try {
    execFileSync(process.execPath, [tsc, "-p", join(fixtures, project)], { encoding: "utf8" });
    return "";
  } catch (error) {
    return String((error as { stdout?: string }).stdout ?? error);
  }
}

describe("the lu-* elements", () => {
  it("are not added by importing @lumiose/ui, whose sources type-check without them", () => {
    expect(check("tsconfig.app.json")).toBe("");
  }, 120_000);

  it("are typed by the opt-in @lumiose/ui/elements entry", () => {
    expect(check("tsconfig.elements.json")).toBe("");
  }, 120_000);

  it("export DOM types and event maps to scripts without JSX", () => {
    expect(check("tsconfig.dom.json")).toBe("");
  }, 120_000);
});
