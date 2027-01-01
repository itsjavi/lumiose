import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  borderStyles,
  checks,
  chosen,
  contrastInk,
  fontList,
  fontPackages,
  initial,
  isGeneratedThemeCss,
  palette,
  parseThemeLink,
  settings,
  themeCss,
  themeLink,
  type Theme,
} from "./theme-model.ts";

const site = "https://lumiose.dev/ui/theme-editor/";
const expand = (hex: string) => (hex.length === 4 ? hex.replace(/[\da-f]/g, "$&$&") : hex);
const seeds = [
  "#2255db",
  "#6746c5",
  "#a22979",
  "#c33148",
  "#b8450a",
  "#8a6006",
  "#00785d",
  "#06688b",
];

describe("derived palettes", () => {
  it("keeps Monochrome aligned with every shipped colour and includes the optional roles", () => {
    const css = readFileSync(new URL("../../../ui/themed/tokens.css", import.meta.url), "utf8");
    const tokens = [
      ...css.matchAll(/--lu-([a-z-]+): (?:light-dark\()?(#[\da-f]+)(?:, (#[\da-f]+))?\)?;/g),
    ];
    expect(tokens).toHaveLength(19);
    const light = palette(initial(true), "light");
    const dark = palette(initial(true), "dark");
    for (const [, key, day, night] of tokens) {
      expect(light[key!]).toBe(expand(day!));
      expect(dark[key!]).toBe(expand(night ?? day!));
    }
    const roles = [
      ...tokens.map(([, key]) => key),
      ...["primary", "secondary", "destructive"].flatMap((key) => [
        key + "-hover",
        key + "-pressed",
      ]),
      "link",
      "invalid",
      "selection",
      "selection-foreground",
      "highlight",
      "highlight-foreground",
      ...["info", "success", "warning", "danger"].flatMap((key) => [
        key,
        key + "-foreground",
        key + "-border",
      ]),
    ];
    expect(Object.keys(light).toSorted()).toEqual(roles.toSorted());
    expect(Object.keys(dark).toSorted()).toEqual(roles.toSorted());
  });

  it("passes in both schemes for Monochrome and different combinations of base and primary", () => {
    const extremes = ["#ffffff", "#000000", "#ff00ff", "#ffff00", "#00ff00", "#0000ff", "#808080"];
    for (const model of [
      initial(true),
      ...[...seeds, ...extremes].flatMap((seed) => [
        { ...initial(), seed },
        ...extremes.map((base) => ({ ...initial(), seed, base })),
      ]),
    ]) {
      const pairs = checks(model);
      expect(new Set(pairs.map(({ m }) => m))).toEqual(new Set(["light", "dark"]));
      expect(
        pairs.filter(({ ok }) => !ok),
        JSON.stringify(model),
      ).toEqual([]);
    }
  });

  it("starts with Neutral and Blue and still opens the original Slate themes", () => {
    const model = initial();
    expect(palette(model, "light")).toMatchObject({ background: "#f5f5f5", primary: "#2255db" });
    expect(palette(model, "dark").background).toBe("#121212");
    delete model.base;
    const legacy = { ...model, borders: undefined, shadowSize: undefined };
    const link = site + "#v1=" + Buffer.from(JSON.stringify(legacy)).toString("base64url");
    const original = parseThemeLink(link);
    expect(original).toMatchObject({ borders: "Default", shadowSize: 100 });
    expect(palette(original, "light").background).toBe("#f3f5fa");
    expect(palette(original, "dark").background).toBe("#0e1220");
    expect(themeLink(original, site)).toBe(link);
  });

  it("tints both surface scales, preserves neutral seeds and respects a pinned surface", () => {
    const green = { ...initial(), base: "#00785d" };
    expect(parseThemeLink(themeLink(green, site))).toEqual(green);
    for (const mode of ["light", "dark"] as const) {
      const neutral = palette({ ...initial(), base: "#888888" }, mode);
      const blue = palette(initial(), mode);
      const tinted = palette(green, mode);
      const berry = palette({ ...green, seed: "#a22979" }, mode);
      expect(berry.primary).not.toBe(tinted.primary);
      for (const key of ["primary", "secondary", "primary-hover", "ring", "link"]) {
        expect(tinted[key]).toBe(blue[key]);
      }
      for (const key of [
        "background",
        "foreground",
        "muted",
        "muted-foreground",
        "input",
        "border",
      ]) {
        expect(tinted[key]).not.toBe(blue[key]);
        expect(berry[key]).toBe(tinted[key]);
        expect(neutral[key]).toMatch(/^#(..)\1\1$/);
      }
    }
    // A borderline link still keeps its exact colour on a rounded, tinted surface.
    const bright = { ...initial(), seed: "#07f99e" };
    expect(palette({ ...bright, base: "#004422" }, "light").primary).toBe(
      palette(bright, "light").primary,
    );
    green.dark.card = "#193226";
    expect(palette(green, "dark")).toMatchObject({ card: "#193226", popover: "#193226" });
    expect(palette(green, "light").card).toBe("#ffffff");
    delete green.dark.card;
    expect(palette(green, "dark").card).not.toBe(palette(initial(), "dark").card);
  });

  it("derives distinct accessible edges for both modes without moving pinned colours", () => {
    for (const mode of ["light", "dark"] as const) {
      const frames = new Set<string>();
      const dividers = new Set<string>();
      for (const borders of borderStyles) {
        const model = { ...initial(), borders };
        const colors = palette(model, mode);
        frames.add(colors.input!);
        dividers.add(colors.border!);
        expect(checks(model).filter((pair) => !pair.ok)).toEqual([]);
        if (borders === "Primary") {
          expect(colors.input).toBe(colors.primary);
          model[mode].primary = "#893481";
          expect(palette(model, mode).input).toBe("#893481");
        }
        model[mode].input = "#844593";
        model[mode].border = "#cdabeb";
        expect(palette(model, mode)).toMatchObject({ input: "#844593", border: "#cdabeb" });
      }
      expect(frames.size).toBe(borderStyles.length);
      expect(dividers.size).toBe(borderStyles.length);
    }
  });

  it("contrasts swatch symbols even at the middle grey where inversion disappears", () => {
    expect(contrastInk("#767676")).toBe("#ffffff");
    expect(contrastInk("#777777")).toBe("#000000");
    expect(contrastInk("#808080")).toBe("#000000");
    expect(contrastInk("#0000ff")).toBe("#ffffff");
    expect(contrastInk("#ffff00")).toBe("#000000");
  });

  it("reports invisible accent initials and selected row markers", () => {
    const model = initial();
    const { accent, selection } = palette(model, "light");
    model.light["accent-foreground"] = accent!;
    model.light.secondary = selection!;
    const failures = checks(model).filter(({ ok }) => !ok);
    expect(failures).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          m: "light",
          a: "accent-foreground",
          b: "accent",
          t: 4.5,
          value: 1,
        }),
        expect.objectContaining({ m: "light", a: "selection", b: "secondary", t: 3, value: 1 }),
      ]),
    );
  });

  it("checks the focus ring on selected rows independently of the selection marker", () => {
    const model = initial();
    model.light.ring = "#858585";
    model.light.secondary = "#dddddd";
    expect(checks(model).filter(({ ok }) => !ok)).toEqual([
      expect.objectContaining({ m: "light", a: "ring", b: "secondary", t: 3 }),
    ]);
  });

  it("keeps manual roles independent across a seed change and relinks only the reset value", () => {
    const model = initial();
    model.dark["primary-hover"] = "#000040";
    model.light.link = "#191919";
    model.seed = "#00785d";
    const generated = palette({ ...initial(), seed: model.seed }, "dark");
    expect(palette(model, "dark")).toEqual({ ...generated, "primary-hover": "#000040" });
    expect(palette(model, "light")).toMatchObject({
      primary: model.seed,
      selection: model.seed,
      link: "#191919",
    });
    delete model.dark["primary-hover"];
    expect(palette(model, "dark")).toEqual(generated);
    expect(model.light.link).toBe("#191919");
  });

  it("uses the actual state backgrounds and contact surfaces with no decorative edge requirement", () => {
    const pairs = checks(initial()).filter(({ m }) => m === "light");
    const target = (a: string, b: string) => pairs.find((pair) => pair.a === a && pair.b === b)?.t;
    for (const surface of ["background", "card", "popover", "muted"]) {
      for (const role of ["muted-foreground", "link", "invalid"])
        expect(target(role, surface)).toBe(4.5);
      for (const role of ["input", "ring", "selection", "highlight"])
        expect(target(role, surface)).toBe(3);
      expect(target("border", surface)).toBeUndefined();
      for (const status of ["info", "success", "warning", "danger"]) {
        expect(target(status + "-border", surface)).toBe(3);
        expect(target(status + "-border", status)).toBe(3);
        expect(target(status + "-foreground", status)).toBe(4.5);
        expect(target("link", status)).toBe(4.5);
        expect(target("ring", status)).toBe(3);
      }
    }
    for (const action of ["primary", "secondary", "destructive"]) {
      for (const state of ["", "-hover", "-pressed"])
        expect(target(action + "-foreground", action + state)).toBe(4.5);
    }
    expect(target("foreground", "border")).toBe(4.5);
    expect(target("destructive", "muted")).toBe(4.5);
    expect(target("selection-foreground", "selection")).toBe(4.5);
    expect(target("highlight-foreground", "highlight")).toBe(4.5);
  });

  it.each([
    ["foreground", "#017acd", 4.5, true],
    ["foreground", "#2d882a", 4.5, false],
    ["input", "#0fac42", 3, true],
    ["input", "#0fab5c", 3, false],
  ] as const)("compares %s %s to white before rounding to %s", (role, color, threshold, ok) => {
    const model = initial(true);
    model.light[role] = color;
    const pair = checks(model).find(
      ({ m, a, b }) => m === "light" && a === role && b === "background",
    );
    expect(pair).toMatchObject({ fg: color, bg: "#ffffff", t: threshold, ok });
    expect(pair!.value).toBeCloseTo(threshold, 4);
  });

  it("keeps a hover-only dark failure editable and installable until reset", () => {
    const model = initial();
    model.dark["primary-hover"] = "#000000";
    const restored = parseThemeLink(themeLink(model, site));
    expect(checks(restored).filter(({ ok }) => !ok)).toEqual([
      {
        m: "dark",
        a: "primary-foreground",
        b: "primary-hover",
        fg: "#000000",
        bg: "#000000",
        t: 4.5,
        value: 1,
        ok: false,
      },
    ]);
    expect(themeCss(restored)).toContain("--lu-primary-hover: light-dark(#1d48ba, #000000);");
    delete restored.dark["primary-hover"];
    expect(checks(restored).every(({ ok }) => ok)).toBe(true);
  });
});

