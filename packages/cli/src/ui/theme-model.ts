// Shared by the browser editor and both installers. A link contains choices only.
// All CSS, package names and colour derivations come from this version of the model.
import { palette } from "./theme-model/palette.ts";
export { baseColor, checks, contrastInk, palette } from "./theme-model/palette.ts";

export const fontList = [
  "System",
  "Geist",
  "Inter",
  "Noto Sans",
  "Nunito Sans",
  "Figtree",
  "Roboto",
  "Raleway",
  "DM Sans",
  "Public Sans",
  "Outfit",
  "Oxanium",
  "Manrope",
  "Space Grotesk",
  "Montserrat",
  "IBM Plex Sans",
  "Source Sans 3",
  "Instrument Sans",
  "Geist Mono",
  "JetBrains Mono",
  "Noto Serif",
  "Roboto Slab",
  "Merriweather",
  "Lora",
  "Playfair Display",
  "EB Garamond",
  "Instrument Serif",
  "Pixelify Sans",
  "Fraunces",
  "Atkinson Hyperlegible Next",
] as const;

export const borderStyles = ["Subtle", "Default", "Bold", "Primary"] as const;
export const shadowSizes = [25, 250, 25] as const;
const effectDefaults = { borders: "Default", shadowSize: 100 } as const;

const choices = {
  borders: borderStyles,
  body: fontList,
  heading: ["Follow body", ...fontList],
  code: ["System mono", "Geist Mono", "JetBrains Mono"],
  shape: ["Round", "Squircle", "Bevel", "Scoop"],
  depth: ["None", "Soft", "Hard"],
  motion: ["Off", "Natural", "Linear", "Expressive"],
  density: ["Compact", "Default", "Spacious"],
} as const;

const ranges = {
  shadowSize: shadowSizes,
  radius: [0, 28, 1],
  blur: [0, 24, 1],
  size: [14, 20, 1],
  leading: [1.3, 1.9, 0.05],
  strength: [0, 60, 1],
  speed: [50, 175, 25],
} as const;

type ChoiceValues = { -readonly [K in keyof typeof choices]: (typeof choices)[K][number] };

export type Theme = ChoiceValues &
  Record<keyof typeof ranges, number> & {
    seed: string;
    base?: string;
    mono: boolean;
    light: Record<string, string>;
    dark: Record<string, string>;
    locked: (keyof typeof choices | keyof typeof ranges)[];
  };

export function initial(mono = false): Theme {
  return {
    ...effectDefaults,
    seed: mono ? "#000000" : "#2255db",
    base: mono ? "#000000" : "#737373",
    mono,
    light: {},
    dark: {},
    locked: [],
    body: "System",
    heading: "Follow body",
    code: "System mono",
    radius: mono ? 0 : 12,
    shape: "Round",
    depth: mono ? "None" : "Soft",
    blur: mono ? 0 : 6,
    motion: "Natural",
    size: 16,
    leading: 1.5,
    strength: mono ? 0 : 12,
    speed: 100,
    density: "Default",
  };
}

const serif = new Set([
  "Noto Serif",
  "Roboto Slab",
  "Merriweather",
  "Lora",
  "Playfair Display",
  "EB Garamond",
  "Instrument Serif",
  "Fraunces",
]);

function family(face: string, local: boolean) {
  if (face === "System") return "system-ui, sans-serif";
  if (face === "System mono") return "ui-monospace, monospace";
  const fallback = face.endsWith(" Mono")
    ? "monospace"
    : serif.has(face)
      ? "Georgia, serif"
      : "sans-serif";
  const suffix = local && face !== "Instrument Serif" ? " Variable" : "";
  return `"${face}${suffix}", ${fallback}`;
}

export function chosen({ body, heading, code }: Theme): string[] {
  return [
    ...new Set(
      [body, heading, code].filter(
        (face) => face !== "System" && face !== "System mono" && face !== "Follow body",
      ),
    ),
  ];
}

// The package root supplies the normal weight axis (including 400–700) for each
// variable family, and the sole regular face (400) for static Instrument Serif.
export function fontPackages(model: Theme): string[] {
  return chosen(model).map((face) => {
    const scope = face === "Instrument Serif" ? "@fontsource" : "@fontsource-variable";
    return scope + "/" + face.toLowerCase().replaceAll(" ", "-");
  });
}

export function settings(model: Theme, local = false) {
  const scale = model.motion === "Off" ? 0 : 100 / model.speed;
  const duration = (ms: number) => Math.round(ms * scale) + "ms";
  const shadow = (elevation: number) => {
    const n = (elevation * model.shadowSize) / 100;
    if (model.depth === "None" || !model.strength) return "none";
    return model.depth === "Hard"
      ? `${n * 3}px ${n * 3}px 0 rgb(0 0 0 / ${model.strength}%)`
      : `0 ${n * 2}px ${n * 7}px ${-n}px rgb(11 22 46 / ${model.strength}%)`;
  };
  return {
    "font-body": family(model.body, local),
    "font-heading": family(model.heading === "Follow body" ? model.body : model.heading, local),
    "font-code": family(model.code, local),
    "text-size": model.size / 16 + "rem",
    leading: model.leading,
    density: { Compact: -1, Default: 0, Spacious: 1 }[model.density],
    radius: model.radius + "px",
    "corner-shape": model.shape.toLowerCase(),
    shadow: shadow(1),
    "shadow-overlay": shadow(3),
    "backdrop-blur": model.blur + "px",
    "duration-fast": duration(120),
    duration: duration(150),
    "duration-slow": duration(250),
    "duration-pulse": duration(1500),
    ease:
      model.motion === "Linear"
        ? "linear"
        : model.motion === "Expressive"
          ? "cubic-bezier(.2,.8,.2,1)"
          : "ease-out",
  };
}

