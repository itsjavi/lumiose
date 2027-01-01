import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { registrySnapshot, validateRegistry } from "../../scripts/registry.ts";

describe("the release registry", () => {
  const result = registrySnapshot("1.2.3");
  const snapshot: Record<string, unknown> = result;
  const index = result["registry.json"];

  it("validates the index and every standalone item against shadcn's schemas", () => {
    validateRegistry(result);
    expect(() => validateRegistry({ ...result, "dialog.json": {} })).toThrow("dialog.json");
  });

  it("advertises every Button variant on the parts that accept ButtonVariant", () => {
    const variants = Object.fromEntries(
      index.items.flatMap((item) => Object.entries(item.meta.lumiose.variants ?? {})),
    );
    for (const part of [
      "Button",
      "Dialog.Trigger",
      "Dialog.Close",
      "Popover.Trigger",
      "Popover.Close",
      "Tooltip.Trigger",
      "Menu.Trigger",
      "Toast.Action",
      "Drawer.Trigger",
      "Drawer.Close",
      "Toolbar.Button",
      "FileUpload.Trigger",
      "FileUpload.Clear",
      "Command.Trigger",
    ]) {
      expect(variants[part], part).toEqual(["primary", "secondary", "destructive"]);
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
