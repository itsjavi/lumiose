// Server HTML looks like the upgraded component (decision-107, TASK-695). Every fixture page loads
// in each scheme, with JavaScript off and on, and each component instance on it must look the same in both,
// in light and dark, and must not shift the layout when its script runs.
//
// How it compares:
// - Elements are matched by their place in the server HTML: the route handler numbers every start
//   tag of the document (`data-parity`) before either browser parses it, so elements a script adds
//   carry no number and elements it moves keep theirs. Elements an island's render replaced are
//   paired by proximity for roots, then in order by tag for parts.
// - A component instance is an element whose tag or a class starts with `lu-`. Virtualizer fixtures also
//   identify unthemed lists, tables and grids by their fixture classes. Each element belongs
//   to the innermost instance around it.
// - Geometry: an instance's size, and the box of each of its parts relative to the instance, match
//   within `PX` (1px). An instance is checked on its own parts only; when one inside it differs,
//   its own size and look are not compared, so a difference is reported once, where it starts.
// - Parts shown, hidden, added or removed on upgrade explain a difference but are none alone: a
//   native part swapped for a drawn one that looks the same is the rule's fallback. A part that
//   appears in the place the server render kept for it (`visibility: hidden` until the element is
//   defined) is what decision-107 asks of a part that works only with JavaScript: the look
//   comparison skips its box.
// - Look: the instance's box, cropped from a full-page screenshot of each render, differs in at most
//   `MAX_PIXELS` of its pixels (0.1%, at least 4), a pixel differing when no pixel within 1px of
//   its place in the other render is within `CHANNEL` (40 of 255) on every channel, so sub-pixel
//   moves rastered 1px off pass. Animations are off (reduced motion and Playwright's `animations`).
//   Virtual pages compare the first viewport (their spacers can exceed 80,000px), with geometry
//   still checked throughout. Headless Chromium draws no scrollbars, so native and custom scrollbars are not compared.
// - No shift: a `layout-shift` observer, installed before the page loads, records no shift without
//   recent input, from the first paint until the elements are defined and two frames have passed.
//   A shift is reported against the instances its sources belong to, unless the page's total stays
//   within `MAX_SHIFT` (0.001, sub-pixel moves).
//
// Differences known and not fixed yet are listed in `ACCEPTED`, each with its reason and the entry
// of TASK-695's audit that proposes the fix. The check passes with them and fails on any other, so
// it tightens as fixes land and entries go.
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { skipIn } from "./browsers.ts";
import { decode, type Image } from "./pixels.ts";

/** Geometry tolerance, in CSS pixels. */
const PX = 1;
/** A pixel differs when, on a channel, every pixel within 1px of it in the other render is further than this. */
const CHANNEL = 40;
/** How many pixels of an instance may differ: 0.1% of its area, and at least 4. */
const MAX_PIXELS = (area: number) => Math.max(4, area * 0.001);
/** Layout shift a page may record on upgrade: sub-pixel moves only. */
const MAX_SHIFT = 0.001;

/**
 * Accepted differences, scoped to the named fixtures. Each reason points to the matching
 * proposal in TASK-695's audit. Remove an entry when its fix lands.
 */
const ACCEPTED = [
  {
    name: "lu-avatar",
    paths: ["/avatar"],
    reason: "Avatar — a missing image gives way to the fallback.",
  },
  {
    name: "lu-combobox",
    paths: [
      "/combobox",
      "/combobox/island",
      "/form/reset",
      "/localisation/es",
      "/localisation/zz",
      "/virtual-pickers",
    ],
    reason: "Combobox — selected labels and chips appear on upgrade (TASK-685).",
  },
  {
    name: "lu-dialog",
    paths: ["/dialog/initial"],
    reason: "Dialog open on load — the island opens a modal on hydration.",
  },
  {
    name: "lu-file-upload",
    paths: ["/file-upload", "/file-upload/island"],
    reason: "FileUpload — the native file chooser gives way to the dropzone or trigger.",
  },
  {
    name: "lu-otp-field",
    paths: ["/otp-field", "/otp-field/island", "/form/clobber", "/form/reset"],
    reason: "OTPField — the plain input becomes a row of slots.",
  },
  {
    name: "lu-pagination",
    paths: ["/localisation/es", "/localisation/zz"],
    reason: "Pagination — the fixture enables Next to signal that the island is ready.",
  },
  {
    name: "lu-scroll-area",
    paths: ["/scroll-area/island"],
    reason: "ScrollArea — stickToBottom scrolls to the latest message on mount.",
  },
  {
    name: "lu-command",
    paths: ["/virtual-pickers"],
    reason: "Virtual components — the grid fills the viewport after measurement.",
  },
  {
    name: "cells",
    paths: ["/virtualizer/components/cells"],
    reason: "Virtual components — the first 48 cells give way to the full grid.",
  },
  {
    name: "cards",
    paths: ["/virtualizer/components/cards", "/virtualizer/grid"],
    reason: "Virtual components — the browser measures the columns and lays out the cards.",
  },
];

