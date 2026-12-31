// themes/default.css is generated from themed/ and default.rest.css (TASK-663, scripts/theme.ts):
// the committed file is current (`theme:check`), and splitting it into themed files changed no rule.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  cssRules,
  cssRulesHash,
  DEFAULT_THEME_FILE,
  generateDefaultTheme,
  REST_FILE,
  THEMED_DIR,
} from "../../scripts/theme.ts";

const css = readFileSync(DEFAULT_THEME_FILE, "utf8");

// cssRulesHash of default.css before it was split (commit 9668ef47, with TASK-665's selector
// renames and TASK-695's AngleSlider readout since): the same rules, in the same order in each
// layer and at-rule. A deliberate change to the theme's rules updates it:
// `node packages/ui/scripts/theme.ts --rules-hash packages/ui/src/themes/default.css`.
const RULES = "78c67094be9cfde6cee4635fbae73ed32527b83ebfc11ca7b6eec46d437b6d3f";

describe("themes/default.css", () => {
  it("is current: run `pnpm --filter @lumiose/ui theme:gen`", () => {
    expect(css === generateDefaultTheme(), "src/themes/default.css is out of date").toBe(true);
  });

  it("has the rules it had before it was split into themed/", () => {
    expect(cssRulesHash(css)).toBe(RULES);
  });

  it("keeps the palette in its first :root block, where the site reads the swatches", () => {
    // apps/web/src/content/ui-theme.ts and packages/ui/DESIGN.md section 1.
    const root = /:root\s*\{([^}]*)\}/.exec(css.replace(/\/\*[\s\S]*?\*\//g, ""))?.[1] ?? "";
    expect(root).toContain("--lu-background: light-dark(#fff, #000);");
    expect(root).toContain("--lu-ring:");
    expect(root).not.toContain("--lu-icon-");
  });
});

describe("cssRules", () => {
  it("lists rules with their at-rules, without comments or whitespace differences", () => {
    expect(
      cssRules(`@layer a, b; /* note */
@layer a {
  .x { color: red;  background: url("data:image/svg+xml,%3Csvg a='1;2'%3E") }
  @media (forced-colors: active) { .x { color: CanvasText; } }
}`),
    ).toEqual([
      "@layer a, b",
      `@layer a » .x { color: red; background: url("data:image/svg+xml,%3Csvg a='1;2'%3E") }`,
      "@layer a » @media (forced-colors: active) » .x { color: CanvasText }",
    ]);
  });

  it("tells a reordering apart, and not a split at-rule block", () => {
    const one = "@media print { .a { color: red } .b { color: blue } }";
    expect(cssRulesHash("@media print { .b { color: blue } .a { color: red } }")).not.toBe(
      cssRulesHash(one),
    );
    expect(
      cssRulesHash("@media print { .a { color: red } } @media print { .b { color: blue } }"),
    ).toBe(cssRulesHash(one));
  });
});

describe("registry.json, the themed items `lumiose ui add` copies", () => {
  const registry = JSON.parse(
    readFileSync(new URL("../../registry.json", import.meta.url), "utf8"),
  ) as {
    items: { name: string; files: { path: string }[]; registryDependencies?: string[] }[];
  };
  const names = registry.items.map((item) => item.name);

  it("lists every file of themed/ once, and only files that exist", () => {
    const listed = registry.items.flatMap((item) => item.files.map((file) => file.path));
    const files = readdirSync(THEMED_DIR).map((file) => `themed/${file}`);
    expect(listed.toSorted()).toEqual(files.toSorted());
  });

  it("names dependencies that are items, by their lumiose.dev URL", () => {
    for (const item of registry.items) {
      for (const dependency of item.registryDependencies ?? []) {
        const name = /^https:\/\/lumiose\.dev\/r\/([a-z0-9-]+)\.json$/.exec(dependency)?.[1];
        expect(names, `${item.name} depends on ${dependency}`).toContain(name);
      }
    }
  });

  it("lists the items in default.css's order, which ui.css follows", () => {
    const rest = readFileSync(REST_FILE, "utf8");
    const order = [...rest.matchAll(/\/\* @themed ([a-z0-9-]+) \*\//g)].map((match) => match[1]);
    expect(order).toEqual(names);
  });
});
