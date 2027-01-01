import type { Theme } from "../theme-model.ts";

const white = "#ffffff";
const black = "#000000";
const actions = ["primary", "secondary", "destructive"];
const surfaces = ["background", "card", "popover", "muted"];

function channel(color: string, offset: number) {
  return Number.parseInt(color.slice(offset, offset + 2), 16);
}

function mix(a: string, b: string, amount: number) {
  const channels = [1, 3, 5].map((offset) => {
    const start = channel(a, offset);
    const end = channel(b, offset);
    return Math.round(start + (end - start) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return "#" + channels.join("");
}

function linear(value: number) {
  const x = value / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function luminance(color: string) {
  return (
    0.2126 * linear(channel(color, 1)) +
    0.7152 * linear(channel(color, 3)) +
    0.0722 * linear(channel(color, 5))
  );
}

function ratio(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Readable ink for a swatch, including the custom colour picker. */
export function contrastInk(color: string) {
  return ratio(color, white) >= 4.5 ? white : black;
}

// Links made before the base picker used Slate or the flat monochrome surfaces.
const legacySlate = "#64748b";
export function baseColor(model: Theme) {
  return model.base?.toLowerCase() ?? (model.mono ? black : legacySlate);
}

const rgb = (color: string) => [1, 3, 5].map((offset) => channel(color, offset));
const luma = (c: number[]) => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
const spread = (c: number[]) => Math.max(...c) - Math.min(...c);

// Retain Slate's lightness steps and limit the tint to the spread of each
// reference colour. Near greys fade to neutral instead of amplifying tiny hues.
function tones(base: string) {
  if (base === legacySlate) return (reference: string) => reference;
  const channels = rgb(base);
  const mid = luma(channels);
  // Even a vivid custom base should leave most of the colour to the actions.
  const range = Math.max(72, spread(channels) * 2);
  const tint = channels.map((value) => (value - mid) / range);
  return (reference: string) => {
    const source = rgb(reference);
    const level = luma(source);
    const strength = spread(source);
    return (
      "#" +
      tint
        .map((offset) => {
          const value = Math.round(level + offset * strength);
          return Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
        })
        .join("")
    );
  };
}

const feedback = {
  light: {
    info: ["#eaf1ff", "#193c86", "#4e74b7"],
    success: ["#e4f7ed", "#12543d", "#27825e"],
    warning: ["#fff3d6", "#70400a", "#ad6713"],
    danger: ["#ffe9ee", "#861635", "#bb4765"],
  },
  dark: {
    info: ["#142b4c", "#c5deff", "#719fe5"],
    success: ["#102f28", "#a1e9c6", "#4ca882"],
    warning: ["#392811", "#ffe0a6", "#ce9340"],
    danger: ["#401e2c", "#ffc7d4", "#ef818c"],
  },
} as const;

export function palette(model: Theme, mode: "light" | "dark") {
  const dark = mode === "dark";
  const { mono } = model;
  const bg = dark ? black : white;
  const fg = dark ? white : black;
  const surfaceColor = baseColor(model);
  const flat = surfaceColor === black;
  const tone = tones(surfaceColor);
  const reference = dark ? "#272e42" : "#e7ebf3";
  let muted = flat ? (dark ? "#1a1a1a" : "#f0f0f0") : tone(reference);
  // Rounding a tint can put a link just below 4.5:1. Keep the surface on
  // the safe side of the original limit so changing Base never moves Primary.
  while (ratio(fg, muted) < ratio(fg, reference)) muted = mix(muted, bg, 0.05);
  let seed = mono ? fg : dark ? mix(model.seed, white, 0.49) : model.seed;
  // A generated link needs enough contrast even on tinted reading surfaces. Manual
  // overrides enter below, so a failed check never silently changes an author's colour.
  if (!mono) {
    const linkSurfaces = [reference, ...Object.values(feedback[mode]).map(([fill]) => fill)];
    while (linkSurfaces.some((surface) => ratio(seed, surface) < 4.5)) seed = mix(seed, fg, 0.05);
  }

  const colors: Record<string, string> = {};
  const set = (key: string, value: string) => (colors[key] = model[mode][key] ?? value);
  const background = set("background", flat ? bg : tone(dark ? "#0e1220" : "#f3f5fa"));
  const foreground = set("foreground", flat ? fg : tone(dark ? "#f2f5ff" : "#151c2d"));
  const card = set("card", flat ? bg : dark ? tone("#191f30") : white);
  const cardText = set("card-foreground", foreground);
  set("popover", card);
  set("popover-foreground", cardText);
  set("muted", muted);
  set(
    "muted-foreground",
    flat ? (dark ? "#a3a3a3" : "#595959") : tone(dark ? "#b2bdd6" : "#505d74"),
  );
  // Generate both edges before applying individual colour overrides. The divider
  // is also a pressed fill, so it stays much closer to the surface than the control.
  let edge = flat ? fg : tone(dark ? "#8392b0" : "#747f96");
  let divider = flat ? (dark ? "#262626" : "#e2e2e2") : tone(dark ? "#333e58" : "#dce1ec");
  if (model.borders === "Subtle") {
    divider = mix(divider, muted, 0.6);
    const fills = [muted, ...Object.values(feedback[mode]).map(([fill]) => fill)];
    // Soften the control only as far as the least contrasting surface permits.
    const original = edge;
    for (let step = 1; step <= 20; step++) {
      const softer = mix(original, bg, step / 40);
      if (fills.some((fill) => ratio(softer, fill) < 3)) break;
      edge = softer;
    }
  } else if (model.borders === "Bold") {
    edge = mix(edge, fg, 0.65);
    divider = mix(divider, fg, 0.2);
  } else if (model.borders === "Primary") {
    edge = model[mode].primary ?? seed;
    divider = mix(bg, edge, 0.3);
  }
  const input = set("input", edge);
  set("border", divider);
  set("accent", dark ? "#ffd27a" : "#f5a300");
  set("accent-foreground", black);

  const primary = set("primary", seed);
  const destructive = set("destructive", mono ? fg : dark ? "#ff989d" : "#ba263c");
  set("secondary", mono ? (dark ? "#1a1a1a" : "#f0f0f0") : mix(seed, bg, dark ? 0.78 : 0.9));
  for (const action of actions) {
    const base = colors[action]!;
    const secondary = action === "secondary";
    const text = action + "-foreground";
    const on = set(text, secondary ? (mono ? fg : mix(primary, fg, 0.38)) : contrastInk(base));
    const toward = mono ? on : secondary ? primary : on === white ? black : white;
    set(action + "-hover", mix(base, toward, secondary ? 0.1 : 0.15));
    const pressed = set(action + "-pressed", mix(base, toward, secondary ? 0.17 : 0.3));
    if (secondary && ratio(on, pressed) < 4.5) set(text, fg);
  }
  for (const key of ["selection", "highlight"]) {
    set(key, primary);
    set(key + "-foreground", colors["primary-foreground"]!);
  }
  set("link", primary);
  set("ring", primary);
  set("invalid", destructive);
  for (const [status, [fill, text, statusEdge]] of Object.entries(feedback[mode])) {
    const danger = status === "danger";
    set(status, mono ? background : fill);
    set(status + "-foreground", mono ? (danger ? destructive : foreground) : text);
    set(status + "-border", mono ? (danger ? destructive : input) : statusEdge);
  }
  return colors;
}

export function checks(model: Theme) {
  return (["light", "dark"] as const).flatMap((m) => {
    const colors = palette(model, m);
    const list = [];
    function pair(a: string, b: string, t = 4.5) {
      const fg = colors[a]!;
      const bg = colors[b]!;
      const value = ratio(fg, bg);
      return { m, a, b, t, value, ok: value >= t, fg, bg };
    }

    // The exported palette is opaque, including the resolved hover and pressed mixes.
    // Inactive text, decorative lines and shadows over arbitrary content are out of scope.
    for (const surface of surfaces) {
      if (surface === "card" || surface === "popover")
        list.push(pair(surface + "-foreground", surface));
      for (const text of ["foreground", "muted-foreground", "link", "invalid"]) {
        list.push(pair(text, surface));
      }
      for (const cue of ["input", "ring", "selection", "highlight", "primary"]) {
        list.push(pair(cue, surface, 3));
      }
    }
    // Plain button pressed fill, destructive outline and linked badge hover.
    list.push(
      pair("foreground", "border"),
      pair("destructive", "background"),
      pair("destructive", "muted"),
    );
    for (const action of actions) {
      for (const state of ["", "-hover", "-pressed"]) {
        list.push(pair(action + "-foreground", action + state));
      }
    }
    for (const key of ["selection", "highlight"]) list.push(pair(key + "-foreground", key));
    // Selected rows put both the marker and the release button's ring on secondary.
    list.push(
      pair("accent-foreground", "accent"),
      pair("selection", "secondary", 3),
      pair("ring", "secondary", 3),
    );
    // Alerts and toasts have independent link and message text colours.
    // Toast actions and close controls also put edges and focus rings on the tint.
    for (const status of Object.keys(feedback[m])) {
      list.push(
        pair(status + "-foreground", status),
        pair("link", status),
        pair("input", status, 3),
        pair("ring", status, 3),
      );
      for (const surface of [status, ...surfaces]) list.push(pair(status + "-border", surface, 3));
    }
    return list;
  });
}
