// Exercise the copy-in styles and the same sections assembled in the bundled theme.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cssRules, generateDefaultTheme, THEMED_DIR } from "../../scripts/theme.ts";

function component(name: string) {
  return cssRules(readFileSync(THEMED_DIR + name + ".css", "utf8")).join("\n");
}

const rules = cssRules(generateDefaultTheme());

describe("theme geometry and elevation", () => {
  it("resolves optional settings on the styled part, including with an older tokens.css", () => {
    const optional =
      /--lu-(?:density|corner-shape|shadow(?:-overlay)?|backdrop-blur|duration(?:-fast|-slow|-pulse)?|ease)\b/g;
    for (const rule of rules) {
      for (const [name] of rule.matchAll(optional)) {
        expect(rule).toContain(`var(${name},`);
        expect(rule).toContain("@layer lu.theme »");
        expect(rule).not.toContain(":root");
        expect(rule).not.toContain(":where(html)");
      }
    }
  });

  it("keeps joins square, limits corners around labels and preserves intrinsic circles", () => {
    const group = component("button-group");
    expect(group).toContain("> :where(*) { border-radius: 0");
    expect(group).toContain("border-start-start-radius:");
    expect(group).toContain("border-end-end-radius:");
    expect(group).toContain("corner-shape: var(--lu-corner-shape, round)");
    const items = component("items");
    expect(items).toContain("--_lu-picker-gap: clamp(");
    expect(component("combobox")).toContain("--lu-side-offset: var(--_lu-picker-gap)");
    expect(component("select")).toContain("margin-block: var(--_lu-picker-gap)");
    expect(component("select")).not.toContain(".lu-select:open { border-radius: 0");
    expect(items).toContain(
      '[role="gridcell"]) { border-radius: min(var(--lu-radius) - 4px, 0.5rem)',
    );
    expect(items).not.toContain("option) { border-radius:");
    expect(component("skeleton")).toContain(
      'data-shape="circle"] { border-radius: 50%; corner-shape: round',
    );
    expect(component("radio-group")).toContain("border-radius: 50%");
  });

  it("keeps decorative shadows separate from state cues and filters only modal backdrops", () => {
    expect(component("card")).toContain("box-shadow: var(--lu-shadow, none)");
    for (const panel of [
      "items",
      "select",
      "toast",
      "dialog",
      "drawer",
      "popover",
      "preview-card",
    ]) {
      expect(component(panel)).toContain("box-shadow: var(--lu-shadow-overlay, none)");
    }
    for (const control of ["input", "tabs", "checkbox"]) {
      expect(component(control)).toContain("box-shadow:");
      expect(component(control)).not.toContain("--lu-shadow");
    }
    const filters = rules.filter((rule) => rule.includes("backdrop-filter:"));
    expect(filters).toHaveLength(2);
    for (const name of ["dialog", "drawer"]) {
      expect(filters.join("\n")).toContain(
        `.lu-${name}::backdrop { backdrop-filter: blur(var(--lu-backdrop-blur, 0px))`,
      );
      expect(component(name)).toContain("background: rgb(0 0 0 / 0.5)");
    }
  });
});

describe("theme motion", () => {
  it("respects reduced motion and retains each transition's duration when omitted", () => {
    const motion = rules.filter((rule) => /(?:animation|transition):/.test(rule));
    for (const rule of motion) {
      expect(rule).toContain("@media (prefers-reduced-motion: no-preference)");
      if (!rule.includes("transition: none")) expect(rule).toContain("--lu-duration");
    }
    expect(component("menu")).toContain("var(--lu-duration-fast, 100ms)");
    expect(component("switch")).toContain("var(--lu-duration-fast, 120ms)");
    expect(component("dialog")).toContain("var(--lu-duration, 150ms)");
    expect(component("toast")).toContain("var(--lu-duration, 200ms)");
    expect(component("drawer")).toContain("var(--lu-duration-slow, 250ms)");
    for (const name of ["drawer", "toast"]) {
      expect(component(name)).toContain("[data-swiping]");
      expect(component(name)).toContain("transition: none");
    }
  });

  it("zeros the repeat count when the pulse duration is zero, keeping functional cadence otherwise", () => {
    expect(component("skeleton")).toContain(
      "var(--lu-duration-pulse, 1.5s) var(--lu-ease, ease-in-out)",
    );
    expect(component("spinner")).toContain("lu-spin 750ms linear");
    expect(component("progress")).toContain("lu-progress-slide 1.4s linear");
    for (const name of ["skeleton", "otp-field", "spinner", "progress"]) {
      expect(component(name)).toMatch(
        /calc\(sign\(var\(--lu-duration-pulse, [\d.]+s\)\) \* infinity\)/,
      );
    }
  });
});

describe("theme spacing", () => {
  it("uses the same height step on standalone controls and inside a shared frame", () => {
    for (const name of ["button", "input", "select", "combobox", "input-group", "password-field"]) {
      expect(component(name), name).toContain(
        "min-block-size: calc(2.25rem + 0.25rem * var(--lu-density, 0))",
      );
    }
    expect(component("input-group")).toContain(
      "min-block-size: calc(2.25rem - 2px + 0.25rem * var(--lu-density, 0))",
    );
    expect(component("number-field")).toContain("min-block-size: max(24px, 1.5rem)");
    expect(component("items")).toContain(
      "max(24px, var(--lu-item-height) + 0.25rem * var(--lu-density, 0))",
    );
  });

  it("adjusts rows, internal padding and gaps without changing type or focus indicators", () => {
    for (const name of ["table", "card", "alert", "items"]) {
      expect(component(name), name).toMatch(/padding: [^;]*var\(--lu-density, 0\)/);
    }
    expect(component("field")).toContain("gap: calc(0.375rem + 0.125rem * var(--lu-density, 0))");
    for (const rule of rules) {
      expect(rule).not.toMatch(/(?:font[^:;]*|line-height|outline[^:;]*):[^;]*--lu-density/);
    }
  });
});
