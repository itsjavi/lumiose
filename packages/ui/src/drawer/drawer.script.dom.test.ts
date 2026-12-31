// @vitest-environment happy-dom
// Drawer client script regressions (Base UI 1.10 parity: #6450, #6559).
import { afterEach, beforeAll, expect, it } from "vitest";

beforeAll(async () => {
  await import("./drawer.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function box(el: HTMLElement, left = 0, top = 0, width = 300, height = 400) {
  el.getBoundingClientRect = () => new DOMRect(left, top, width, height);
  Object.defineProperty(el, "offsetWidth", { configurable: true, value: width });
  Object.defineProperty(el, "offsetHeight", { configurable: true, value: height });
}

function swipe(target: Element, startX: number, startY: number, endX: number, endY: number) {
  target.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      button: 0,
      isPrimary: true,
      pointerType: "mouse",
      clientX: startX,
      clientY: startY,
    }),
  );
  document.dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      button: 0,
      isPrimary: true,
      pointerType: "mouse",
      clientX: endX,
      clientY: endY,
    }),
  );
}

it("does not start a drawer swipe inside a nested dialog or popover (#6450)", () => {
  document.body.innerHTML = `
    <dialog id="drawer" open data-swipe-direction="down">
      <div id="nested-pop" popover="manual"><div id="pop-body">Popover</div></div>
      <dialog id="nested-dialog" open><div id="dlg-body">Dialog</div></dialog>
    </dialog>`;
  const drawer = document.getElementById("drawer") as HTMLDialogElement;
  box(drawer);

  swipe(document.getElementById("pop-body")!, 100, 100, 100, 150);
  expect(drawer.hasAttribute("data-swiping")).toBe(false);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));

  swipe(document.getElementById("dlg-body")!, 100, 100, 100, 150);
  expect(drawer.hasAttribute("data-swiping")).toBe(false);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
});

it("respects RTL horizontal scroll edges before starting a swipe (#6559)", () => {
  document.body.innerHTML = `
    <dialog id="drawer" open data-swipe-direction="right">
      <div id="scroller" style="direction: rtl; overflow-x: auto;">
        <div id="inner">Content</div>
      </div>
    </dialog>`;
  const drawer = document.getElementById("drawer") as HTMLDialogElement;
  const scroller = document.getElementById("scroller") as HTMLElement;
  const inner = document.getElementById("inner") as HTMLElement;
  box(drawer);
  Object.defineProperty(scroller, "scrollWidth", { configurable: true, value: 500 });
  Object.defineProperty(scroller, "clientWidth", { configurable: true, value: 200 });

  // In RTL, scrollLeft = 0 is the right edge; content can still scroll left (to -300),
  // so swiping right must scroll content instead of dismissing the drawer.
  scroller.scrollLeft = 0;
  swipe(inner, 50, 100, 120, 100);
  expect(drawer.hasAttribute("data-swiping")).toBe(false);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));

  // At the left edge (scrollLeft = -300), no room left to scroll: swiping right starts the swipe.
  scroller.scrollLeft = -300;
  swipe(inner, 50, 100, 120, 100);
  expect(drawer.hasAttribute("data-swiping")).toBe(true);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));

  // Reversed direction ("left"): at scrollLeft = -300 (left edge), content can still scroll right.
  drawer.setAttribute("data-swipe-direction", "left");
  drawer.setAttribute("open", "");
  scroller.scrollLeft = -300;
  swipe(inner, 150, 100, 80, 100);
  expect(drawer.hasAttribute("data-swiping")).toBe(false);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));

  // At scrollLeft = 0 (right edge), swiping left starts the swipe.
  scroller.scrollLeft = 0;
  swipe(inner, 150, 100, 80, 100);
  expect(drawer.hasAttribute("data-swiping")).toBe(true);
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
});