describe("installed theme", () => {
  it("keeps system fonts local and uses the Fontsource normal face for every family", () => {
    expect(fontPackages(initial())).toEqual([]);
    expect(themeCss(initial())).not.toContain("@import");
    expect(new Set(fontList).size).toBe(30);
    for (const body of fontList.slice(1)) {
      const model = { ...initial(), body, heading: body };
      const regular = body === "Instrument Serif";
      const scope = regular ? "@fontsource" : "@fontsource-variable";
      const name = body.toLowerCase().replaceAll(" ", "-");
      expect(chosen(model)).toEqual([body]);
      expect(fontPackages(model)).toEqual([scope + "/" + name]);
      expect(settings(model)["font-body"]).toContain('"' + body + '"');
      expect(settings(model, true)["font-body"]).toContain(
        '"' + body + (regular ? '"' : ' Variable"'),
      );
    }
  });

  it("deduplicates roles, follows body until overridden and emits only local imports before rules", () => {
    const model = initial();
    model.body = "Atkinson Hyperlegible Next";
    expect(themeCss(model)).not.toContain("--lu-font-heading:");
    expect(settings(model)["font-heading"]).toBe(settings(model)["font-body"]);
    model.heading = "Instrument Serif";
    model.body = "Inter";
    model.code = "JetBrains Mono";
    const css = themeCss(model);
    expect(css).toContain(
      [
        '@import "@fontsource-variable/inter";',
        '@import "@fontsource/instrument-serif";',
        '@import "@fontsource-variable/jetbrains-mono";',
        ":root {",
        "  color-scheme: light dark;",
      ].join("\n"),
    );
    expect(css).toContain('--lu-font-body: "Inter Variable", sans-serif;');
    expect(css).toContain('--lu-font-heading: "Instrument Serif", Georgia, serif;');
    expect(css).toContain('--lu-font-code: "JetBrains Mono Variable", monospace;');
    expect(css).toContain("html body {\n  font-family: var(--lu-font-body);");
    expect(css).not.toContain("https:");
    model.body = "JetBrains Mono";
    expect(fontPackages(model)).toEqual([
      "@fontsource-variable/jetbrains-mono",
      "@fontsource/instrument-serif",
    ]);
  });

  it("flags edits to the header, imports, declarations and end of the file", () => {
    const model = initial();
    model.body = "Geist";
    const css = themeCss(model);
    expect(isGeneratedThemeCss(css)).toBe(true);
    for (const edit of [
      css.slice(1),
      css.replace("geist", "inter"),
      css.replace("12px", "10px"),
      css + "\n",
      "",
    ]) {
      expect(isGeneratedThemeCss(edit)).toBe(false);
    }
  });

  it("scales both levels of elevation independently of opacity", () => {
    const model = { ...initial(), strength: 25, shadowSize: 50 };
    expect(settings(model)).toMatchObject({
      shadow: "0 1px 3.5px -0.5px rgb(11 22 46 / 25%)",
      "shadow-overlay": "0 3px 10.5px -1.5px rgb(11 22 46 / 25%)",
    });
    model.depth = "Hard";
    model.shadowSize = 200;
    expect(themeCss(model)).toContain("--lu-shadow-overlay: 18px 18px 0 rgb(0 0 0 / 25%);");
    expect(settings(model).shadow).toBe("6px 6px 0 rgb(0 0 0 / 25%)");
    expect(settings({ ...model, strength: 0 }).shadow).toBe("none");
    expect(settings({ ...model, depth: "None" })["shadow-overlay"]).toBe("none");
  });

  it("disables shadows, backdrop blur and all motion, including the pulse", () => {
    expect(settings({ ...initial(true), motion: "Off" })).toMatchObject({
      shadow: "none",
      "shadow-overlay": "none",
      "backdrop-blur": "0px",
      "duration-fast": "0ms",
      duration: "0ms",
      "duration-slow": "0ms",
      "duration-pulse": "0ms",
    });
  });
});

