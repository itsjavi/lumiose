// @vitest-environment happy-dom
// The watcher of anchored popups (TASK-453 L28, TASK-475): it finds the trigger through the
// anchor names in `style`, through the computed style when a strict CSP moved them into a
// stylesheet, or as the trigger `place` was given. happy-dom has no anchor positioning and no
// layout; examples/ui-e2e checks the hiding itself in the browsers.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { place } from "./place.ts";

let observed: Element[];
let report: (target: Element, isIntersecting: boolean) => void;

beforeEach(() => {
  observed = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        report = (target, isIntersecting) => callback([{ target, isIntersecting }]);
      }
      observe(target: Element) {
        observed.push(target);
      }
      unobserve(target: Element) {
        observed = observed.filter((each) => each !== target);
      }
    },
  );
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

const toggle = (popup: HTMLElement, newState: "open" | "closed") =>
  popup.dispatchEvent(Object.assign(new Event("toggle"), { newState }));

it("finds the trigger by the anchor names in style attributes", () => {
  document.body.innerHTML = `<button id="t" style="anchor-name: --lu-tip, --lu-a">Open</button>
    <div id="p" popover data-side="bottom" style="position-anchor: --lu-a">Popup</div>`;
  const popup = document.getElementById("p")!;
  toggle(popup, "open");
  expect(observed).toEqual([document.getElementById("t")]);
  report(document.getElementById("t")!, false);
  expect(popup.hasAttribute("data-anchor-hidden")).toBe(true);
  toggle(popup, "closed");
  expect(popup.hasAttribute("data-anchor-hidden")).toBe(false);
  expect(observed).toEqual([]);
});

it("watches the trigger place() was given, when no anchor name can be read", () => {
  // A strict CSP's stylesheet rules, which a browser without anchor positioning drops.
  document.body.innerHTML = `<button id="t" data-l-v="0">Open</button>
    <div id="p" popover data-side="bottom" data-l-v="1">Popup</div>`;
  const popup = document.getElementById("p")!;
  const trigger = document.getElementById("t")!;
  vi.spyOn(popup, "matches").mockImplementation((selectors) => selectors.includes("[popover]"));
  toggle(popup, "open");
  expect(observed).toEqual([]);
  place(popup, trigger);
  place(popup, trigger);
  expect(observed).toEqual([trigger]);
  report(trigger, false);
  expect(popup.hasAttribute("data-anchor-hidden")).toBe(true);
  toggle(popup, "closed");
  expect(observed).toEqual([]);
});

it("combines the popup's and its ancestors' zoom when currentCSSZoom is missing", () => {
  document.body.innerHTML = `<button id="t">Open</button>
    <div style="zoom: 1.25"><div id="p" data-side="bottom" data-align="start"
      style="zoom: 1.2; --lu-side-offset: 4px"></div></div>`;
  const popup = document.getElementById("p")!;
  Object.defineProperty(popup, "currentCSSZoom", { value: undefined });
  const trigger = document.getElementById("t")!;
  trigger.getBoundingClientRect = () => DOMRect.fromRect({ x: 90, y: 120, width: 60, height: 30 });
  place(popup, trigger);
  expect(popup.style.left).toBe("60px");
  expect(popup.style.top).toBe("104px");
});

it.each([
  "position-try-fallbacks",
  "position-visibility",
  "anchor-size",
  "anchor-center",
  "self-start",
])("uses scripted placement when anchor-name works but %s does not", async (missing) => {
  vi.resetModules();
  vi.stubGlobal("CSSPositionTryRule", class {});
  vi.stubGlobal("CSS", { supports: (query: string) => !query.includes(missing) });
  expect((await import("./place.ts")).anchoring).toBe(false);
});

// Safari 27.0 places a popup anchored in a fixed box (a submenu's trigger in its menu's popover) a
// page scroll away. happy-dom has no anchor positioning: the probe's measurements are mocked, as
// WebKit and Chromium report them; examples/ui-e2e checks a submenu on a scrolled page for real.

/** place.ts loaded afresh with anchor positioning, the probe's box `off` px from its anchor. */
async function load(off: number) {
  vi.resetModules();
  vi.stubGlobal("CSS", { supports: () => true });
  vi.stubGlobal("CSSPositionTryRule", class {});
  const probed = vi.fn();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    // The probe's anchored box is the childless one it appends to the body.
    const box = this.parentElement === document.body && this.childElementCount === 0;
    if (box) probed();
    return DOMRect.fromRect({ x: 0, y: box ? off : 0, width: 1, height: 1 });
  });
  return { ...(await import("./place.ts")), probed };
}

const fixedAnchor = () => {
  document.body.innerHTML = `<div style="position: fixed"><button id="t">Share</button></div>
    <button id="free">Open</button>`;
  return document.getElementById("t")!;
};

