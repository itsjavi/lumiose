// Prototype only. Scoped to this page, with no writes to the app or the user's project.
const lab = document.getElementById("lab");
const $ = (s, root = lab) => root.querySelector(s);
const all = (s, root = lab) => [...root.querySelectorAll(s)];
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const button = (text, fn, cls) => {
  const b = el("button", text, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
};
const hex = /^#[0-9a-f]{6}$/i;
const white = "#ffffff",
  black = "#000000";
const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const mix = (a, b, f) =>
  "#" +
  rgb(a)
    .map((n, i) =>
      Math.round(n + (rgb(b)[i] - n) * f)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const luminance = (color) =>
  rgb(color).reduce((s, c, i) => {
    const x = c / 255;
    return (
      s + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    );
  }, 0.05);
const ratio = (a, b) => Math.max(luminance(a) / luminance(b), luminance(b) / luminance(a));
const modes = ["light", "dark"];
const actions = ["primary", "secondary", "destructive"];
const statuses = ["info", "success", "warning", "danger"];
const groups = {
  Actions: [
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "destructive",
    "destructive-foreground",
  ],
  Surfaces: [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "border",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "link",
  ],
  "Action states": actions.flatMap((k) => [k + "-hover", k + "-pressed"]),
  "Selection & focus": [
    "selection",
    "selection-foreground",
    "highlight",
    "highlight-foreground",
    "input",
    "ring",
    "invalid",
  ],
  Feedback: statuses.flatMap((k) => [k, k + "-foreground", k + "-border"]),
};
const names = {
  background: "Page",
  foreground: "Page text",
  input: "Control edge",
  ring: "Focus ring",
  invalid: "Invalid field",
  border: "Divider",
  accent: "Accent",
  highlight: "Highlight",
  selection: "Selection",
  destructive: "Destructive",
};
const name = (k) =>
  names[k] || k[0].toUpperCase() + k.slice(1).replace("-foreground", " text").replaceAll("-", " ");
const seeds = all(".seed").map((b) => b.dataset.seed);
const initial = (mono = false) => ({
  seed: mono ? black : seeds[0],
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
});
let state = initial(),
  mode = "light",
  variant = "A";
const past = [],
  future = [];
const announce = (message) => {
  $("#note").textContent = message;
};
function palette(model, m) {
  const dark = m === "dark",
    mono = model.mono;
  const bg = dark ? black : white,
    fg = dark ? white : black;
  // A pale seed still needs to make legible links. Keep exact manual role edits below.
  let p = mono ? fg : dark ? mix(model.seed, white, 0.49) : model.seed;
  const surface = dark ? "#191f30" : "#f3f5fa";
  while (ratio(p, surface) < 4.5) p = mix(p, fg, 0.05);
  const c = {
    background: mono ? bg : dark ? "#0e1220" : "#f3f5fa",
    foreground: mono ? fg : dark ? "#f2f5ff" : "#151c2d",
    card: mono ? bg : dark ? "#191f30" : white,
    muted: mono ? (dark ? "#1a1a1a" : "#f0f0f0") : dark ? "#272e42" : "#e7ebf3",
    "muted-foreground": mono ? (dark ? "#a3a3a3" : "#595959") : dark ? "#b2bdd6" : "#505d74",
    input: mono ? fg : dark ? "#8392b0" : "#747f96",
    border: mono ? (dark ? "#262626" : "#e2e2e2") : dark ? "#333e58" : "#dce1ec",
    accent: dark ? "#ffd27a" : "#f5a300",
    "accent-foreground": black,
    primary: p,
    secondary: mono ? (dark ? "#1a1a1a" : "#f0f0f0") : mix(p, bg, dark ? 0.78 : 0.9),
    destructive: mono ? fg : dark ? "#ff989d" : "#ba263c",
  };
  const manual = model[m];
  Object.assign(c, manual);
  const set = (k, v) => {
    c[k] = manual[k] || v;
  };
  set("card-foreground", c.foreground);
  set("popover", c.card);
  set("popover-foreground", c["card-foreground"]);
  for (const k of actions) {
    const on = k + "-foreground";
    set(
      on,
      k === "secondary"
        ? mono
          ? fg
          : mix(c.primary, fg, 0.38)
        : ratio(c[k], white) >= 4.5
          ? white
          : black,
    );
    const toward = mono ? c[on] : k === "secondary" ? c.primary : c[on] === white ? black : white;
    set(k + "-hover", mix(c[k], toward, k === "secondary" ? 0.1 : 0.15));
    set(k + "-pressed", mix(c[k], toward, k === "secondary" ? 0.17 : 0.3));
    if (k === "secondary" && !manual[on] && ratio(c[on], c["secondary-pressed"]) < 4.5) set(on, fg);
  }
  for (const k of ["selection", "highlight"]) {
    set(k, c.primary);
    set(k + "-foreground", c["primary-foreground"]);
  }
  set("link", c.primary);
  set("ring", c.primary);
  set("invalid", c.destructive);
  const tones = dark
    ? [
        ["#142b4c", "#c5deff", "#719fe5"],
        ["#102f28", "#a1e9c6", "#4ca882"],
        ["#392811", "#ffe0a6", "#ce9340"],
        ["#401e2c", "#ffc7d4", "#ef818c"],
      ]
    : [
        ["#eaf1ff", "#193c86", "#4e74b7"],
        ["#e4f7ed", "#12543d", "#27825e"],
        ["#fff3d6", "#70400a", "#ad6713"],
        ["#ffe9ee", "#861635", "#bb4765"],
      ];
  statuses.forEach((s, i) => {
    set(s, mono ? c.background : tones[i][0]);
    set(s + "-foreground", mono ? c.foreground : tones[i][1]);
    set(s + "-border", mono ? (i === 3 ? c.destructive : c.input) : tones[i][2]);
  });
  return c;
}
function checks(model) {
  return modes.flatMap((m) => {
    const c = palette(model, m),
      list = [];
    function test(a, b, t = 4.5) {
      const value = ratio(c[a], c[b]);
      list.push({ m, a, b, t, value, ok: value >= t, fg: c[a], bg: c[b] });
    }
    for (const k of ["background", "card", "popover", "muted"]) {
      test(k === "background" ? "foreground" : k + "-foreground", k);
      if (k !== "muted") test("muted-foreground", k);
      for (const x of ["input", "ring", "selection", "highlight"]) test(x, k, 3);
    }
    for (const k of ["background", "card", "popover"]) {
      test("link", k);
      test("invalid", k);
    }
    for (const k of actions)
      for (const suffix of ["", "-hover", "-pressed"]) test(k + "-foreground", k + suffix);
    for (const k of ["selection", "highlight"]) test(k + "-foreground", k);
    for (const k of statuses) {
      test(k + "-foreground", k);
      for (const s of [k, "background", "card"]) test(k + "-border", s, 3);
    }
    test("foreground", "muted");
    test("primary", "card", 3);
    return list;
  });
}
const fontList = [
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
];
const loadedFonts = new Set();
const family = (face, local = false) => {
  if (face === "System") return "system-ui, sans-serif";
  if (face === "System mono") return "ui-monospace, monospace";
  const fallback = face.includes("Mono")
    ? "monospace"
    : fontList.slice(20, 27).includes(face) || face === "Fraunces"
      ? "Georgia, serif"
      : "sans-serif";
  return '"' + face + (local && face !== "Instrument Serif" ? " Variable" : "") + '", ' + fallback;
};
const chosen = () => [
  ...new Set(
    [state.body, state.heading, state.code].filter(
      (f) => !["System", "System mono", "Follow body"].includes(f),
    ),
  ),
];
function loadFont(f) {
  if (loadedFonts.has(f)) return;
  loadedFonts.add(f);
  const link = el("link");
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=" +
    encodeURIComponent(f).replaceAll("%20", "+") +
    (f === "Instrument Serif" ? "" : ":wght@400;500;600;700") +
    "&display=swap";
  link.addEventListener("error", () => announce(f + " unavailable. Showing a fallback."));
  document.head.append(link);
}
function settings(local = false) {
  const t = state.motion === "Off" ? 0 : 100 / state.speed;
  const blur = state.blur;
  const shadow = (n) =>
    state.depth === "None" || !state.strength
      ? "none"
      : state.depth === "Hard"
        ? n * 3 + "px " + n * 3 + "px 0 rgb(0 0 0 / " + state.strength + "%)"
        : "0 " + n * 2 + "px " + n * 7 + "px " + -n + "px rgb(11 22 46 / " + state.strength + "%)";
  return {
    "font-body": family(state.body, local),
    "font-heading": family(state.heading === "Follow body" ? state.body : state.heading, local),
    "font-code": family(state.code, local),
    "text-size": state.size / 16 + "rem",
    leading: state.leading,
    radius: state.radius + "px",
    "corner-shape": state.shape.toLowerCase(),
    shadow: shadow(1),
    "shadow-overlay": shadow(3),
    "backdrop-blur": blur + "px",
    "duration-fast": Math.round(120 * t) + "ms",
    duration: Math.round(150 * t) + "ms",
    "duration-slow": Math.round(250 * t) + "ms",
    "duration-pulse": Math.round(1500 * t) + "ms",
    ease:
      state.motion === "Linear"
        ? "linear"
        : state.motion === "Expressive"
          ? "cubic-bezier(.2,.8,.2,1)"
          : "ease-out",
  };
}
const fontPackages = () =>
  chosen().map(
    (f) =>
      "@fontsource" +
      (f === "Instrument Serif" ? "" : "-variable") +
      "/" +
      f.toLowerCase().replaceAll(" ", "-"),
  );
function spec() {
  const a = palette(state, "light"),
    b = palette(state, "dark");
  const imports = fontPackages().map((pkg) => '@import "' + pkg + '";');
  const lines = Object.entries(a).map(
    ([k, v]) =>
      "  --lu-" + k + ": " + (v === b[k] ? v : "light-dark(" + v + ", " + b[k] + ")") + ";",
  );
  lines.push(...Object.entries(settings(true)).map(([k, v]) => "  --lu-" + k + ": " + v + ";"));
  return [...imports, ":root {", "  color-scheme: light dark;", ...lines, "}"].join("\n");
}
const fields = new Map(),
  settingsFields = new Map();
function makeRoles() {
  for (const [section, roles] of Object.entries(groups)) {
    const detail = el("details"),
      summary = el("summary", section),
      dots = el("span", undefined, "summaryDots");
    detail.open = section === "Actions";
    summary.append(dots);
    detail.append(summary);
    roles.forEach((k) => {
      if (!k.includes("-") || k.endsWith("-hover")) {
        const dot = el("i");
        dot.dataset.dot = k;
        dots.append(dot);
      }
      const row = el("div", undefined, "role"),
        label = el("label", name(k)),
        chip = el("label", undefined, "chip"),
        sw = el("input"),
        val = el("input", undefined, "hex"),
        issue = el("span", "", "issue");
      sw.type = "color";
      sw.setAttribute("aria-label", name(k) + " picker");
      chip.append(sw);
      row.title = "--lu-" + k;
      val.id = "val-" + k;
      label.htmlFor = val.id;
      val.maxLength = 7;
      val.spellcheck = false;
      val.autocomplete = "off";
      issue.id = "issue-" + k;
      val.setAttribute("aria-describedby", issue.id);
      const clear = button("", () =>
        edit(
          () => {
            delete state[mode][k];
            // Return focus to the entry before its reset button becomes disabled.
            if (document.activeElement === clear) val.focus();
          },
          name(k) + " follows the palette again.",
        ),
      );
      clear.append($("#reset svg").cloneNode(true));
      clear.title = "Reset " + name(k).toLowerCase();
      clear.setAttribute("aria-label", clear.title);
      const update = (v, live) => {
        if (!v.startsWith("#")) v = "#" + v;
        val.setAttribute("aria-invalid", String(!hex.test(v)));
        if (!hex.test(v)) return;
        edit(
          () => {
            state[mode][k] = v.toLowerCase();
          },
          name(k) + " override · " + mode,
          live ? k : "",
        );
      };
      sw.addEventListener("input", () => update(sw.value, true));
      sw.addEventListener("change", () => {
        last = "";
      });
      val.addEventListener("input", () => update(val.value.trim(), true));
      val.addEventListener("blur", () => {
        last = "";
        val.value = palette(state, mode)[k].toUpperCase();
        val.removeAttribute("aria-invalid");
      });
      val.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === "Escape") val.blur();
      });
      row.append(chip, label, val, clear, issue);
      detail.append(row);
      fields.set(k, { detail, row, chip, sw, val, clear, issue });
    });
    $("#roles").append(detail);
  }
}
function makeSetting(id, title, options, unit = "") {
  const isSelect = typeof options[0] === "string";
  const label = el("div", undefined, "setting"),
    header = el("label", title),
    out = el("output");
  const node = el(isSelect ? "select" : "input");
  node.id = "setting-" + id;
  header.htmlFor = node.id;
  const clear = button(
    "",
    () =>
      edit(() => {
        state.locked = state.locked.filter((key) => key !== id);
        state[id] = initial(state.mono)[id];
        node.focus();
      }, title + " reset"),
    "reset-setting",
  );
  clear.append($("#reset svg").cloneNode(true));
  clear.title = "Reset " + title.toLowerCase() + " and include it in shuffles";
  clear.setAttribute("aria-label", clear.title);
  node.setAttribute("aria-label", title);
  if (isSelect) {
    options.forEach((o) => node.add(new Option(o, o)));
  } else {
    node.type = "range";
    [node.min, node.max, node.step] = options;
    header.append(out);
  }
  node.addEventListener("input", () =>
    edit(
      () => {
        state[id] = isSelect ? node.value : Number(node.value);
        if (!state.locked.includes(id)) state.locked.push(id);
        if (
          id === "depth" &&
          state.depth !== "None" &&
          !state.strength &&
          !state.locked.includes("strength")
        )
          state.strength = 16;
      },
      title + " · " + node.value + unit,
      isSelect ? "" : id,
    ),
  );
  node.addEventListener("change", () => {
    last = "";
  });
  settingsFields.set(id, { node, out, unit, clear });
  label.append(header, clear, node);
  return label;
}
function initTools() {
  makeRoles();
  const specimen = el("div", undefined, "specimen");
  specimen.append(
    el("b", "Aa 123"),
    el("span", "The midnight sessions"),
    el("small", "const bpm = 92"),
  );
  $("#typepanel").append(
    specimen,
    makeSetting("body", "Body", fontList),
    makeSetting("heading", "Headings", ["Follow body", ...fontList]),
    makeSetting("code", "Code", ["System mono", "Geist Mono", "JetBrains Mono"]),
    makeSetting("size", "Text size", [14, 20, 1], "px"),
    makeSetting("leading", "Line height", [1.3, 1.9, 0.05]),
  );
  $("#effectpanel").append(
    makeSetting("shape", "Corner shape", ["Round", "Squircle", "Bevel", "Scoop"]),
    makeSetting("radius", "Radius", [0, 28, 1], "px"),
    makeSetting("depth", "Shadows", ["None", "Soft", "Hard"]),
    makeSetting("strength", "Shadow strength", [0, 60, 1], "%"),
    makeSetting("blur", "Backdrop blur", [0, 24, 1], "px"),
    makeSetting("motion", "Motion", ["Off", "Natural", "Linear", "Expressive"]),
    makeSetting("speed", "Speed", [50, 175, 25], "%"),
    button(
      "Open dialog",
      () => {
        scene("Dashboard");
        $(".settings [commandfor]").click();
      },
      "try",
    ),
  );
  if (!CSS.supports("corner-shape", "bevel"))
    $("#effectpanel").prepend(el("p", "This browser previews rounded corners only.", "tip"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("#effectpanel").prepend(el("p", "Your system has reduced motion enabled.", "tip"));
  $("#customColor").addEventListener("input", (e) =>
    edit(
      () => {
        state.seed = e.target.value;
        state.mono = false;
      },
      "Updated both palettes · overrides kept",
      "seed",
    ),
  );
  $("#customColor").addEventListener("change", () => {
    last = "";
  });
  $(".colorstart").append(
    button(
      "Edit colors",
      () => {
        const expand = lab.dataset.expanded !== "yes";
        lab.dataset.expanded = expand ? "yes" : "no";
        $(".choose-panel").textContent = expand ? "Hide colors" : "Edit colors";
      },
      "choose-panel",
    ),
  );
  const help = el("p", "Use the targets in the preview to find a setting.", "pick-control");
  $(".tooltabs").after(help);
  const open = button(
    "",
    () => {
      lab.dataset.expanded = lab.dataset.expanded === "yes" ? "no" : "yes";
    },
    "pick-control",
  );
  open.append($('[data-tool-tab="Effects"] svg').cloneNode(true));
  open.setAttribute("aria-label", "Toggle inspector");
  $(".viewbar").prepend(open);
  for (const target of all("[data-inspect]")) {
    const k = target.dataset.inspect;
    const b = button(
      "",
      () => {
        lab.dataset.expanded = "yes";
        if (fields.has(k)) reveal(k);
        else tool(k === "font" ? "Type" : "Effects");
        if (innerWidth < 901) $(".tools").scrollIntoView({ block: "center" });
      },
      "target",
    );
    b.setAttribute("aria-label", "Edit " + name(k));
    b.append($('[data-tool-tab="Effects"] svg').cloneNode(true));
    target.append(b);
  }
}
function render() {
  chosen().forEach(loadFont);
  const theme = settings(),
    current = palette(state, mode);
  for (const preview of all(".draft")) {
    const m = variant === "B" ? (preview.dataset.side === "left" ? "light" : "dark") : mode;
    preview.style.colorScheme = m;
    for (const [k, v] of Object.entries({ ...palette(state, m), ...theme }))
      preview.style.setProperty("--lu-" + k, v);
    $(".sample", preview).dataset.motion = state.motion.toLowerCase();
    const toggle = $(".dialog-mode", preview);
    toggle.hidden = variant === "B";
    toggle.textContent = mode === "light" ? "Dark preview" : "Light preview";
  }
  for (const b of all("[data-mode]"))
    b.setAttribute("aria-pressed", String(mode === b.dataset.mode));
  for (const b of all(".seed"))
    b.setAttribute("aria-pressed", String(b.dataset.seed === state.seed));
  for (const dot of all("[data-dot]")) dot.style.setProperty("--sw", current[dot.dataset.dot]);
  $("#customColor").value = state.seed;
  $(".custom-color").style.setProperty("--sw", state.seed);
  $(".custom-color").classList.toggle("active", !state.mono && !seeds.includes(state.seed));
  $("#preset").value = state.mono ? "mono" : state.seed === seeds[0] ? "blue" : "custom";
  for (const [id, { node, out, unit, clear }] of settingsFields) {
    clear.disabled = !state.locked.includes(id);
    node.value = state[id];
    out.textContent = state[id] + unit;
  }
  $(".specimen b").style.fontFamily = theme["font-heading"];
  $(".specimen span").style.fontFamily = theme["font-body"];
  $(".specimen small").style.fontFamily = theme["font-code"];
  $("#setting-strength").disabled = state.depth === "None";
  $("#setting-speed").disabled = state.motion === "Off";
  const results = checks(state),
    errors = results.filter((item) => !item.ok);
  for (const [k, entry] of fields) {
    const { chip, sw, val, clear, issue } = entry;
    chip.style.setProperty("--sw", current[k]);
    sw.value = current[k];
    if (document.activeElement !== val || !state[mode][k]) {
      val.value = current[k].toUpperCase();
      val.removeAttribute("aria-invalid");
    }
    clear.disabled = !state[mode][k];
    const fail = errors.find((item) => item.m === mode && (item.a === k || item.b === k));
    issue.hidden = !fail;
    issue.textContent = fail
      ? fail.value.toFixed(2) +
        ":1 with " +
        name(fail.a === k ? fail.b : fail.a) +
        " · needs " +
        fail.t +
        ":1"
      : "";
  }
  $("#health").textContent = errors.length
    ? errors.length + " contrast " + (errors.length === 1 ? "issue" : "issues")
    : results.length + " pairs pass · Both modes";
  $("#audit").classList.toggle("warn", !!errors.length);
  $("#undo").disabled = !past.length;
  $("#redo").disabled = !future.length;
}
let last = "";
function edit(fn, caption, key = "") {
  if (!key || key !== last) past.push(structuredClone(state));
  last = key;
  future.length = 0;
  fn();
  announce(caption);
  render();
}
function restore(from, to) {
  if (!from.length) return;
  last = "";
  to.push(state);
  state = from.pop();
  render();
  announce(from === past ? "Undone" : "Redone");
}
function tool(tab) {
  lab.dataset.tool = tab;
  for (const [i, s] of ["Palette", "Type", "Effects"].entries()) {
    $(["#palette", "#typepanel", "#effectpanel"][i]).hidden = s !== tab;
    $('[data-tool-tab="' + s + '"]').setAttribute("aria-pressed", String(tab === s));
  }
  $("#controls").scrollTop = 0;
}
function reveal(k) {
  if (variant === "B") layout("A");
  lab.dataset.expanded = "yes";
  $(".choose-panel").textContent = "Hide colors";
  tool("Palette");
  const item = fields.get(k);
  item.detail.open = true;
  item.val.focus({ preventScroll: true });
  item.val.select();
  // Keep the surrounding text and border controls in view with the chosen swatch.
  const panel = $("#controls");
  const rect = panel.getBoundingClientRect();
  panel.scrollTop += item.row.getBoundingClientRect().top - rect.top - rect.height / 2;
  item.row.scrollIntoView({ block: "nearest" });
}
function scene(s) {
  for (const node of all("[data-scene]")) node.hidden = node.dataset.scene !== s;
  for (const node of all("[data-view]"))
    node.setAttribute("aria-pressed", String(node.dataset.view === s));
}
const variants = ["A", "B", "C"];
// Short-lived review bookmarks. Keep these out of the installation examples.
function bookmark() {
  const result = el("div", undefined, "bookmark");
  if (!["http:", "https:", "file:"].includes(location.protocol)) return result;
  result.append(
    button(
      location.protocol === "file:" ? "Save to address bar" : "Copy draft link",
      async (e) => {
        const u = new URL(location.href);
        u.hash =
          "study-" +
          btoa(JSON.stringify({ state, mode })).replaceAll("+", "-").replaceAll("/", "_");
        if (location.protocol === "file:") {
          location.hash = u.hash;
          e.currentTarget.textContent = "Bookmark this address to reopen";
          return;
        }
        const b = e.currentTarget;
        try {
          await navigator.clipboard.writeText(u.href);
          b.textContent = "Draft link copied";
        } catch {
          const box = el("input");
          box.readOnly = true;
          box.value = u.href;
          box.setAttribute("aria-label", "Draft link");
          result.replaceChildren(box);
          box.select();
        }
      },
      "try",
    ),
  );
  return result;
}
const validColor = (v) => typeof v === "string" && hex.test(v);
const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function requireValidDraft(ok) {
  if (!ok) throw new Error("Invalid draft");
}
function loadDraft() {
  if (!location.hash.startsWith("#study-")) return;
  try {
    requireValidDraft(location.hash.length < 6000);
    const data = JSON.parse(atob(location.hash.slice(7).replaceAll("-", "+").replaceAll("_", "/")));
    const next = data.state;
    requireValidDraft(
      modes.includes(data.mode) &&
        record(next) &&
        typeof next.mono === "boolean" &&
        validColor(next.seed),
    );
    for (const m of modes) {
      requireValidDraft(record(next[m]));
      for (const [role, color] of Object.entries(next[m]))
        requireValidDraft(fields.has(role) && validColor(color));
    }
    requireValidDraft(
      Array.isArray(next.locked) &&
        next.locked.length <= settingsFields.size &&
        next.locked.every((key) => settingsFields.has(key)),
    );
    for (const [id, { node }] of settingsFields) {
      const value = next[id];
      if (node.tagName === "SELECT")
        requireValidDraft([...node.options].some((o) => o.value === value));
      else
        requireValidDraft(
          Number.isFinite(value) &&
            value >= Number(node.min) &&
            value <= Number(node.max) &&
            Math.abs((value - node.min) / node.step - Math.round((value - node.min) / node.step)) <
              0.00001,
        );
    }
    requireValidDraft(Object.keys(next).length === Object.keys(initial()).length);
    state = next;
    mode = data.mode;
    announce("Draft restored");
  } catch {
    announce("Couldn’t open this draft. Showing Blue.");
  }
}
function layout(v) {
  variant = variants.includes(v) ? v : "A";
  lab.dataset.layout = variant;
  lab.dataset.expanded = "no";
  $("#layoutlabel").textContent = { A: "A · Sidebar", B: "B · Compare", C: "C · Inspector" }[
    variant
  ];
  $(".choose-panel").textContent = "Edit colors";
  try {
    const u = new URL(location.href);
    u.searchParams.set("variant", variant);
    history.replaceState(null, "", u);
  } catch {}
  render();
}
function shift(n) {
  layout(variants[(variants.indexOf(variant) + 3 + n) % 3]);
}
$("#next").addEventListener("click", () => shift(1));
$("#prev").addEventListener("click", () => shift(-1));
document.addEventListener("keydown", (e) => {
  if (
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.closest("input,textarea,select,[contenteditable],dialog") ||
    $("dialog[open]")
  )
    return;
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    shift(e.key === "ArrowLeft" ? -1 : 1);
  }
});
for (const node of all("[data-tool-tab]"))
  node.addEventListener("click", () => tool(node.dataset.toolTab));
for (const node of all("[data-view]"))
  node.addEventListener("click", () => scene(node.dataset.view));
for (const node of all("[data-mode]"))
  node.addEventListener("click", () => {
    mode = node.dataset.mode;
    render();
  });
for (const node of all("[data-seed]"))
  node.addEventListener("click", () =>
    edit(() => {
      state.seed = node.dataset.seed;
      state.mono = false;
    }, "Updated both palettes · overrides kept"),
  );
function preserveEdits(next) {
  for (const id of state.locked) next[id] = state[id];
  return { ...next, locked: state.locked, light: state.light, dark: state.dark };
}
$("#preset").addEventListener("change", () =>
  edit(() => {
    state = preserveEdits(initial($("#preset").value === "mono"));
  }, "Preset applied · overrides kept"),
);
$("#undo").addEventListener("click", () => restore(past, future));
$("#redo").addEventListener("click", () => restore(future, past));
const modal = $("#details"),
  body = $("#modalBody");
function show(title, ...contents) {
  $("#modalTitle").textContent = title;
  body.replaceChildren(...contents);
  modal.setAttribute("aria-labelledby", "modalTitle");
  if (!modal.open) modal.showModal();
}
$("#dismiss").addEventListener("click", () => modal.close());
modal.addEventListener("close", () => {
  modal.scrollTop = 0;
});
$("#reset").addEventListener("click", () =>
  show(
    "Reset this theme?",
    el("p", "Restore the blue preset and remove your overrides in both modes. You can undo this."),
    button(
      "Reset theme",
      () => {
        modal.close();
        edit(() => {
          state = initial();
        }, "Reset to Blue");
      },
      "try",
    ),
  ),
);
function overrideFor(m, k) {
  if (state[m][k]) return k;
  const parent =
    {
      selection: "primary",
      highlight: "primary",
      ring: "primary",
      link: "primary",
      invalid: "destructive",
      "selection-foreground": "primary-foreground",
      "highlight-foreground": "primary-foreground",
      popover: "card",
      "popover-foreground": "card-foreground",
      "card-foreground": "foreground",
    }[k] || k.replace(/-(hover|pressed|foreground)$/, "");
  return parent === k ? null : overrideFor(m, parent);
}
// Lead with direct conflicts before downstream roles that inherit their colours.
const manualCount = ({ m, a, b }) => Number(Boolean(state[m][a])) + Number(Boolean(state[m][b]));
function report(blocked = false) {
  const list = checks(state),
    bad = list.filter((item) => !item.ok).toSorted((x, y) => manualCount(y) - manualCount(x)),
    results = el("div");
  for (const item of [...bad, ...list.filter((pair) => pair.ok)]) {
    const { m, a, b, fg, bg, value, t, ok } = item;
    const pair = el("span", undefined, "swatchpair");
    for (const c of [fg, bg]) {
      const n = el("i");
      n.style.background = c;
      pair.append(n);
    }
    const row = el("div", undefined, "score" + (ok ? "" : " fail"));
    row.append(
      pair,
      el("span", m + " · " + name(a) + " on " + name(b)),
      el("b", value.toFixed(2) + ":1 / " + t + ":1"),
    );
    if (!ok) {
      const key = overrideFor(m, a) || overrideFor(m, b) || a;
      const editPair = button("Edit", () => {
        modal.close();
        mode = m;
        render();
        reveal(key);
      });
      editPair.setAttribute("aria-label", "Edit " + name(key) + " in " + m + " mode");
      row.append(editPair);
    }
    results.append(row);
  }
  const conflicts = [
    ...new Set(
      bad.flatMap(({ m, a, b }) =>
        [a, b]
          .map((k) => overrideFor(m, k))
          .filter(Boolean)
          .map((k) => m + " · " + name(k)),
      ),
    ),
  ];
  show(
    blocked
      ? "Shuffle kept your theme"
      : bad.length
        ? "Contrast needs attention"
        : "Contrast checks",
    el(
      "p",
      blocked
        ? "No tested palette passed. Try resetting " +
            (conflicts.join(" or ") || "a conflicting override") +
            ", then shuffle again."
        : list.length +
            " text and control pairs across both modes. A warning won’t prevent export.",
      "tip",
    ),
    results,
  );
}
$("#audit").addEventListener("click", () => report());
const pick = (list) => list[Math.floor(Math.random() * list.length)];
$("#random").addEventListener("click", () => {
  const candidates = seeds.filter((c) => c !== state.seed);
  while (candidates.length) {
    const [seed] = candidates.splice(Math.floor(Math.random() * candidates.length), 1);
    const candidate = preserveEdits({
      ...state,
      seed,
      mono: false,
      radius: pick([0, 5, 9, 16, 22]),
      shape: pick(["Round", "Bevel", "Squircle"]),
      depth: pick(["Soft", "Hard", "None"]),
      strength: pick([10, 16, 25]),
      blur: pick([0, 4, 10]),
      motion: pick(["Natural", "Expressive", "Linear"]),
      heading: pick(["Follow body", "Fraunces", "Space Grotesk", "Pixelify Sans"]),
    });
    if (checks(candidate).every((x) => x.ok)) {
      edit(() => {
        state = candidate;
      }, "Shuffled · overrides kept");
      return;
    }
  }
  report(true);
});
$("#export").addEventListener("click", () => {
  const pre = el("pre", spec()),
    copy = button(
      "Copy CSS",
      async () => {
        try {
          await navigator.clipboard.writeText(pre.textContent);
          copy.textContent = "Copied";
        } catch {
          const selection = getSelection();
          selection.selectAllChildren(pre);
          copy.textContent = "CSS selected";
        }
      },
      "try",
    );
  const fonts = fontPackages();
  const info = el(
    "p",
    "Prototype · The CSS below uses proposed tokens. The installer commands are planned and aren’t active yet.",
    "tip",
  );
  const commands = el(
    "pre",
    "pnpm create lumiose my-app --theme '<link>'\nnpx lumiose ui theme '<link>'" +
      (fonts.length ? "\n\npnpm add " + fonts.join(" ") : ""),
  );
  show("Get theme", info, bookmark(), commands, el("b", "src/ui-theme.css"), pre, copy);
});
for (const s of all(".sample")) {
  const find = (selector) => $(selector, s);
  const input = find(".settings input.lu-input");
  const switches = all(".settings .lu-switch", s);
  find(".dialog-mode").addEventListener("click", () => {
    mode = mode === "light" ? "dark" : "light";
    render();
  });
  const saved = () => [input.value, ...switches.map((n) => n.checked)];
  let snapshot = saved();
  const update = (title, message) => {
    find(".saved [data-title]").textContent = title;
    find(".saved p").textContent = message;
  };
  find(".cancel").addEventListener("click", () => {
    input.value = snapshot[0];
    switches.forEach((n, i) => {
      n.checked = snapshot[i + 1];
    });
    update("Changes reverted", "Your last saved settings are active.");
  });
  find(".settings [commandfor]").addEventListener("click", (e) => {
    if (!input.reportValidity()) {
      e.preventDefault();
      return;
    }
    find(".settings dialog p").textContent =
      "Update “" +
      input.value +
      "” and make it " +
      (switches[0].checked ? "public" : "private") +
      "?";
  });
  find(".confirm").addEventListener("click", () => {
    snapshot = saved();
    update(
      "Changes saved",
      input.value +
        " · " +
        (switches[0].checked ? "Public" : "Private") +
        (switches[1].checked ? " · Downloads on" : ""),
    );
  });
  find(".expand").addEventListener("click", (e) => {
    const more = e.currentTarget.textContent === "View all";
    all(".track", s)
      .slice(3)
      .forEach((n) => {
        n.hidden = !more;
      });
    e.currentTarget.textContent = more ? "Show less" : "View all";
  });
  find(".period").addEventListener("change", (e) => {
    const long = e.target.selectedIndex === 1;
    find(".stat strong").textContent = long ? "92,145" : "24,680";
    find(".stat span").lastChild.textContent = long ? "8.2%" : "12.8%";
    find(".days").replaceChildren(
      ...(long
        ? ["Week 1", "Week 2", "Week 3", "Week 4"]
        : "Mon Tue Wed Thu Fri Sat Sun".split(" ")
      ).map((day) => el("span", day)),
    );
    const path = long
      ? "M1 118 C52 75 66 103 104 90 S143 29 194 51 S265 100 310 47 S362 9 398 19"
      : "M1 104 C20 101 39 63 64 68 S106 98 131 83 S173 22 198 34 S236 69 264 55 S306 13 330 25 S369 41 398 7";
    find(".line").setAttribute("d", path);
    find(".area").setAttribute("d", path + "V124H1Z");
    find(".plot").setAttribute(
      "aria-label",
      long ? "Streams over four weeks" : "Streams over seven days",
    );
  });
  find(".articleLink").addEventListener("click", (e) => {
    e.preventDefault();
    scene("Dashboard");
    find(".expand").focus();
  });
  find(".discard").addEventListener("click", () => {
    find(".feedback-result").textContent = "Draft discarded in this preview.";
  });
  find(".retry").addEventListener("click", () => {
    find(".feedback-result").textContent = "Review requested.";
  });
  for (const b of all(".samples button[data-state]", s))
    b.addEventListener("click", () =>
      announce(b.dataset.variant + " · " + b.dataset.state + " activated"),
    );
}
initTools();
loadDraft();
layout(new URLSearchParams(location.search).get("variant") || "A");
