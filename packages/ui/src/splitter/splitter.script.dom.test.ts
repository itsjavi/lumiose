// @vitest-environment happy-dom
// `<lu-splitter>` on server HTML (TASK-637): keyboard resizing, RTL mirroring, vertical axis,
// min/max constraints, collapse/expand via Enter, CollapseTrigger, and drag threshold, and
// non-bubbling events.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { SplitterElement } from "./splitter.script.ts";

beforeAll(async () => {
  await import("./splitter.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function mount(markup: string): SplitterElement {
  document.body.innerHTML = markup;
  return document.querySelector("lu-splitter") as SplitterElement;
}

const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
  );

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

describe("<lu-splitter>", () => {
  it("keeps configured sizes when strict CSP has extracted the inline styles", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal" step="2">
        <div id="nav" data-panel data-default-size="21"></div>
        <div role="separator" aria-controls="nav"></div>
        <div id="table" data-panel data-default-size="49"></div>
        <div role="separator" aria-controls="table"></div>
        <div id="details" data-panel data-default-size="30"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    expect(splitter.sizes).toEqual([21, 49, 30]);
    const handle = splitter.querySelector("[role='separator']")!;
    expect(handle.getAttribute("aria-valuenow")).toBe("21");
    press(handle, "ArrowRight");
    expect(splitter.sizes).toEqual([23, 47, 30]);
  });

  it("resizes horizontally with Arrow, Shift+Arrow, PageUp/PageDown, Home, and End", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal" step="5" large-step="10">
        <div id="p1" data-panel data-min-size="15" data-max-size="70" style="--lu-splitter-size:30"></div>
        <div role="separator" tabindex="0" aria-orientation="vertical" aria-controls="p1"></div>
        <div id="p2" data-panel data-min-size="20" style="--lu-splitter-size:70"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const handle = splitter.querySelector("[role='separator']")!;
    const events: number[][] = [];
    splitter.addEventListener("sizeschange", () => events.push(splitter.sizes));

    expect(splitter.sizes).toEqual([30, 70]);
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    expect(handle.getAttribute("aria-valuemin")).toBe("15");
    expect(handle.getAttribute("aria-valuemax")).toBe("70");

    press(handle, "ArrowRight");
    expect(splitter.sizes).toEqual([35, 65]);
    expect(handle.getAttribute("aria-valuenow")).toBe("35");

    press(handle, "ArrowRight", { shiftKey: true });
    expect(splitter.sizes).toEqual([45, 55]);

    press(handle, "PageUp");
    expect(splitter.sizes).toEqual([55, 45]);

    press(handle, "PageDown");
    expect(splitter.sizes).toEqual([45, 55]);

    press(handle, "ArrowLeft");
    expect(splitter.sizes).toEqual([40, 60]);

    press(handle, "Home");
    expect(splitter.sizes).toEqual([15, 85]);

    press(handle, "End");
    expect(splitter.sizes).toEqual([70, 30]);

    // Clamped at maxSize: no extra event.
    const countBefore = events.length;
    press(handle, "ArrowRight");
    expect(splitter.sizes).toEqual([70, 30]);
    expect(events.length).toBe(countBefore);
  });

  it("mirrors horizontal arrows in RTL", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal" dir="rtl" style="direction: rtl">
        <div id="a" data-panel style="--lu-splitter-size:40"></div>
        <div role="separator" tabindex="0"></div>
        <div id="b" data-panel style="--lu-splitter-size:60"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const handle = splitter.querySelector("[role='separator']")!;

    press(handle, "ArrowLeft");
    expect(splitter.sizes).toEqual([45, 55]);

    press(handle, "ArrowRight");
    expect(splitter.sizes).toEqual([40, 60]);
  });

  it("uses ArrowUp and ArrowDown in vertical orientation", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="vertical">
        <div id="top" data-panel style="--lu-splitter-size:50"></div>
        <div role="separator" tabindex="0" aria-orientation="horizontal"></div>
        <div id="bot" data-panel style="--lu-splitter-size:50"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const handle = splitter.querySelector("[role='separator']")!;

    // Horizontal arrows are ignored.
    press(handle, "ArrowRight");
    expect(splitter.sizes).toEqual([50, 50]);

    press(handle, "ArrowDown");
    expect(splitter.sizes).toEqual([55, 45]);

    press(handle, "ArrowUp");
    expect(splitter.sizes).toEqual([50, 50]);
  });

  it("collapses and restores via Enter, CollapseTrigger, and remembers last expanded size", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal">
        <div id="side" data-panel data-min-size="15" data-collapsible="true" data-collapsed-size="0" style="--lu-splitter-size:32"></div>
        <div role="separator" tabindex="0"></div>
        <div id="main" data-panel data-min-size="30" style="--lu-splitter-size:68">
          <button type="button" command="--toggle-panel" commandfor="side" aria-expanded="true">Toggle</button>
        </div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const side = document.getElementById("side")!;
    const handle = splitter.querySelector("[role='separator']")!;
    const button = splitter.querySelector("button")!;
    const collapsedStates: boolean[] = [];
    side.addEventListener("collapsedchange", () =>
      collapsedStates.push(side.hasAttribute("data-collapsed")),
    );

    // Enter collapses the adjacent collapsible panel.
    press(handle, "Enter");
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(side.hasAttribute("inert")).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(splitter.sizes).toEqual([0, 100]);

    // Enter again restores to remembered size (32%).
    press(handle, "Enter");
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    expect(side.hasAttribute("inert")).toBe(false);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(splitter.sizes).toEqual([32, 68]);

    // Fallback click on CollapseTrigger toggles collapse.
    button.click();
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(splitter.sizes).toEqual([0, 100]);

    // Expand via imperative API.
    splitter.expandPanel("side");
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    expect(splitter.sizes).toEqual([32, 68]);

    expect(collapsedStates).toEqual([true, false, true, false]);
  });

  it("handles Home collapsing and keyboard expand from collapsed with non-zero collapsedSize", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal" step="5">
        <div id="rail" data-panel data-min-size="20" data-collapsible="true" data-collapsed-size="5" style="--lu-splitter-size:30"></div>
        <div role="separator" tabindex="0"></div>
        <div id="body" data-panel style="--lu-splitter-size:70"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const rail = document.getElementById("rail")!;
    const handle = splitter.querySelector("[role='separator']")!;

    press(handle, "Home");
    expect(rail.hasAttribute("data-collapsed")).toBe(true);
    expect(rail.hasAttribute("inert")).toBe(false);
    expect(splitter.sizes).toEqual([5, 95]);

    // Stepping up jumps straight to at least minSize (20%).
    press(handle, "ArrowRight");
    expect(rail.hasAttribute("data-collapsed")).toBe(false);
    expect(splitter.sizes).toEqual([20, 80]);
  });

  it("resizes and collapses on pointer drag and respects nested splitter boundaries", async () => {
    const splitter = mount(`
      <lu-splitter id="outer" data-orientation="horizontal">
        <div id="left" data-panel data-min-size="20" data-collapsible="true" style="--lu-splitter-size:30"></div>
        <div id="h-outer" role="separator" tabindex="0"></div>
        <div id="right" data-panel style="--lu-splitter-size:70">
          <lu-splitter id="inner" data-orientation="vertical">
            <div id="in-a" data-panel style="--lu-splitter-size:40"></div>
            <div id="h-inner" role="separator" tabindex="0"></div>
            <div id="in-b" data-panel style="--lu-splitter-size:60"></div>
          </lu-splitter>
        </div>
      </lu-splitter>
    `);
    await Promise.resolve();

    const left = document.getElementById("left")!;
    const right = document.getElementById("right")!;
    const hOuter = document.getElementById("h-outer")!;
    const inner = document.getElementById("inner") as SplitterElement;
    const hInner = document.getElementById("h-inner")!;

    // Outer owns only its two panels and handle.
    expect(splitter.panels.map((p) => p.id)).toEqual(["left", "right"]);
    expect(splitter.triggers.map((t) => t.id)).toEqual(["h-outer"]);

    // Mock geometry for pointer drag (1000px total panel width).
    splitter.getBoundingClientRect = () => rect(0, 0, 1024, 400);
    left.getBoundingClientRect = () => rect(0, 0, 300, 400);
    right.getBoundingClientRect = () => rect(324, 0, 700, 400);
    hOuter.getBoundingClientRect = () => rect(300, 0, 24, 400);

    hOuter.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        button: 0,
        isPrimary: true,
        clientX: 312,
        bubbles: true,
      }),
    );
    expect(splitter.hasAttribute("data-dragging")).toBe(true);

    // Drag right by +100px => +10% => [40, 60].
    document.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: 412, bubbles: true }),
    );
    expect(splitter.sizes).toEqual([40, 60]);

    // Drag far left past midpoint (10%) => collapses left to 0%.
    document.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: 50, bubbles: true }),
    );
    expect(left.hasAttribute("data-collapsed")).toBe(true);
    expect(splitter.sizes).toEqual([0, 100]);

    document.dispatchEvent(
      new PointerEvent("pointerup", { pointerId: 1, clientX: 50, bubbles: true }),
    );
    expect(splitter.hasAttribute("data-dragging")).toBe(false);

    // Inner vertical keyboard events do not bubble sizeschange to outer.
    let outerChanges = 0;
    splitter.addEventListener("sizeschange", () => outerChanges++);
    press(hInner, "ArrowDown");
    expect(inner.sizes).toEqual([45, 55]);
    expect(outerChanges).toBe(0);
  });

  it("ignores keyboard and pointer actions when disabled", async () => {
    const splitter = mount(`
      <lu-splitter data-orientation="horizontal" disabled>
        <div id="a" data-panel style="--lu-splitter-size:50"></div>
        <div role="separator" aria-disabled="true"></div>
        <div id="b" data-panel style="--lu-splitter-size:50"></div>
      </lu-splitter>
    `);
    await Promise.resolve();
    const handle = splitter.querySelector("[role='separator']")!;
    press(handle, "ArrowRight");
    handle.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        button: 0,
        isPrimary: true,
        clientX: 100,
        bubbles: true,
      }),
    );
    expect(splitter.hasAttribute("data-dragging")).toBe(false);
    expect(splitter.sizes).toEqual([50, 50]);
  });
});