describe("misanchored", () => {
  afterEach(() => vi.restoreAllMocks());

  it("does not probe at the top of the page, where the bug has no effect", async () => {
    const { misanchored, probed } = await load(-1200);
    vi.stubGlobal("scrollX", 0);
    vi.stubGlobal("scrollY", 0);
    expect(misanchored(fixedAnchor())).toBe(false);
    expect(probed).not.toHaveBeenCalled();
  });

  it("probes once on a scrolled page, for anchors in a fixed box only", async () => {
    const { misanchored, probed } = await load(-1200);
    vi.stubGlobal("scrollX", 0);
    vi.stubGlobal("scrollY", 1200);
    const anchor = fixedAnchor();
    expect(misanchored(document.getElementById("free")!)).toBe(false);
    expect(probed).not.toHaveBeenCalled();
    expect(misanchored(anchor)).toBe(true);
    // Known now, also at the top of the page.
    vi.stubGlobal("scrollY", 0);
    expect(misanchored(anchor)).toBe(true);
    expect(probed).toHaveBeenCalledTimes(1);
    // The probe leaves nothing behind.
    expect(document.body.children).toHaveLength(2);
  });

  it("keeps anchor positioning where the probe lands on its anchor (Chromium)", async () => {
    const { misanchored, probed } = await load(0);
    vi.stubGlobal("scrollX", 0);
    vi.stubGlobal("scrollY", 1200);
    const anchor = fixedAnchor();
    expect(misanchored(anchor)).toBe(false);
    expect(misanchored(anchor)).toBe(false);
    expect(probed).toHaveBeenCalledTimes(1);
  });

  it("places a popup anchored in a fixed box when it opens, where anchoring misplaces it", async () => {
    await load(-1200);
    vi.stubGlobal("scrollX", 0);
    vi.stubGlobal("scrollY", 1200);
    document.body.innerHTML = `<div style="position: fixed">
        <button id="t" style="anchor-name: --lu-s">Share</button>
      </div>
      <div id="p" popover data-side="inline-end" data-align="start" style="position-anchor: --lu-s">
        Copy link
      </div>`;
    const popup = document.getElementById("p")!;
    toggle(popup, "open");
    expect(popup.style.top).toMatch(/px$/);
    expect(popup.style.left).toMatch(/px$/);
    toggle(popup, "closed");
  });
});

describe("resizing after open (Base UI #6046)", () => {
  it("repositions a placed popup when its size grows and unobserves it on close", async () => {
    vi.resetModules();
    let resized: ((entries: Partial<ResizeObserverEntry>[]) => void) | undefined;
    let resizeObserved: Element[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: (entries: Partial<ResizeObserverEntry>[]) => void) {
          resized = callback;
        }
        observe(target: Element) {
          resizeObserved.push(target);
        }
        unobserve(target: Element) {
          resizeObserved = resizeObserved.filter((each) => each !== target);
        }
      },
    );
    vi.stubGlobal("innerWidth", 800);
    vi.stubGlobal("innerHeight", 600);
    const { place: placePopup } = await import("./place.ts");

    document.body.innerHTML = `<button id="t">Open</button>
      <div id="p" popover data-side="top" data-align="start">Popup</div>`;
    const trigger = document.getElementById("t")!;
    const popup = document.getElementById("p")!;
    trigger.getBoundingClientRect = () =>
      DOMRect.fromRect({ x: 100, y: 400, width: 80, height: 30 });
    let height = 80;
    Object.defineProperty(popup, "offsetWidth", { configurable: true, get: () => 120 });
    Object.defineProperty(popup, "offsetHeight", { configurable: true, get: () => height });
    vi.spyOn(popup, "matches").mockImplementation((selectors) => selectors.includes("[popover]"));

    placePopup(popup, trigger);
    expect(popup.style.top).toBe("320px");
    expect(resizeObserved).toEqual([popup]);

    // Popup grows while open: top moves upward so it stays above the trigger.
    height = 200;
    resized!([{ target: popup }]);
    expect(popup.style.top).toBe("200px");

    // Flip case: side="bottom" grows past the space below (170px) and flips above (400px).
    popup.dataset.side = "bottom";
    height = 100;
    placePopup(popup, trigger);
    expect(popup.style.top).toBe("430px");
    height = 260;
    resized!([{ target: popup }]);
    expect(popup.style.top).toBe("140px");

    toggle(popup, "closed");
    expect(resizeObserved).toEqual([]);
  });

  it("unobserves a modal dialog popup on close", async () => {
    vi.resetModules();
    let resizeObserved: Element[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe(target: Element) {
          resizeObserved.push(target);
        }
        unobserve(target: Element) {
          resizeObserved = resizeObserved.filter((each) => each !== target);
        }
      },
    );
    const { place: placePopup } = await import("./place.ts");
    document.body.innerHTML = `<button id="t">Open</button>
      <dialog id="d" open data-side="bottom" data-align="start">Popup</dialog>`;
    const trigger = document.getElementById("t")!;
    const dialog = document.getElementById("d") as HTMLDialogElement;
    trigger.getBoundingClientRect = () =>
      DOMRect.fromRect({ x: 100, y: 100, width: 80, height: 30 });
    placePopup(dialog, trigger);
    expect(resizeObserved).toEqual([dialog]);
    dialog.dispatchEvent(new Event("close"));
    expect(resizeObserved).toEqual([]);
  });
});
