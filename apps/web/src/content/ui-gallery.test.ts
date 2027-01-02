// The /ui gallery and the component page layout (TASK-614): every component @lumiose/ui exports has
// a cell with a live demo, and every component page yields its usage and props.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findUiPage, uiPages } from "./docs.ts";
import {
  componentLayout,
  exampleName,
  firstDemo,
  galleryCategories,
  isComponentPage,
  pageExamples,
  uiGallery,
} from "./ui-gallery.ts";

/** The component entries of @lumiose/ui (`@lumiose/ui/dialog`): its exports that are modules. */
function componentEntries(): string[] {
  const manifest: unknown = JSON.parse(
    readFileSync(new URL("../../../../packages/ui/package.json", import.meta.url), "utf8"),
  );
  if (typeof manifest !== "object" || manifest === null || !("exports" in manifest)) return [];
  return Object.keys(manifest.exports ?? {})
    .filter((entry) => /^\.\/[a-z-]+$/.test(entry))
    .map((entry) => entry.slice(2));
}

const componentCells = () => uiGallery().filter(({ page }) => isComponentPage(page));

describe("the /ui gallery", () => {
  const cells = uiGallery();
  const paths = componentCells().map((cell) => cell.page.path);

  it("has a cell for every component @lumiose/ui exports", () => {
    // Not components: the virtualizer is the headless primitive under the three virtual
    // components, testing holds the Playwright helpers for apps (TASK-676), and elements the
    // types of the custom elements (TASK-664).
    const entries = componentEntries().filter(
      (entry) => entry !== "virtualizer" && entry !== "testing" && entry !== "elements",
    );
    expect(entries.length).toBeGreaterThan(30);
    expect(entries.filter((entry) => !paths.includes(entry))).toEqual([]);
    // …and for every page of the Components section, in its order.
    expect(paths).toEqual(
      uiPages()
        .filter(isComponentPage)
        .map((page) => page.path),
    );
    expect(paths).toContain("virtual-list");
    expect(paths).not.toContain("installation");
  });

  it("links Empty to the live example in the themed guide", () => {
    const cell = cells.find(({ page }) => page.label === "Empty")!;
    expect(cell.page.url).toBe(findUiPage("themed-components")!.url + "#empty");
    expect(pageExamples(cell.page)).toContainEqual({ label: "Empty", id: cell.demo.id });
  });

  it("runs the first live demo of each page, once", () => {
    for (const cell of componentCells()) {
      expect(cell.demo).toEqual(firstDemo(cell.page));
      expect(cell.demo.id.startsWith(`${cell.page.path}-`), cell.demo.id).toBe(true);
    }
    expect(new Set(cells.map((cell) => cell.demo.id)).size).toBe(cells.length);
    expect(cells.find((cell) => cell.page.path === "dialog")!.demo).toEqual({
      id: "dialog-1",
      island: false,
    });
  });

  it("groups every component into a category whose counts sum to the gallery", () => {
    const categories = galleryCategories(cells);
    expect(categories.length).toBeGreaterThan(2);
    expect(categories.reduce((sum, entry) => sum + entry.count, 0)).toBe(cells.length);
  });
});

