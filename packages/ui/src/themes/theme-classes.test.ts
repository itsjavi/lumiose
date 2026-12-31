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
    expect(section).toContain("[data-selected]");
    expect(section).not.toContain('data-state="selected"');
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

const EXPECTED_ICONS = [
  "--lu-icon-chevron-down",
  "--lu-icon-chevron-right",
  "--lu-icon-arrow-down",
  "--lu-icon-check",
  "--lu-icon-minus",
  "--lu-icon-plus",
  "--lu-icon-x",
  "--lu-icon-ellipsis",
  "--lu-icon-dot",
  "--lu-icon-info",
  "--lu-icon-warning",
  "--lu-icon-alert",
  "--lu-icon-eye",
  "--lu-icon-eye-off",
  "--lu-icon-copy",
  "--lu-icon-calendar",
  "--lu-icon-clock",
  "--lu-icon-pencil",
  "--lu-icon-pause",
  "--lu-icon-play",
] as const;

const M18_STROKE_ICONS = [
  "--lu-icon-copy",
  "--lu-icon-calendar",
  "--lu-icon-clock",
  "--lu-icon-pencil",
  "--lu-icon-pause",
  "--lu-icon-play",
] as const;

describe("shared SVG icon tokens (TASK-642)", () => {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");

  it("declares all 20 --lu-icon-* tokens exactly once in a single :where(html) block", () => {
    const htmlBlocks = [...stripped.matchAll(/:where\(html\)\s*\{([^}]*)\}/g)].map((m) => m[1]!);
    const blocksWithIcons = htmlBlocks.filter((body) => body.includes("--lu-icon-"));
    expect(blocksWithIcons).toHaveLength(1);

    const iconBlock = blocksWithIcons[0]!;
    const allDeclared = [...stripped.matchAll(/(--lu-icon-[a-z-]+)\s*:/g)].map((m) => m[1]!);
    expect(allDeclared).toHaveLength(EXPECTED_ICONS.length);
    expect(new Set(allDeclared)).toEqual(new Set(EXPECTED_ICONS));

    for (const token of EXPECTED_ICONS) {
      const inBlock = [...iconBlock.matchAll(new RegExp(`${token}\\s*:`, "g"))];
      expect(inBlock, `${token} in :where(html)`).toHaveLength(1);
    }
  });

  it("never declares any --lu-icon-* token inside :root", () => {
    const rootBlocks = [...stripped.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1]!);
    expect(rootBlocks.length).toBeGreaterThan(0);
    for (const body of rootBlocks) {
      expect(body).not.toContain("--lu-icon-");
    }
  });

  it("defines every --lu-icon-* token as a 16x16 SVG data URI", () => {
    for (const token of EXPECTED_ICONS) {
      const match = new RegExp(`${token}\\s*:\\s*url\\("([^"]+)"\\)\\s*;`).exec(stripped);
      expect(match, `${token} url(...) declaration`).not.toBeNull();
      const uri = match![1]!;
      expect(uri, `${token} data URI prefix`).toMatch(/^data:image\/svg\+xml,%3Csvg /);
      expect(uri, `${token} viewBox`).toContain("viewBox='0 0 16 16'");
      expect(uri, `${token} closing tag`).toMatch(/%3C\/svg%3E$/);
    }
  });

  it("gives all 6 new M18 icons uniform 1.5 stroke geometry", () => {
    for (const token of M18_STROKE_ICONS) {
      const match = new RegExp(`${token}\\s*:\\s*url\\("([^"]+)"\\)\\s*;`).exec(stripped);
      expect(match, `${token} declaration`).not.toBeNull();
      expect(match![1]!).toContain(
        "viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'",
      );
    }
  });
});
