// @vitest-environment happy-dom
// The tooltip script's Escape on server HTML: it closes an open tip, but leaves the Escape that
// ends an input method's composition alone (Base UI 1.10, #5978). Hover and focus timing in
// browsers: examples/ui-e2e.
import { beforeAll, expect, it } from "vitest";
import { installPopovers } from "../test/popover.ts";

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