describe("a component page's layout", () => {
  it("pairs usage with the props of the first part", () => {
    const tabs = componentLayout(findUiPage("tabs")!);
    expect(tabs.demo?.id).toBe("tabs-1");
    expect(tabs.usage).toContain('import { Tabs } from "#/components/ui/tabs.tsx";');
    expect(tabs.usage).toContain("<Tabs.Root>\n  <Tabs.List>");
    expect(tabs.props?.part).toBe("Tabs.Root");
    expect(tabs.props?.html).toContain("<code>defaultValue</code>");
    expect(tabs.props?.html).not.toContain("activateOnFocus");
  });

  it("uses the installed files for every themed Anatomy and preserves Headless", () => {
    for (const { page } of componentCells()) {
      const { usage, afterUsage } = componentLayout(page);
      const headless = afterUsage.find((block) => block.kind === "code" && block.lang === "ts");
      if (headless?.kind !== "code") throw new Error(page.path + ": missing Headless import");
      expect(headless.code, page.path).toContain('from "@lumiose/ui"');
      const imports = usage.split("\n\n")[0]!;
      const file = new URL(`../../../../packages/ui/themed/${page.path}.tsx`, import.meta.url);
      if (!existsSync(file)) {
        expect(imports, page.path).toBe(headless.code.trim());
        continue;
      }
      expect(imports, page.path).toContain(`from "#/components/ui/${page.path}.tsx"`);
      expect(imports, page.path).not.toContain("@lumiose/ui");
      const names = imports.split("\n").flatMap((line) => {
        const match = /^import \{ ([\w, ]+) \} from "#\/components\/ui\/[\w-]+\.tsx";$/.exec(line);
        expect(match, page.path).not.toBeNull();
        return match![1]!.split(", ");
      });
      const tags = new Set(Array.from(usage.matchAll(/<([A-Z]\w*)/g), (match) => match[1]!));
      expect(names.toSorted(), page.path).toEqual([...tags].toSorted());
    }
  });

  it("groups exports by installed file even when the snippet uses several components", () => {
    expect(componentLayout(findUiPage("radio-group")!).usage.split("\n\n")[0]).toBe(
      'import { Fieldset } from "#/components/ui/fieldset.tsx";\n' +
        'import { Radio, RadioGroup } from "#/components/ui/radio-group.tsx";',
    );
    expect(componentLayout(findUiPage("input-group")!).usage.split("\n\n")[0]).toBe(
      'import { Input } from "#/components/ui/input.tsx";\n' +
        'import { InputGroup } from "#/components/ui/input-group.tsx";',
    );
  });

  it("keeps the examples before usage and the Headless import after it", () => {
    const page = findUiPage("tabs")!;
    const { beforeUsage, afterUsage } = componentLayout(page);
    const blocks = [...beforeUsage, ...afterUsage];
    expect(page.blocks.length - blocks.length).toBe(1);
    expect(beforeUsage.filter((block) => block.kind === "code" && block.demo)).toHaveLength(3);
    expect(
      afterUsage.some(
        (block) =>
          block.kind === "code" && block.code.includes('import { Tabs } from "@lumiose/ui"'),
      ),
    ).toBe(true);
    expect(blocks.every((block) => page.blocks.includes(block))).toBe(true);
    const html = blocks.flatMap((block) => (block.kind === "html" ? [block.html] : [])).join("");
    for (const heading of page.headings) expect(html).toContain(`id="${heading.id}"`);
  });

  it("finds usage and props on every component page", () => {
    const missing = componentCells().flatMap(({ page }) => {
      const layout = componentLayout(page);
      return layout.usage === undefined || layout.props === undefined || layout.demo === undefined
        ? [page.path]
        : [];
    });
    expect(missing).toEqual([]);
  });
});

describe("a component page's examples (TASK-672)", () => {
  it("names an example by its component, in words", () => {
    expect(exampleName("export function DeleteProject() {}")).toBe("Delete project");
    expect(exampleName('import x from "y";\n\nexport function OTPField() {}')).toBe("OTP field");
    expect(exampleName("export const SignUpForm = () => null;")).toBe("Sign up form");
    expect(exampleName("export function Basic2() {}")).toBe("Basic2");
    expect(exampleName("const x = 1;")).toBeUndefined();
  });

  it("lists every live example of a page in order, with the top one's code", () => {
    const page = findUiPage("dialog")!;
    expect(pageExamples(page)).toEqual([
      { id: "dialog-1", label: "Delete project" },
      { id: "dialog-2", label: "Edit profile" },
    ]);
    const { beforeUsage } = componentLayout(page);
    const first = beforeUsage.find((block) => block.kind === "code" && block.demo);
    expect(first).toMatchObject({
      lang: "tsx",
      code: expect.stringContaining("#/components/ui/dialog.tsx"),
    });
  });

  it("names each example of every component page, without repeating a name on a page", () => {
    for (const { page } of componentCells()) {
      const examples = pageExamples(page);
      expect(examples.length, page.path).toBeGreaterThan(0);
      expect(examples[0]!.id, page.path).toBe(firstDemo(page)!.id);
      const labels = examples.map((example) => example.label);
      expect(new Set(labels).size, `${page.path}: ${labels.join(", ")}`).toBe(labels.length);
      for (const label of labels) expect(label, page.path).not.toMatch(/^Example \d+$/);
    }
  });
});
