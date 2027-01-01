import { activeTheme, setTheme, watchTheme } from "@lumiose/site-kit/theme";
import {
  baseColor,
  borderStyles,
  checks,
  chosen,
  contrastInk,
  fontList,
  fontPackages,
  initial,
  palette,
  parseThemeLink,
  settings,
  shadowSizes,
  themeCss,
  themeLink,
  type Theme,
} from "@lumiose/cli/internal/ui/theme-model.ts";
type Mode = "light" | "dark";
type Setting = Theme["locked"][number];
const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const button = (text: string, fn: () => void, cls?: string) => {
  const b = el("button", text, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
};
const hex = /^#[0-9a-f]{6}$/i;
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
  Borders: ["input", "border"],
  Surfaces: [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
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
    "ring",
    "invalid",
  ],
  Feedback: statuses.flatMap((k) => [k, k + "-foreground", k + "-border"]),
};
const names: Record<string, string> = {
  background: "Page",
  foreground: "Page text",
  input: "Controls & popups",
  ring: "Focus ring",
  invalid: "Invalid field",
  border: "Divider",
  accent: "Accent",
  highlight: "Highlight",
  selection: "Selection",
  destructive: "Destructive",
};
const name = (k: string) =>
  names[k] || k[0]!.toUpperCase() + k.slice(1).replace("-foreground", " text").replaceAll("-", " ");

type Pair = ReturnType<typeof checks>[number];
type ColorField = {
  detail: HTMLDetailsElement;
  row: HTMLDivElement;
  chip: HTMLLabelElement;
  sw: HTMLInputElement;
  val: HTMLInputElement;
  clear: HTMLButtonElement;
  issue: HTMLSpanElement;
};
type SettingField = {
  node: HTMLInputElement | HTMLSelectElement;
  out: HTMLOutputElement;
  unit: string;
  clear: HTMLButtonElement;
};
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
function snippet(title: string, text: string) {
  const box = el("section", undefined, "snippet"),
    header = el("div", undefined, "row"),
    status = el("span", "", "copy-status"),
    code = el("pre", text);
  status.setAttribute("role", "status");
  code.tabIndex = 0;
  const copy = button(
    "Copy",
    async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = "Copied to clipboard.";
      } catch {
        code.focus();
        getSelection()?.selectAllChildren(code);
        status.textContent = "Text selected. Copy it manually.";
      }
    },
    "try",
  );
  copy.setAttribute("aria-label", "Copy " + title);
  header.append(el("strong", title), copy);
  box.append(header, code, status);
  return box;
}

