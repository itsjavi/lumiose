// @vitest-environment happy-dom
// Popover client script regressions (Base UI 1.10 parity).
import { afterEach, beforeAll, expect, it } from "vitest";
import { installPopovers, toggled } from "../test/popover.ts";

beforeAll(async () => {
  installPopovers();
  await import("./popover.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function beforeToggle(popup: HTMLElement, newState: "open" | "closed") {
  const oldState = newState === "open" ? "closed" : "open";
  popup.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState, oldState }));
}

it("records the trigger as opener when activated via .click() without focusing it (#6016)", () => {
  document.body.innerHTML = `
    <button id="other" type="button">Other</button>
    <button id="trigger" type="button" popovertarget="pop">Open</button>
    <div id="pop" popover="auto" data-side="bottom" role="dialog">
      <button id="inside" type="button">Inside</button>
    </div>`;
  const other = document.getElementById("other") as HTMLButtonElement;
  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const popup = document.getElementById("pop") as HTMLElement;
  const inside = document.getElementById("inside") as HTMLButtonElement;

  // Another unrelated button holds focus while a screen reader or .click() activates the trigger.
  other.focus();
  expect(document.activeElement).toBe(other);
  trigger.click();
  // Fire beforetoggle while `other` is still focused, as a real browser does before toggle.
  beforeToggle(popup, "open");
  popup.showPopover();
  toggled(popup, "open");
  expect(document.activeElement).toBe(inside);

  // Closing leaves focus on body -> must return to the trigger, NOT the unrelated focused button.
  inside.blur();
  beforeToggle(popup, "closed");
  popup.hidePopover();
  toggled(popup, "closed");
  expect(document.activeElement).toBe(trigger);
});

it("does not leak a previous opener after closing via outside focus", () => {
  document.body.innerHTML = `
    <button id="other" type="button">Other</button>
    <button id="trigger" type="button" popovertarget="pop">Open</button>
    <div id="pop" popover="auto" data-side="bottom" role="dialog">
      <button id="inside" type="button">Inside</button>
    </div>`;
  const other = document.getElementById("other") as HTMLButtonElement;
  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const popup = document.getElementById("pop") as HTMLElement;
  const inside = document.getElementById("inside") as HTMLButtonElement;

  // Open via trigger, then close while focus moves to `other` (early-return path on close).
  trigger.click();
  beforeToggle(popup, "open");
  popup.showPopover();
  toggled(popup, "open");
  other.focus();
  beforeToggle(popup, "closed");
  popup.hidePopover();
  toggled(popup, "closed");
  expect(document.activeElement).toBe(other);

  // Programmatic open while `other` holds focus must record `other`, not the stale `trigger`.
  beforeToggle(popup, "open");
  popup.showPopover();
  toggled(popup, "open");
  inside.blur();
  beforeToggle(popup, "closed");
  popup.hidePopover();
  toggled(popup, "closed");
  expect(document.activeElement).toBe(other);
});