describe("theme links", () => {
  it("round-trips both presets, every override and spacing choice on a prefixed editor route", () => {
    const full: Theme = {
      ...initial(),
      light: palette(initial(), "light"),
      dark: palette(initial(), "dark"),
      body: "Atkinson Hyperlegible Next",
      heading: "Instrument Serif",
      code: "JetBrains Mono",
      size: 20,
      leading: 1.85,
      radius: 28,
      shape: "Scoop",
      depth: "Hard",
      strength: 60,
      shadowSize: 250,
      borders: "Primary",
      blur: 24,
      speed: 175,
      motion: "Expressive",
      locked: ["body", "heading", "density", "speed", "borders", "shadowSize"],
    };
    for (const model of [initial(), initial(true), full]) {
      for (const [density, css] of [
        ["Compact", -1],
        ["Default", 0],
        ["Spacious", 1],
      ] as const) {
        model.density = density;
        const link = themeLink(
          model,
          "https://example.org/docs/ui/theme-editor?block=workspace&other=1#old",
        );
        expect(link).toMatch(
          /^https:\/\/example\.org\/docs\/ui\/theme-editor\/\?block=workspace#v1=[\w-]+$/,
        );
        const restored = parseThemeLink(link);
        expect(restored).toEqual(model);
        expect(themeCss(restored)).toBe(themeCss(model));
        expect(themeCss(restored)).toContain(`--lu-density: ${css};`);
      }
    }
  });

  it("can build from a base URL and keeps single-quoted commands intact", () => {
    const link = themeLink(initial(), "http://localhost:3000/a'b/?block=';echo%20x");
    expect(link).toMatch(/^http:\/\/localhost:3000\/a%27b\/ui\/theme-editor\/#v1=/);
    expect(link).not.toContain("'");
    expect(parseThemeLink(link)).toEqual(initial());
  });

  it("rejects malformed, truncated, unsupported or oversized links and wrong destinations", () => {
    const link = themeLink(initial(), site);
    expect(() => parseThemeLink(link.replace("#v1=", "#v2="))).toThrow(
      /Unsupported theme link version/,
    );
    for (const invalid of [
      "broken",
      site,
      site + "#v1=AAAA",
      site + "#v1=!!",
      link.slice(0, -3),
      link + "a".repeat(6200),
      link.replace("https:", "file:"),
      link.replace("lumiose.dev", "user@lumiose.dev"),
      link.replace("theme-editor", "playground"),
      link.replace("#v1=", "?block=../other#v1="),
      link.replace("#v1=", "?url=https://example.com#v1="),
    ])
      expect(() => parseThemeLink(invalid)).toThrow(/Invalid theme link/);
  });

  it("rejects incomplete or unknown fields, imports, bad colours, invalid locks and out-of-range settings", () => {
    for (const patch of [
      { light: null },
      { dark: [] },
      { dark: { ["__proto__"]: "#000000" } },
      { dark: { "primary-hover": "#abc" } },
      { light: { background: "url(x)" } },
      { seed: "#00000000" },
      { base: "#ff0000;" },
      { base: null },
      { mono: 1 },
      { locked: ["seed"] },
      { locked: ["speed", "speed"] },
      { locked: ["constructor"] },
      { body: "@fontsource/other" },
      { heading: "System mono" },
      { code: "Inter" },
      { shape: "round;}" },
      { radius: -1 },
      { blur: 25 },
      { strength: 60.5 },
      { borders: "None" },
      { shadowSize: 0 },
      { shadowSize: 99 },
      { shadowSize: 275 },
      { size: 13 },
      { leading: 1.51 },
      { speed: 51 },
      { motion: "Fast" },
      { depth: "Deep" },
      { density: "Tight" },
      { density: undefined },
      { path: "other.css" },
      { imports: [] },
    ]) {
      const data = Buffer.from(JSON.stringify({ ...initial(), ...patch })).toString("base64url");
      expect(() => parseThemeLink(site + "#v1=" + data), JSON.stringify(patch)).toThrow(
        /Invalid theme link/,
      );
    }
  });
});
