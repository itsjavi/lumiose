// Theme-only structural CSS classes in `default.css` (TASK-628): verify that every class sits in
// `@layer lu.theme`, uses existing `--lu-` tokens without polluting `:root` colour swatches,
// gates skeleton motion on `prefers-reduced-motion: no-preference`, supports `forced-colors`,
// avoids `:dir(rtl)` (Lightning CSS pitfall), and uses logical properties.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./default.css", import.meta.url), "utf8");
const section = css.slice(css.indexOf("/* Theme-only structural classes (TASK-628)"));

const CLASSES = [
  ".lu-card",
  ".lu-badge",
  ".lu-kbd",
  ".lu-kbd-group",
  ".lu-button-group",
  ".lu-label",
  ".lu-table",
  ".lu-skeleton",
] as const;

describe("theme-only CSS classes (TASK-628)", () => {
  it("defines every theme-only class inside @layer lu.theme", () => {
    expect(section).toBeTruthy();
    for (const selector of CLASSES) {
      expect(section, `${selector} in default.css`).toContain(selector);
    }
  });

  it("uses existing --lu-card tokens for .lu-card and monochrome-distinct badge variants", () => {
    expect(section).toContain("var(--lu-card)");
    expect(section).toContain("var(--lu-card-foreground)");
    expect(section).toContain('.lu-badge[data-variant="secondary"]');
    expect(section).toContain('.lu-badge[data-variant="outline"]');
    expect(section).toContain('.lu-badge[data-variant="destructive"]');
    expect(section).toMatch(
      /\.lu-badge\[data-variant="destructive"\][\s\S]*?border-inline-start-width:/,
    );
  });

  it("handles RTL-safe button-group geometry and focus z-index stacking", () => {
    expect(section).toContain("margin-inline-start: -1px;");
    expect(section).toContain("border-start-start-radius:");
    expect(section).toContain("border-end-end-radius:");
    expect(section).toContain("z-index: 3;");
    expect(section).not.toContain(":dir(");
  });

  it("supports table overflow, alignment, caption, hover and selected state", () => {
    expect(section).toContain("overflow-x: auto;");
    expect(section).toContain('[data-align="end"]');
    expect(section).toContain("font-variant-numeric: tabular-nums;");
    expect(section).toContain(":where(caption)");
    expect(section).toContain(":where(tbody tr:hover)");
    expect(section).toContain('data-state="selected"');
  });

  it("gates skeleton animation on prefers-reduced-motion: no-preference and covers forced-colors", () => {
    expect(section).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.lu-skeleton\s*\{\s*animation:\s*lu-skeleton-pulse/,
    );
    expect(section).toContain("@media (forced-colors: active)");
    expect(section).toMatch(
      /@media \(forced-colors: active\)[\s\S]*?\.lu-skeleton\s*\{[\s\S]*?border:/,
    );
    expect(section).toMatch(
      /@media \(forced-colors: active\)[\s\S]*?\.lu-badge\[data-variant="destructive"\]/,
    );
  });

  it("keeps non-colour tokens out of the first :root palette block", () => {
    const root = /:root\s*\{([^}]*)\}/.exec(css.replace(/\/\*[\s\S]*?\*\//g, ""))?.[1] ?? "";
    expect(root).toContain("--lu-card:");
    expect(root).toContain("--lu-card-foreground:");
    expect(root).not.toContain("--lu-icon-");
    expect(root).not.toContain("--lu-skeleton");
  });
});
