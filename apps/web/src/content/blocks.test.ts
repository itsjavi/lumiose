import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { blocks } from "./blocks.ts";
import { uiGallery } from "./ui-gallery.ts";

it("includes typography once for component fonts as well as explicit prose classes", () => {
  for (const block of blocks) {
    expect(
      block.components.filter((name) => name === "typography"),
      block.slug,
    ).toHaveLength(1);
  }
});

it("shows the running files with only the local UI imports adapted for copying", () => {
  for (const block of blocks) {
    const files = new Map(block.files.map(({ filename, code }) => [filename, code]));
    const entry = files.get(block.slug + ".tsx")!;
    expect(entry).toContain("export function " + block.name + "(");
    for (const [filename, code] of files) {
      const original = readFileSync(new URL("../ui-blocks/" + filename, import.meta.url), "utf8");
      expect(code).toEqual(original.replaceAll("../../../../packages/ui/themed/", "./ui/"));
      expect(code).not.toContain("packages/ui");
    }
    for (const match of entry.matchAll(
      /import (?:\w+ from )?["']\.\/([\w-]+\.(?:css|js))(?:\?raw)?["']/g,
    ))
      expect([...files.keys()]).toContain(match[1]!);
  }
});

it("uses at least four fifths of the gallery primitives in the working examples", () => {
  const gallery = uiGallery().map((cell) => cell.page.path);
  const used = new Set<string>();
  for (const block of blocks) {
    const code = block.files[0]!.code;
    for (const match of code.matchAll(
      /import \{ ([\w, ]+) \} from ["'](?:\.\/ui\/|@lumiose\/ui\/)([\w-]+)(?:\.tsx)?["']/g,
    )) {
      const [, binding, name] = match;
      for (const tag of binding!.split(", "))
        expect(code).toMatch(new RegExp("<" + tag + "[.\\s/>]"));
      if (gallery.includes(name!)) used.add(name!);
    }
  }
  expect(used.size).toBeGreaterThanOrEqual(Math.ceil(gallery.length * 0.8));
});
