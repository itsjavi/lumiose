// Copy-in components can be installed with an older tokens.css. Optional colours must
// fall back at the control, where a nested theme can change the original palette.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cssRules, THEMED_DIR } from "../../scripts/theme.ts";

function rules(name: string) {
  return cssRules(readFileSync(THEMED_DIR + name + ".css", "utf8")).map((rule) =>
    rule.replace(/\s+/g, ""),
  );
}

describe("optional theme colours", () => {
  it("leaves derived roles unset so nested palettes can supply the fallbacks", () => {
    expect(rules("tokens").join("")).not.toMatch(
      /--lu-(?:\w+-(?:hover|pressed)|selection|highlight|invalid|link|info|success|warning|danger)(?:-foreground|-border)?:/,
    );
  });

  it.each(["button", "input-group"])("keeps a single foreground for each %s action", (name) => {
    const css = rules(name);
    for (const [variant, hover, pressed] of [
      ["primary", 85, 70],
      ["secondary", 90, 83],
      ["destructive", 85, 70],
    ] as const) {
      const selector = `[data-variant="${variant}"]`;
      const fill = `var(--lu-${variant})`;
      const text = `var(--lu-${variant}-foreground)`;
      const rest = css.find(
        (rule) => rule.includes(selector) && rule.includes(`background:${fill}`),
      );
      expect(rest).toContain(`color:${text}`);
      const states = css.filter(
        (rule) => rule.includes(selector + ":hover") || rule.includes(selector + ":active"),
      );
      expect(states).toHaveLength(2);
      for (const [index, pseudo, state, weight] of [
        [0, ":hover", "hover", hover],
        [1, ":active", "pressed", pressed],
      ] as const) {
        const rule = states[index]!;
        expect(rule).toContain(pseudo);
        expect(rule).toContain(':not(:disabled,[aria-disabled="true"])');
        expect(rule).toContain(
          `background:var(--lu-${variant}-${state},color-mix(insrgb,${fill}${weight}%,${text}))`,
        );
        expect(rule).not.toContain("color:");
      }
    }
  });

  it("frames popup surfaces with the same edge as the controls that open them", () => {
    for (const name of [
      "items",
      "command",
      "select",
      "navigation-menu",
      "popover",
      "preview-card",
      "dialog",
      "drawer",
      "toast",
    ]) {
      const frame = rules(name).find((rule) => rule.includes("background:var(--lu-popover)"));
      expect(frame, name).toContain("border:1pxsolidvar(--lu-input)");
      expect(frame, name).toContain("color:var(--lu-popover-foreground)");
    }
  });

  it("keeps persistent selection independent of the highlighted row and focus ring", () => {
    for (const name of ["checkbox", "switch", "toggle", "pagination"]) {
      const css = rules(name).join("");
      expect(css, name).toContain("var(--lu-selection,var(--lu-primary))");
      expect(css, name).toContain("var(--lu-selection-foreground,var(--lu-primary-foreground))");
    }
    for (const name of ["items", "menubar", "navigation-menu"]) {
      const css = rules(name).join("");
      expect(css, name).toContain("background:var(--lu-highlight,var(--lu-primary))");
      expect(css, name).toContain(
        "color:var(--lu-highlight-foreground,var(--lu-primary-foreground))",
      );
      expect(css, name).toContain("outline:2pxsolidvar(--lu-ring)");
    }
    const marks = rules("items").find((rule) => rule.includes("var(--lu-selection,currentColor)"));
    expect(marks).toContain(":not([data-highlighted]");
    expect(marks).toContain('[aria-disabled="true"]');
  });

  it.each([
    ["info", "info", "info"],
    ["success", "success", "success"],
    ["warning", "warning", "warning"],
    ["danger", "destructive", "error"],
  ])(
    "gives %s alerts and toasts independent text, surface and edge colours",
    (role, variant, type) => {
      const alert = rules("alert");
      const selector = role === "info" ? ".lu-alert" : `[data-variant="${variant}"]`;
      const panel = alert.find(
        (rule) => rule.includes(selector) && rule.includes(`background:var(--lu-${role},`),
      );
      const text = role === "danger" ? "destructive" : "foreground";
      const border = role === "danger" ? "destructive" : "input";
      expect(panel).toContain(`background:var(--lu-${role},var(--lu-background))`);
      expect(panel).toContain(`color:var(--lu-${role}-foreground,var(--lu-${text}))`);
      expect(panel).toContain(`var(--lu-${role}-border,var(--lu-${border}))`);
      const toast = rules("toast")
        .filter((rule) => rule.includes(`[data-type="${type}"]`))
        .join("");
      expect(toast).toContain(`background:var(--lu-${role},var(--lu-popover))`);
      expect(toast).toContain(`color:var(--lu-${role}-foreground,var(--lu-popover-foreground))`);
      expect(toast).toContain(`var(--lu-${role}-border,var(--lu-input))`);
      for (const css of [alert.join(""), toast]) {
        expect(css).toContain(`color:var(--lu-${role}-foreground,var(--lu-muted-foreground))`);
      }
    },
  );

  it("keeps even alert edges and distinct icons in both writing directions", () => {
    const css = rules("alert").join("");
    expect(css).not.toMatch(/border-(inline|block|left|right|top|bottom)/);
    expect(css).toContain("border:1pxsolid");
    expect(css).toContain('[data-variant="warning"]{border-style:dashed');
    expect(css).toContain('[data-variant="destructive"]{border-width:2px}');
    expect(css).toContain('[role="alert"]:not([data-variant])::before');
    for (const icon of ["info", "warning", "check", "alert"]) {
      expect(css).toContain(`mask:var(--lu-icon-${icon})`);
    }
  });

  it("keeps invalid fields independent of danger panels and destructive buttons", () => {
    for (const name of [
      "angle-slider",
      "checkbox",
      "color-field",
      "date-field",
      "editable",
      "field",
      "file-upload",
      "input",
      "input-group",
      "password-field",
      "textarea",
    ]) {
      const invalid = rules(name).filter((rule) => /invalid|:where\(output\)/.test(rule));
      expect(invalid.join(""), name).toContain("var(--lu-invalid,var(--lu-destructive))");
      expect(invalid.join(""), name).not.toContain("var(--lu-danger");
    }
  });
});
