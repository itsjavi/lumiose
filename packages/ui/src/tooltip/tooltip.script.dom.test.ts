// @vitest-environment happy-dom
// The tooltip script's Escape on server HTML: it closes an open tip, but leaves the Escape that
// ends an input method's composition alone (Base UI 1.10, #5978). Hover and focus timing in
// browsers: examples/ui-e2e.
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { installPopovers } from "../test/popover.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

beforeAll(async () => {
  installPopovers();
  // happy-dom has no :focus-visible: a keyboard focus, for the script.
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selector: string) {
    return selector === ":focus-visible" || matches.call(this, selector);
  } as Element["matches"];
  await import("./tooltip.script.ts");
});

function escape(target: Element, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", {
    key: "Escape",
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

it("closes on Escape, but not on the Escape that ends a composition", () => {
  document.body.innerHTML = `<input aria-describedby="tip" id="field"><div id="tip" popover="manual" role="tooltip">Help</div>`;
  const field = document.getElementById("field")!;
  const tip = document.getElementById("tip")!;
  field.focus();
  expect(tip.matches(":popover-open")).toBe(true);
  expect(escape(field, { isComposing: true }).defaultPrevented).toBe(false);
  expect(escape(field, { keyCode: 229 }).defaultPrevented).toBe(false);
  expect(tip.matches(":popover-open")).toBe(true);
  expect(escape(field).defaultPrevented).toBe(true);
  expect(tip.matches(":popover-open")).toBe(false);
});

it("does not open after a pending hover delay if the trigger becomes disabled", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  // Move past the 400ms warm-group window left by the previous test so data-tooltip-delay applies.
  vi.spyOn(performance, "now").mockReturnValue(performance.now() + 1000);
  document.body.innerHTML = `<button type="button" id="btn" aria-describedby="tip" data-tooltip-delay="300">Help</button><span id="tip" popover="hint" role="tooltip">Tip</span>`;
  const btn = document.getElementById("btn")!;
  const tip = document.getElementById("tip")!;
  btn.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
  expect(tip.matches(":popover-open")).toBe(false);
  btn.setAttribute("data-trigger-disabled", "");
  vi.advanceTimersByTime(400);
  expect(tip.matches(":popover-open")).toBe(false);
});