/** All fixture pages except the index. Exercise both cases of the language route. */
const PAGES = readdirSync(new URL("../src/routes/", import.meta.url), { recursive: true })
  .map(String)
  .filter((file) => /(?:^|[/\\])page\.s?tsx$/.test(file))
  .map((file) => `/${file.replace(/\\/g, "/").replace(/\/?page\.s?tsx$/, "")}`)
  .flatMap((path) =>
    path === "/localisation/[lang]" ? ["/localisation/es", "/localisation/zz"] : [path],
  )
  .filter((path) => path !== "/")
  .toSorted();

/** Numbers every start tag of a document, skipping comments and the text of raw-text elements. */
function number(html: string): string {
  let id = 0;
  return html.replace(
    /<!--[\s\S]*?-->|<(script|style|textarea|title)\b[^>]*>[\s\S]*?<\/\1\s*>|<([a-zA-Z][\w-]*)(?=[\s/>])/g,
    (match, raw: string | undefined, tag: string | undefined) => {
      if (tag) return `<${tag} data-parity=${id++}`;
      if (raw) return match.replace(/^<(\w+)/, `<$1 data-parity=${id++}`);
      return match;
    },
  );
}

/** Serves `path` numbered. */
async function serveNumbered(page: Page, path: string): Promise<void> {
  await page.route(
    (url) => url.pathname === path && url.search === "",
    async (route) => {
      if (route.request().resourceType() !== "document") return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, body: number(await response.text()) });
    },
  );
}

interface Part {
  /** Unique in its render: the number in the server HTML, or `+index` for an added element. */
  key: string;
  /** The element's number in the server HTML, or null when a script added it. */
  id: string | null;
  /** The key of the instance it belongs to (its own for an instance), or null outside one. */
  root: string | null;
  /** For an instance: its component, and the key of the instance around it. */
  name?: string;
  outer?: string | null;
  tag: string;
  label: string;
  /** The box in page coordinates: x, y, width, height. */
  box: [number, number, number, number];
  visible: boolean;
  /** Laid out (it has a box), visible or not: `visibility: hidden` keeps a part's place. */
  rendered: boolean;
  /** In the top layer: a modal dialog or an open popover. */
  top: boolean;
}

/** Every element of the body with its instance, box and visibility. Runs in the page. */
function collect(): Part[] {
  // oxlint-disable-next-line unicorn/consistent-function-scoping -- serialized by page.evaluate
  const component = (element: Element): string | undefined =>
    element.localName.startsWith("lu-")
      ? element.localName
      : [...element.classList].find(
          (name) =>
            name.startsWith("lu-") ||
            (location.pathname.startsWith("/virtualizer") &&
              ["cells", "people", "cards", "releases"].includes(name)),
        );
  const elements = [...document.body.querySelectorAll("*")].filter(
    (element) => !element.closest("script, style, template"),
  );
  const keys = new Map(
    elements.map((element, index) => [element, element.getAttribute("data-parity") ?? `+${index}`]),
  );
  const rootOf = (element: Element | null): string | null => {
    for (let at = element; at && at !== document.body; at = at.parentElement) {
      if (component(at)) return keys.get(at) ?? null;
    }
    return null;
  };
  return elements.map((element) => {
    const rect = element.getBoundingClientRect();
    const name = component(element);
    const attributes = ["data-testid", "role", "type"]
      .map((key) => element.getAttribute(key) && `[${key}=${element.getAttribute(key)}]`)
      .filter(Boolean)
      .join("");
    const flags = [...element.attributes]
      .filter((attribute) => /^data-(?!lum|parity)/.test(attribute.name) && attribute.value === "")
      .map((attribute) => `[${attribute.name}]`)
      .slice(0, 2)
      .join("");
    return {
      key: keys.get(element)!,
      id: element.getAttribute("data-parity"),
      root: rootOf(element),
      name,
      outer: name ? rootOf(element.parentElement) : undefined,
      tag: element.localName,
      label: `${element.localName}${attributes}${flags}`,
      box: [rect.x + scrollX, rect.y + scrollY, rect.width, rect.height],
      rendered: rect.width > 0 && rect.height > 0 && element.checkVisibility(),
      visible:
        rect.width > 0 &&
        rect.height > 0 &&
        element.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      top: element.matches(":modal, :popover-open"),
    };
  });
}