export function mountEditor() {
  const lab = $("#lab");
  const pickers = all("[data-color-picker]", lab);
  const swatches = (kind: string) =>
    all(`[data-color-picker="${kind}"] .seed`, lab).map((node) => node.dataset.color!);
  const seeds = swatches("primary");
  const bases = swatches("base");
  let state = initial(),
    mode = activeTheme(),
    compare = false;
  const past: Theme[] = [],
    future: Theme[] = [];
  const announce = (message: string) => {
    $("#note").textContent = message;
  };
  const fonts = new Map<string, HTMLLinkElement>();
  function syncFonts() {
    const active = chosen(state);
    for (const [family, link] of fonts) {
      if (active.includes(family)) continue;
      link.remove();
      fonts.delete(family);
    }
    for (const f of active) {
      if (fonts.has(f)) continue;
      const link = el("link");
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=" +
        encodeURIComponent(f).replaceAll("%20", "+") +
        (f === "Instrument Serif" ? ":wght@400" : ":wght@400..700") +
        "&display=swap";
      link.addEventListener("error", () => {
        if (fonts.get(f) === link) announce(f + " unavailable. Showing a fallback.");
      });
      document.head.append(link);
      fonts.set(f, link);
    }
  }
  const fields = new Map<string, ColorField>(),
    settingsFields = new Map<Setting, SettingField>();
  function makeRoles() {
    for (const [section, roles] of Object.entries(groups)) {
      const detail = el("details"),
        summary = el("summary", section),
        dots = el("span", undefined, "summaryDots");
      detail.open = section === "Actions";
      summary.append(dots);
      detail.append(summary);
      if (section === "Borders")
        detail.append(makeSetting("borders", "Border preset", borderStyles));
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
          issue = el("span", "", "issue"),
          format = el("span", "", "issue");
        sw.type = "color";
        sw.setAttribute("aria-label", name(k) + " picker");
        chip.append(sw);
        row.title = "--lu-" + k;
        val.id = "val-" + k;
        label.htmlFor = val.id;
        val.spellcheck = false;
        val.autocomplete = "off";
        issue.id = "issue-" + k;
        format.id = "format-" + k;
        format.setAttribute("role", "status");
        val.setAttribute("aria-describedby", format.id + " " + issue.id);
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
        const update = (v: string, live: boolean) => {
          if (!v.startsWith("#")) v = "#" + v;
          if (!hex.test(v)) {
            val.setAttribute("aria-invalid", "true");
            format.textContent = "Enter six hex digits, for example #2255DB.";
            return;
          }
          format.textContent = "";
          val.removeAttribute("aria-invalid");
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
          val.value = palette(state, mode)[k]!.toUpperCase();
          format.textContent = "";
          val.removeAttribute("aria-invalid");
        });
        val.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === "Escape") val.blur();
        });
        row.append(chip, label, val, clear, format, issue);
        detail.append(row);
        fields.set(k, { detail, row, chip, sw, val, clear, issue });
      });
      $("#roles").append(detail);
    }
  }
  function makeSetting<K extends Setting>(
    id: K,
    title: string,
    options: readonly string[] | readonly [number, number, number],
    unit = "",
  ) {
    const isSelect = typeof options[0] === "string";
    const label = el("div", undefined, "setting"),
      header = el("label", title),
      out = el("output");
    // The same server-rendered Lumiose Select as the preset and block pickers.
    const node = isSelect
      ? ($<HTMLSelectElement>(
          "select",
          $<HTMLTemplateElement>("#setting-select").content,
        ).cloneNode(false) as HTMLSelectElement)
      : el("input");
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
    if (node instanceof HTMLSelectElement) {
      options.forEach((o) => node.add(new Option(String(o), String(o))));
    } else {
      node.type = "range";
      node.min = String(options[0]);
      node.max = String(options[1]);
      node.step = String(options[2]);
      header.append(out);
    }
    node.addEventListener("input", () =>
      edit(
        () => {
          state[id] = (isSelect ? node.value : Number(node.value)) as Theme[K];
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
    const shadows = el("div", undefined, "shadow-sample");
    shadows.append(el("span", "Card", "lu-card"), el("span", "Popup", "lu-popover"));
    $("#effectpanel").append(
      makeSetting("density", "Spacing", ["Compact", "Default", "Spacious"]),
      makeSetting("shape", "Corner shape", ["Round", "Squircle", "Bevel", "Scoop"]),
      makeSetting("radius", "Radius", [0, 28, 1], "px"),
      makeSetting("depth", "Shadows", ["None", "Soft", "Hard"]),
      shadows,
      makeSetting("strength", "Shadow strength", [0, 60, 1], "%"),
      makeSetting("shadowSize", "Shadow size", shadowSizes, "%"),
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
    for (const picker of pickers) {
      const kind = picker.dataset.colorPicker;
      function update(color: string, key = "") {
        edit(
          () => {
            if (kind === "base") {
              state.base = color;
            } else {
              // Leaving Monochrome through the primary picker keeps its flat surfaces.
              if (state.mono) state.base = baseColor(state);
              state.mono = false;
              state.seed = color;
            }
          },
          "Updated both palettes · overrides kept",
          key,
        );
      }
      for (const node of all(".seed", picker))
        node.addEventListener("click", () => update(node.dataset.color!));
      const input = $<HTMLInputElement>('input[type="color"]', picker);
      input.addEventListener("input", () => update(input.value, kind));
      input.addEventListener("change", () => {
        last = "";
      });
    }
  }
  function render() {
    syncFonts();
    lab.toggleAttribute("data-comparing", compare);
    $("#compare").setAttribute("aria-pressed", String(compare));
    const theme = settings(state);
    const palettes = { light: palette(state, "light"), dark: palette(state, "dark") };
    const current = palettes[mode];
    for (const preview of all(".draft, .shadow-sample", lab)) {
      const m =
        compare && preview.dataset.side
          ? preview.dataset.side === "left"
            ? "light"
            : "dark"
          : mode;
      preview.style.colorScheme = m;
      for (const [k, v] of Object.entries({ ...palettes[m], ...theme }))
        preview.style.setProperty("--lu-" + k, String(v));
    }
    for (const scale of all("[data-scale]")) {
      const colors = palettes[scale.dataset.scale as Mode];
      for (const swatch of all("[data-tone]", scale)) {
        const key = swatch.dataset.tone!;
        swatch.style.backgroundColor = colors[key]!;
        swatch.title = name(key) + " · " + colors[key]!.toUpperCase();
      }
    }
    const count = Object.keys(state.light).length + Object.keys(state.dark).length;
    $("#overrides").textContent =
      (count ? count + (count === 1 ? " override · " : " overrides · ") : "") + "Editing " + mode;
    for (const picker of pickers) {
      const base = picker.dataset.colorPicker === "base";
      const color = base ? baseColor(state) : state.seed.toLowerCase();
      const mono = base ? color === "#000000" : state.mono;
      let label = mono ? "Monochrome" : "";
      for (const swatch of all(".seed", picker)) {
        const selected = !mono && swatch.dataset.color === color;
        swatch.setAttribute("aria-pressed", String(selected));
        if (selected) label = swatch.title;
      }
      $("[data-choice]", picker).textContent = label || color.toUpperCase();
      $<HTMLInputElement>('input[type="color"]', picker).value = color;
      const custom = $(".custom-color", picker);
      custom.style.setProperty("--sw", color);
      custom.style.setProperty("--sw-ink", contrastInk(color));
      custom.classList.toggle("active", !label);
    }
    for (const dot of all("[data-dot]")) dot.style.setProperty("--sw", current[dot.dataset.dot!]!);
    const base = baseColor(state);
    $<HTMLSelectElement>("#preset").value =
      state.mono && base === "#000000"
        ? "mono"
        : !state.mono && state.seed === seeds[0] && base === bases[0]
          ? "blue"
          : "custom";
    for (const [id, { node, out, unit, clear }] of settingsFields) {
      clear.disabled = !state.locked.includes(id);
      node.value = String(state[id]);
      out.textContent = state[id] + unit;
      if (unit) node.setAttribute("aria-valuetext", out.textContent);
    }
    $(".specimen b").style.fontFamily = theme["font-heading"];
    $(".specimen span").style.fontFamily = theme["font-body"];
    $(".specimen small").style.fontFamily = theme["font-code"];
    for (const node of all<HTMLInputElement>("#setting-strength, #setting-shadowSize"))
      node.disabled = state.depth === "None";
    $<HTMLInputElement>("#setting-speed").disabled = state.motion === "Off";
    const results = checks(state),
      errors = results.filter((item) => !item.ok);
    for (const [k, entry] of fields) {
      const { chip, sw, val, clear, issue } = entry;
      chip.style.setProperty("--sw", current[k]!);
      sw.value = current[k]!;
      if (document.activeElement !== val || !state[mode][k]) {
        val.value = current[k]!.toUpperCase();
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
    $<HTMLButtonElement>("#undo").disabled = !past.length;
    $<HTMLButtonElement>("#redo").disabled = !future.length;
  }
  let last = "";
  function edit(fn: () => void, caption: string, key = "") {
    if (!key || key !== last) past.push(structuredClone(state));
    last = key;
    future.length = 0;
    fn();
    announce(caption);
    render();
  }
  function restore(from: Theme[], to: Theme[]) {
    if (!from.length) return;
    last = "";
    to.push(state);
    state = from.pop()!;
    render();
    announce(from === past ? "Undone" : "Redone");
  }
  function tool(tab: string) {
    lab.dataset.tool = tab;
    for (const [i, s] of ["Palette", "Type", "Effects"].entries()) {
      $(["#palette", "#typepanel", "#effectpanel"][i]!).hidden = s !== tab;
      $('[data-tool-tab="' + s + '"]').setAttribute("aria-pressed", String(tab === s));
    }
    $("#controls").scrollTop = 0;
  }
  function reveal(k: string) {
    setPanel(true);
    $<HTMLDetailsElement>("#advanced").open = true;
    tool("Palette");
    const item = fields.get(k)!;
    item.detail.open = true;
    item.val.focus({ preventScroll: true });
    item.val.select();
    // Keep the surrounding text and border controls in view with the chosen swatch.
    const panel = $("#controls");
    const rect = panel.getBoundingClientRect();
    panel.scrollTop += item.row.getBoundingClientRect().top - rect.top - rect.height / 2;
    item.row.scrollIntoView({ block: "nearest" });
  }

  const examples = $<HTMLSelectElement>("#example");
  const source = $<HTMLAnchorElement>("#source");
  function scene(slug: string) {
    const option =
      Array.from(examples.options).find((o) => o.value === slug) ?? examples.options[0]!;
    examples.value = option.value;
    for (const node of all("[data-scene]", lab)) node.hidden = node.dataset.scene !== option.value;
    const url = new URL(location.href);
    url.searchParams.set("block", option.value);
    history.replaceState(null, "", url);
    source.hidden = option.parentElement !== examples.firstElementChild;
    source.search = "?block=" + option.value;
    source.hash = "source-" + option.value;
  }
  examples.addEventListener("change", () => scene(examples.value));
  function setPanel(open: boolean) {
    $("#tools").hidden = !open;
    $("#panel").setAttribute("aria-expanded", String(open));
    lab.toggleAttribute("data-collapsed", !open);
  }
  $("#panel").addEventListener("click", () => setPanel(!!$("#tools").hidden));
  $("#compare").addEventListener("click", () => {
    compare = !compare;
    render();
  });
  for (const node of all("[data-tool-tab]", lab))
    node.addEventListener("click", () => tool(node.dataset.toolTab!));
  function preserveEdits(next: Theme) {
    for (const id of state.locked) Object.assign(next, { [id]: state[id] });
    return { ...next, locked: state.locked, light: state.light, dark: state.dark };
  }
  $("#preset").addEventListener("change", () => {
    const mono = $<HTMLSelectElement>("#preset").value === "mono";
    const candidate = preserveEdits({ ...initial(mono), density: state.density });
    const results = checks(candidate);
    if (results.some((pair) => !pair.ok)) {
      render();
      report(mono ? "Monochrome" : "Blue", results);
      return;
    }
    edit(() => {
      state = candidate;
    }, "Preset applied · overrides kept");
  });
  $("#undo").addEventListener("click", () => restore(past, future));
  $("#redo").addEventListener("click", () => restore(future, past));
  const modal = $<HTMLDialogElement>("#details"),
    body = $("#modalBody");
  function show(title: string, ...contents: HTMLElement[]) {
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
      el(
        "p",
        "Restore Neutral and Blue and remove your overrides in both modes. You can undo this.",
      ),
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
  function overrideFor(m: Mode, k: string): string | null {
    if (state[m][k]) return k;
    if (state.borders === "Primary" && (k === "border" || k === "input"))
      return overrideFor(m, "primary");
    const parent =
      (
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
        } as Record<string, string>
      )[k] || k.replace(/-(hover|pressed|foreground)$/, "");
    return parent === k ? null : overrideFor(m, parent);
  }
  // Lead with direct conflicts before downstream roles that inherit their colours.
  const manualCount = ({ m, a, b }: Pair) =>
    Number(Boolean(state[m][a])) + Number(Boolean(state[m][b]));
  function report(blocked?: "Shuffle" | "Blue" | "Monochrome", list = checks(state)) {
    const bad = list.filter((item) => !item.ok).toSorted((x, y) => manualCount(y) - manualCount(x)),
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
          if (m !== mode) setTheme(m);
          syncMode();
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
            .filter((k) => k !== null)
            .map((k) => m + " · " + name(k)),
        ),
      ),
    ];
    show(
      blocked
        ? blocked === "Shuffle"
          ? "Shuffle kept your theme"
          : blocked + " wasn’t applied"
        : bad.length
          ? "Contrast needs attention"
          : "Contrast checks",
      el(
        "p",
        blocked
          ? (blocked === "Shuffle"
              ? "No tested palette passed."
              : "This preset would fail contrast checks.") +
              " Try resetting " +
              (conflicts.join(" or ") || "a conflicting override") +
              ", then try again."
          : list.length +
              " text and control pairs across both modes. A warning won’t prevent export.",
        "tip",
      ),
      el(
        "p",
        "Checks cover opaque colours. Disabled text, decorative effects and content behind a backdrop are excluded.",
        "tip",
      ),
      results,
    );
  }
  $("#audit").addEventListener("click", () => report());
  $("#random").addEventListener("click", () => {
    const candidates = seeds
      .filter((c) => c !== state.seed)
      .flatMap((seed) => bases.map((base) => ({ seed, base })));
    while (candidates.length) {
      const [colors] = candidates.splice(Math.floor(Math.random() * candidates.length), 1);
      const candidate = preserveEdits({
        ...state,
        ...colors!,
        mono: false,
        density: pick(["Compact", "Default", "Spacious"] as const),
        radius: pick([0, 5, 9, 16, 22]),
        shape: pick(["Round", "Bevel", "Squircle"] as const),
        depth: pick(["Soft", "Hard", "None"] as const),
        strength: pick([10, 16, 25]),
        shadowSize: pick([50, 75, 100, 150, 200]),
        borders: pick(borderStyles),
        blur: pick([0, 4, 10]),
        motion: pick(["Natural", "Expressive", "Linear"] as const),
        heading: pick(["Follow body", "Fraunces", "Space Grotesk", "Pixelify Sans"] as const),
      });
      if (checks(candidate).every((x) => x.ok)) {
        edit(() => {
          state = candidate;
        }, "Shuffled · overrides kept");
        return;
      }
    }
    report("Shuffle");
  });

  $("#export").addEventListener("click", () => {
    const link = themeLink(state, location.href);
    const packages = fontPackages(state);
    const setup = el("details");
    setup.append(el("summary", "Manual setup"));
    if (packages.length) setup.append(snippet("Fontsource", "pnpm add " + packages.join(" ")));
    setup.append(
      el("p", "Import this file after your UI styles.", "tip"),
      snippet("src/ui-theme.css", themeCss(state)),
    );
    show(
      "Get theme",
      el(
        "p",
        "Both commands install missing UI and font packages and load src/ui-theme.css after your UI styles. Your component edits stay in place.",
        "tip",
      ),
      snippet("New project", "pnpm create lumiose my-app --theme '" + link + "'"),
      snippet("Existing project", "npx lumiose ui theme '" + link + "'"),
      snippet("Share link", link),
      setup,
    );
  });
  // Only synchronize application state. Each instance owns focus and its own overlays.
  for (const option of examples.querySelectorAll("optgroup:first-child option")) {
    const slug = (option as HTMLOptionElement).value;
    const copies = all("[data-" + slug + "]", $("#canvas"));
    for (const root of copies)
      root.addEventListener(slug + "change", (event) => {
        if (event.target !== root) return;
        for (const other of copies)
          if (other !== root)
            other.dispatchEvent(
              new CustomEvent(slug + "load", { detail: (event as CustomEvent).detail }),
            );
      });
  }
  for (const s of all(".sample")) {
    const find = <T extends HTMLElement = HTMLElement>(selector: string) => $<T>(selector, s);
    const input = find<HTMLInputElement>(".settings input.lu-input");
    const switches = all<HTMLInputElement>(".settings .lu-switch", s);
    const saved = () => [input.value, ...switches.map((n) => n.checked)] as const;
    let snapshot = saved();
    const update = (title: string, message: string) => {
      find(".saved [data-title]").textContent = title;
      find(".saved p").textContent = message;
    };
    find(".cancel").addEventListener("click", () => {
      input.value = snapshot[0];
      switches.forEach((n, i) => {
        n.checked = Boolean(snapshot[i + 1]);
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
        (switches[0]!.checked ? "public" : "private") +
        "?";
    });
    find(".confirm").addEventListener("click", () => {
      snapshot = saved();
      update(
        "Changes saved",
        input.value +
          " · " +
          (switches[0]!.checked ? "Public" : "Private") +
          (switches[1]!.checked ? " · Downloads on" : ""),
      );
    });
    find(".expand").addEventListener("click", () => {
      const more = find(".expand").textContent === "View all";
      all(".track", s)
        .slice(3)
        .forEach((n) => {
          n.hidden = !more;
        });
      find(".expand").textContent = more ? "Show less" : "View all";
    });
    find(".period").addEventListener("change", () => {
      const long = find<HTMLSelectElement>(".period").selectedIndex === 1;
      find(".stat strong").textContent = long ? "92,145" : "24,680";
      find(".stat span").lastChild!.textContent = long ? "8.2%" : "12.8%";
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

  function validateEmail(input: HTMLInputElement) {
    const message = $(".invalid", input.closest(".samples")!);
    message.hidden = input.validity.valid;
    if (message.hidden) {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    } else {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", message.id);
    }
  }

  const samples = all(".sample", lab);
  for (const sample of samples) {
    const other = samples.find((copy) => copy !== sample)!;
    const controls = ".settings input,.samples input,.period";
    all<HTMLInputElement>(controls, sample).forEach((input, i) => {
      const target = all<HTMLInputElement>(controls, other)[i]!;
      input.addEventListener("input", () => {
        if (input.type === "checkbox" || input.type === "radio") target.checked = input.checked;
        else target.value = input.value;
        if (input.matches('.samples input[type="email"]')) {
          validateEmail(input);
          validateEmail(target);
        }
        if (input.classList.contains("period")) target.dispatchEvent(new Event("change"));
      });
    });
    for (const cls of [".confirm", ".cancel", ".discard", ".retry", ".expand"]) {
      $(cls, sample).addEventListener("click", (event) => {
        if (event.isTrusted) $(cls, other).dispatchEvent(new Event("click"));
      });
    }
  }
  initTools();
  let themeHash = "";
  function loadLink() {
    // A skip link and Back can return to the same shared theme after local edits.
    if (!/^#v\d+=/.test(location.hash) || location.hash === themeHash) return;
    themeHash = location.hash;
    try {
      const next = parseThemeLink(location.href);
      if (lab.dataset.ready) {
        modal.close();
        edit(() => {
          state = next;
        }, "Theme restored");
      } else {
        state = next;
        announce("Theme restored");
      }
    } catch {
      announce(
        lab.dataset.ready
          ? "Couldn’t open this theme link. Your edits are unchanged."
          : "Couldn’t open this theme link. Showing Blue.",
      );
    }
  }
  function syncMode() {
    const next = activeTheme();
    if (mode === next) return;
    mode = next;
    render();
  }
  const stopWatching = watchTheme(syncMode);
  if (location.hash) loadLink();
  window.addEventListener("hashchange", loadLink);
  scene(new URLSearchParams(location.search).get("block") ?? "workspace");
  render();
  lab.dataset.ready = "true";
  return () => {
    window.removeEventListener("hashchange", loadLink);
    stopWatching();
    for (const link of fonts.values()) link.remove();
  };
}
