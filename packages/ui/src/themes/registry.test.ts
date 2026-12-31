import { readFileSync } from "node:fs";
import { Ajv } from "ajv";
import { describe, expect, it } from "vitest";
import { registrySnapshot } from "../../scripts/registry.ts";

// Vendored from https://ui.shadcn.com/schema/{registry,registry-item}.json on 2026-12-31
// (shadcn 4.24.1). Resolve the index's external $ref locally, including offline in CI.
function schema(name: string) {
  const path = new URL(`../../scripts/fixtures/shadcn/${name}.json`, import.meta.url);
  // Ajv registers the draft-07 meta-schema under its original http URI.
  return {
    ...JSON.parse(readFileSync(path, "utf8")),
    $schema: "http://json-schema.org/draft-07/schema#",
  };
}

describe("the release registry", () => {
  const result = registrySnapshot("1.2.3");
  const snapshot: Record<string, unknown> = result;
  const index = result["registry.json"];

  it("validates the index and every standalone item against shadcn's schemas", () => {
    const ajv = new Ajv({ strict: false });
    const item = "https://ui.shadcn.com/schema/registry-item.json";
    ajv.addSchema(schema("registry-item"), item);
    const validate = ajv.compile(schema("registry"));
    expect(validate(index), ajv.errorsText(validate.errors)).toBe(true);
    for (const { name } of index.items) {
      expect(ajv.validate(item, snapshot[`${name}.json`]), ajv.errorsText()).toBe(true);
    }
  });

  it("pins the release and inlines only the standalone files, targeting aliases.ui", () => {
    for (const item of index.items) {
      expect(item.dependencies).toContain("@lumiose/ui@1.2.3");
      expect(item.meta.lumiose.ui).toEqual("1.2.3");
      expect(item.files.every((file) => !("content" in file))).toBe(true);
      for (const dependency of item.registryDependencies) {
        expect(snapshot).toHaveProperty([dependency.replace("https://lumiose.dev/r/", "")]);
      }
      const files = item.files.map((file) => {
        expect(file.target).toBe(file.path.replace("themed/", "@ui/"));
        const content = readFileSync(new URL(`../../${file.path}`, import.meta.url), "utf8");
        return { ...file, content };
      });
      expect(snapshot[`${item.name}.json`]).toEqual({ ...item, files });
    }
  });
});