// A checksum for accidental edits. The header covers all imports and declarations.
function header(css: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < css.length; i++) hash = Math.imul(hash ^ css.charCodeAt(i), 0x01000193);
  return `/* Lumiose theme ${(hash >>> 0).toString(16).padStart(8, "0")} */\n`;
}

export function isGeneratedThemeCss(css: string): boolean {
  const body = css.slice(css.indexOf("\n") + 1);
  return css === header(body) + body;
}

export function themeCss(model: Theme): string {
  validate(model);
  const light = palette(model, "light");
  const dark = palette(model, "dark");
  const lines = fontPackages(model).map((pkg) => `@import "${pkg}";`);
  lines.push(":root {", "  color-scheme: light dark;");
  for (const [key, value] of Object.entries(light)) {
    const color = value === dark[key] ? value : `light-dark(${value}, ${dark[key]})`;
    lines.push(`  --lu-${key}: ${color};`);
  }
  for (const [key, value] of Object.entries(settings(model, true))) {
    // Leave the heading family local so nested body font changes still cascade.
    if (key === "font-heading" && model.heading === "Follow body") continue;
    lines.push(`  --lu-${key}: ${value};`);
  }
  lines.push("}", "", "html body {", "  font-family: var(--lu-font-body);", "}", "");
  const css = lines.join("\n");
  return header(css) + css;
}

const roles = new Set(Object.keys(palette(initial(), "light")));
const fields = Object.keys(initial()).filter((key) => key !== "base");
const maxLength = 6144;
const editor = "/ui/theme-editor/";
const prefix = "#v1=";
const invalidLink = "Invalid theme link. Copy the full link from the theme editor.";

function requireValid(condition: unknown): asserts condition {
  if (!condition) throw new Error(invalidLink);
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validColor(value: unknown) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

function validate(value: unknown): asserts value is Theme {
  requireValid(
    record(value) &&
      Object.keys(value).length === fields.length + (Object.hasOwn(value, "base") ? 1 : 0) &&
      (!Object.hasOwn(value, "base") || validColor(value.base)) &&
      fields.every((key) => Object.hasOwn(value, key)),
  );
  requireValid(typeof value.mono === "boolean" && validColor(value.seed));
  for (const overrides of [value.light, value.dark]) {
    requireValid(record(overrides));
    for (const [key, hex] of Object.entries(overrides))
      requireValid(roles.has(key) && validColor(hex));
  }
  const locked = value.locked;
  requireValid(Array.isArray(locked) && new Set(locked).size === locked.length);
  for (const key of locked) {
    requireValid(
      typeof key === "string" && (Object.hasOwn(choices, key) || Object.hasOwn(ranges, key)),
    );
  }
  for (const [key, options] of Object.entries(choices)) {
    requireValid(options.some((choice) => choice === value[key]));
  }
  for (const [key, [min, max, step]] of Object.entries(ranges)) {
    const n = value[key];
    requireValid(typeof n === "number" && n >= min && n <= max && Number.isInteger(n * (1 / step)));
  }
}

function address(url: string) {
  requireValid(/^https?:\/\/[^/]/i.test(url));
  let result: URL;
  try {
    result = new URL(url);
  } catch {
    throw new Error(invalidLink);
  }
  requireValid(!result.username && !result.password);
  return result;
}

function encode(json: string) {
  return btoa(json).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function themeLink(model: Theme, baseUrl: string): string {
  validate(model);
  const url = address(baseUrl);
  const path = url.pathname.replace(/\/?$/, "/");
  url.pathname = path.endsWith(editor) ? path : path.slice(0, -1) + editor;
  const block = url.searchParams.get("block");
  url.search = "";
  if (block && /^[a-z0-9-]+$/i.test(block)) url.searchParams.set("block", block);
  // Keep the original payload for themes that use the default border and shadow settings.
  const data = {
    ...model,
    borders: model.borders === effectDefaults.borders ? undefined : model.borders,
    shadowSize: model.shadowSize === effectDefaults.shadowSize ? undefined : model.shadowSize,
  };
  url.hash = prefix + encode(JSON.stringify(data));
  // These links are pasted between single quotes in both setup commands.
  const link = url.href.replaceAll("'", "%27");
  requireValid(link.length <= maxLength);
  return link;
}

export function parseThemeLink(link: string): Theme {
  requireValid(typeof link === "string" && link.length <= maxLength && !/[\s'\\]/.test(link));
  const url = address(link);
  requireValid(
    url.pathname.replace(/\/?$/, "/").endsWith(editor) &&
      /^(?:\?block=[a-z0-9-]+)?$/i.test(url.search),
  );
  if (/^#v\d+=/.test(url.hash) && !url.hash.startsWith(prefix)) {
    throw new Error(
      "Unsupported theme link version. Update Lumiose or copy a new link from the editor.",
    );
  }
  requireValid(url.hash.startsWith(prefix));
  const data = url.hash.slice(prefix.length);
  requireValid(/^[A-Za-z0-9_-]+$/.test(data));
  let model: unknown;
  try {
    model = JSON.parse(atob(data.replaceAll("-", "+").replaceAll("_", "/")));
  } catch {
    throw new Error(invalidLink);
  }
  requireValid(record(model) && data === encode(JSON.stringify(model)));
  const theme = { ...effectDefaults, ...model };
  validate(theme);
  return theme;
}