/** Records layout shifts from the first paint, with the instances their sources belong to. */
function observeShifts(): void {
  const shifts: { value: number; roots: string[] }[] = [];
  (window as unknown as { luParityShifts: typeof shifts }).luParityShifts = shifts;
  // oxlint-disable-next-line unicorn/consistent-function-scoping -- serialized by addInitScript
  const rootOf = (node: Node | null): string => {
    let at: Element | null = node instanceof Element ? node : (node?.parentElement ?? null);
    for (; at && at !== document.body; at = at.parentElement) {
      if (at.localName.startsWith("lu-") || [...at.classList].some((c) => c.startsWith("lu-"))) {
        return at.getAttribute("data-parity") ?? "added";
      }
    }
    return "page";
  };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as unknown as {
      value: number;
      hadRecentInput: boolean;
      sources: { node: Node | null }[];
    }[]) {
      if (entry.hadRecentInput) continue;
      shifts.push({
        value: entry.value,
        roots: entry.sources.map((source) => rootOf(source.node)),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

/** Waits for every `lu-` element to be defined and the fonts, blurs, and waits two frames. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const tags = new Set(
      [...document.querySelectorAll("*")]
        .map((element) => element.localName)
        .filter((tag) => tag.startsWith("lu-")),
    );
    const defined = Promise.all([...tags].map((tag) => customElements.whenDefined(tag)));
    await defined;
    await document.fonts.ready;
    // A script may focus a control on load (a form's first invalid field): focus is behaviour, not
    // the look the server render has to match.
    (document.activeElement as HTMLElement | null)?.blur?.();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

const pixelOffset = (image: Image, x: number, y: number) =>
  x < 0 || y < 0 || x >= image.width || y >= image.height
    ? -1
    : (y * image.width + x) * image.channels;

const near = (from: Image, fi: number, to: Image, tx: number, ty: number) => {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const ti = pixelOffset(to, tx + dx, ty + dy);
      if (ti === -1) continue;
      let same = true;
      for (let c = 0; c < 3 && same; c++) {
        same = Math.abs(from.data[fi + c]! - to.data[ti + c]!) <= CHANNEL;
      }
      if (same) return true;
    }
  }
  return false;
};

/**
 * How many pixels differ between two crops of the same size, skipping `masks` (boxes relative to
 * the crop): a pixel of one crop differs when no pixel within 1px of its place in the other is
 * within `CHANNEL` of it, so a sub-pixel move rastered 1px off is no difference. Counted both ways.
 */
function differingPixels(
  a: Image,
  b: Image,
  [ax, ay]: [number, number],
  [bx, by]: [number, number],
  width: number,
  height: number,
  masks: [number, number, number, number][] = [],
): number {
  let one = 0;
  let other = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (masks.some(([mx, my, mw, mh]) => x >= mx && x < mx + mw && y >= my && y < my + mh)) {
        continue;
      }
      const i = pixelOffset(a, ax + x, ay + y);
      const j = pixelOffset(b, bx + x, by + y);
      if (i === -1 || j === -1) continue;
      if (!near(a, i, b, bx + x, by + y)) one++;
      if (!near(b, j, a, ax + x, ay + y)) other++;
    }
  }
  return Math.max(one, other);
}

const close = (a: number, b: number) => Math.abs(a - b) <= PX;
const size = ([, , width, height]: Part["box"]) => `${Math.round(width)}×${Math.round(height)}`;

interface Render {
  parts: Part[];
  byKey: Map<string, Part>;
  /** Each instance's parts, by the instance's key, in document order. */
  owned: Map<string, Part[]>;
}

function render(parts: Part[]): Render {
  const owned = new Map<string, Part[]>();
  for (const part of parts) {
    if (part.root === null || part.root === part.key) continue;
    owned.set(part.root, [...(owned.get(part.root) ?? []), part]);
  }
  return { parts, byKey: new Map(parts.map((part) => [part.key, part])), owned };
}

/**
 * Pairs each server instance with its upgraded one: the same element, or, when a script or an
 * island's render replaced it, the nearest added instance of the same component.
 */
function pairInstances(server: Render, upgraded: Render): Map<string, string> {
  const pairs = new Map<string, string>();
  const taken = new Set<string>();
  for (const part of server.parts) {
    if (!part.name || part.id === null) continue;
    if (upgraded.byKey.has(part.id)) {
      pairs.set(part.key, part.id);
      continue;
    }
    let best: Part | undefined;
    let distance = 50;
    for (const candidate of upgraded.parts) {
      if (candidate.id !== null || candidate.name !== part.name || taken.has(candidate.key))
        continue;
      const d = Math.abs(candidate.box[0] - part.box[0]) + Math.abs(candidate.box[1] - part.box[1]);
      if (d < distance) [best, distance] = [candidate, d];
    }
    if (best) {
      pairs.set(part.key, best.key);
      taken.add(best.key);
    }
  }
  return pairs;
}

/**
 * The differences of each instance, by its key: `found`, its size and its parts' boxes, and
 * `swaps`, the parts shown, hidden, added or removed on upgrade, which count only with a difference
 * in size, boxes or look (a native part swapped for one drawn the same is the rule's fallback).
 * And the upgraded boxes of the parts that appear in the place the server render kept for them,
 * which the rule allows (a part that works only with JavaScript) and the look comparison skips.
 */
function geometry(
  server: Render,
  upgraded: Render,
  pairs: Map<string, string>,
): { found: Map<string, string[]>; swaps: Map<string, string[]>; kept: Part["box"][] } {
  const found = new Map<string, string[]>();
  const swaps = new Map<string, string[]>();
  const kept: Part["box"][] = [];
  const add = (root: string, text: string) => found.set(root, [...(found.get(root) ?? []), text]);
  const swap = (root: string, text: string) => swaps.set(root, [...(swaps.get(root) ?? []), text]);
  for (const root of server.parts) {
    if (!root.name || root.id === null) continue;
    const otherKey = pairs.get(root.key);
    const other = otherKey === undefined ? undefined : upgraded.byKey.get(otherKey);
    if (!other) {
      if (root.visible) add(root.key, `${root.label} removed on upgrade`);
      continue;
    }
    if (root.visible !== other.visible) {
      add(root.key, `${root.label} ${root.visible ? "hidden" : "shown"} on upgrade`);
    } else if (
      root.visible &&
      !(close(root.box[2], other.box[2]) && close(root.box[3], other.box[3]))
    ) {
      add(root.key, `size ${size(root.box)} → ${size(other.box)}`);
    }
    // Parts: the same elements first, then those a render replaced, paired by proximity for roots, then in order by tag for parts.
    const before = server.owned.get(root.key) ?? [];
    const after = upgraded.owned.get(other.key) ?? [];
    const matched: [Part, Part][] = [];
    const removed: Part[] = [];
    for (const part of before) {
      const same = part.id === null ? undefined : upgraded.byKey.get(part.id);
      if (same) matched.push([part, same]);
      else removed.push(part);
    }
    const addedParts = after.filter((part) => part.id === null);
    let next = 0;
    const unpaired: Part[] = [];
    for (const part of removed) {
      const at = addedParts.findIndex(
        (candidate, index) => index >= next && candidate.tag === part.tag,
      );
      if (at === -1) {
        unpaired.push(part);
        continue;
      }
      matched.push([part, addedParts[at]!]);
      addedParts.splice(at, 1);
      next = at;
    }
    for (const part of unpaired) {
      if (part.visible) swap(root.key, `${part.label} removed on upgrade`);
    }
    for (const part of addedParts) {
      if (part.visible) swap(root.key, `${part.label} added on upgrade`);
    }
    for (const [part, same] of matched) {
      const dx = same.box[0] - other.box[0] - (part.box[0] - root.box[0]);
      const dy = same.box[1] - other.box[1] - (part.box[1] - root.box[1]);
      const moved = !close(dx, 0) || !close(dy, 0);
      const resized = !close(part.box[2], same.box[2]) || !close(part.box[3], same.box[3]);
      // AngleSlider draws the arm with visible pseudo-elements on its hidden thumb.
      // Compare that drawing even though the slider role itself only becomes usable on upgrade.
      if (
        root.name !== "lu-angle-slider" &&
        !part.visible &&
        part.rendered &&
        same.visible &&
        !moved &&
        !resized
      ) {
        kept.push(same.box);
        continue;
      }
      if (part.visible !== same.visible) {
        swap(root.key, `${part.label} ${part.visible ? "hidden" : "shown"} on upgrade`);
        continue;
      }
      if (!part.visible || !root.visible || !other.visible) continue;
      // The hidden spacer trades height for overscan rows below the table scroller.
      // Compare the table, its viewport and visible rows, not the clipped spacer cells.
      if (
        root.name === "releases" &&
        part.box[1] >= root.box[1] + root.box[3] &&
        same.box[1] >= other.box[1] + other.box[3]
      )
        continue;
      if (resized) add(root.key, `${part.label} ${size(part.box)} → ${size(same.box)}`);
      else if (moved) add(root.key, `${part.label} moved (${Math.round(dx)}, ${Math.round(dy)})`);
    }
  }
  return { found, swaps, kept };
}

/** The instances `key` sits in, innermost first, itself included. */
function ancestors(server: Render, key: string): string[] {
  const chain: string[] = [];
  for (let at: string | null | undefined = key; at && !chain.includes(at);) {
    chain.push(at);
    at = server.byKey.get(at)?.outer;
  }
  return chain;
}

skipIn(["firefox", "webkit"], "layout-shift entries are Chromium's");

for (const path of PAGES) {
  test(`${path}: without JavaScript it looks like the upgraded page, which does not shift`, async ({
    page,
    browser,
  }, testInfo) => {
    test.setTimeout(60_000);
    const viewport = page.viewportSize()!;
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      viewport,
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      javaScriptEnabled: false,
    });
    const plain = await context.newPage();
    try {
      await serveNumbered(plain, path);
      await serveNumbered(page, path);
      await page.addInitScript(observeShifts);
      const failures: string[] = [];
      const accepted: string[] = [];
      const layoutShifts = [];
      for (const scheme of ["light", "dark"] as const) {
        await plain.emulateMedia({ colorScheme: scheme });
        await page.emulateMedia({ colorScheme: scheme });
        const responses = await Promise.all(
          [plain, page].map((tab) => tab.goto(path, { waitUntil: "networkidle" })),
        );
        for (const response of responses) expect(response?.status(), path).toBe(200);

        await settle(page);
        const shifts = await page.evaluate(
          () =>
            (window as unknown as { luParityShifts: { value: number; roots: string[] }[] })
              .luParityShifts,
        );

        layoutShifts.push({ scheme, shifts });
        const fullPage = !path.startsWith("/virtualizer");
        const server = render(await plain.evaluate(collect));
        const upgraded = render(await page.evaluate(collect));
        const [serverShot, upgradedShot] = await Promise.all([
          plain.screenshot({ fullPage, animations: "disabled", caret: "hide" }),
          page.screenshot({ fullPage, animations: "disabled", caret: "hide" }),
        ]);
        const a = decode(serverShot);
        const b = decode(upgradedShot);

        const pairs = pairInstances(server, upgraded);
        const { found, swaps, kept } = geometry(server, upgraded, pairs);
        // An instance that appears or goes with an instance around it is that instance's
        // difference (a button in a dialog that opens on upgrade).
        for (const [key, differences] of found) {
          const root = server.byKey.get(key);
          const own = differences.filter((text) => !text.startsWith(`${root?.label} `));
          if (own.length === differences.length) continue;
          if (
            !ancestors(server, key)
              .slice(1)
              .some((outer) => found.has(outer))
          )
            continue;
          if (own.length > 0) found.set(key, own);
          else found.delete(key);
        }
        // A difference counts once, at the innermost instance: an instance around it keeps only
        // the parts it shows, hides, adds or removes, and skips its size, its parts' boxes and its
        // look.
        const containsDifference = new Set<string>();
        for (const key of found.keys()) {
          for (const outer of ancestors(server, key).slice(1)) containsDifference.add(outer);
        }
        for (const key of containsDifference) {
          const own = (found.get(key) ?? []).filter((text) =>
            / (shown|hidden|added|removed) on upgrade$/.test(text),
          );
          if (own.length > 0) found.set(key, own);
          else found.delete(key);
        }
        // A modal dialog or popover open in one render only covers the page: only its own
        // instance's look is compared.
        const covered = upgraded.parts.some((part) => {
          const before = part.id === null ? undefined : server.byKey.get(part.id);
          return part.top && part.visible && !(before?.top && before.visible);
        });
        // Innermost first (the reverse of document order), so that an instance around one whose
        // look differs skips its own.
        for (const root of server.parts.toReversed()) {
          if (!root.name || root.id === null || !root.visible) continue;
          const after = upgraded.byKey.get(pairs.get(root.key) ?? "");
          if (!after?.visible || containsDifference.has(root.key)) continue;
          if (found.get(root.key)?.some((text) => text.startsWith("size"))) continue;
          if (covered && !root.top && !after.top) continue;
          const width = Math.min(Math.floor(root.box[2]), Math.floor(after.box[2]));
          const height = Math.min(
            Math.floor(root.box[3]),
            Math.floor(after.box[3]),
            a.height - Math.round(root.box[1]),
            b.height - Math.round(after.box[1]),
          );
          if (width <= 0 || height <= 0) continue;
          const differing = differingPixels(
            a,
            b,
            [Math.round(root.box[0]), Math.round(root.box[1])],
            [Math.round(after.box[0]), Math.round(after.box[1])],
            width,
            height,
            kept.map(([x, y, w, h]) => [
              Math.floor(x - after.box[0]),
              Math.floor(y - after.box[1]),
              Math.ceil(w) + 1,
              Math.ceil(h) + 1,
            ]),
          );
          if (differing > MAX_PIXELS(width * height)) {
            found.set(root.key, [
              ...(found.get(root.key) ?? []),
              `${((differing / (width * height)) * 100).toFixed(1)}% of pixels differ`,
            ]);
            for (const outer of ancestors(server, root.key).slice(1)) containsDifference.add(outer);
          }
        }
        // Parts that came or went explain an instance's other differences, and are none alone.
        for (const [key, texts] of swaps) {
          if (found.has(key)) found.set(key, [...texts, ...found.get(key)!]);
        }
        // A shift is reported at the instances it moved, unless an instance earlier in the page
        // (or the instance itself, or one around it) already differs: that difference moved it.
        {
          const first = Math.min(...[...found.keys()].map(Number));
          const total = shifts.reduce((sum, shift) => sum + shift.value, 0);
          for (const shift of total <= MAX_SHIFT ? [] : shifts) {
            for (const id of new Set(shift.roots.length ? shift.roots : ["page"])) {
              const explained =
                id === "page" || id === "added"
                  ? found.size > 0
                  : Number(id) >= first ||
                    ancestors(server, id).some((outer) => containsDifference.has(outer));
              if (explained) continue;
              found.set(id, [...(found.get(id) ?? []), `layout shift ${shift.value.toFixed(4)}`]);
            }
          }
        }
        for (const [id, differences] of found) {
          const root = server.byKey.get(id);
          const name = root?.name ?? id;
          const where = `${path} [${scheme}] ${name} ${root?.label ?? ""}#${id}`;
          const known = ACCEPTED.find((entry) => entry.name === name && entry.paths.includes(path));
          const detail = `${where}: ${differences.join("; ")}`;
          if (known) accepted.push(`${detail} (TASK-695, ${known.reason})`);
          else failures.push(detail);
        }
      }
      if (accepted.length > 0) {
        testInfo.annotations.push({
          type: "accepted (TASK-695)",
          description: accepted.join("\n"),
        });
      }
      const body = JSON.stringify({ path, failures, accepted, layoutShifts }, null, 2);
      await testInfo.attach("differences.json", { body, contentType: "application/json" });
      // UI_PARITY_OUT=dir writes every page's differences there, for an audit.
      if (process.env.UI_PARITY_OUT) {
        const file = `${path.slice(1).replaceAll("/", "_") || "index"}-${testInfo.project.name}.json`;
        writeFileSync(join(process.env.UI_PARITY_OUT, file), body);
      }
      expect(failures, "differences without JavaScript or on upgrade").toEqual([]);
    } finally {
      await context.close();
    }
  });
}
