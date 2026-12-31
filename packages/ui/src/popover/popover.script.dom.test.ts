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
  // happy-dom does not run native popovertarget toggle on click, so fire the popover lifecycle.
  popup.showPopover();
  toggled(popup, "open");
  expect(document.activeElement).toBe(inside);

  // Closing leaves focus on body -> must return to the trigger, NOT the unrelated focused button.
  inside.blur();
  popup.hidePopover();
  toggled(popup, "closed");
  expect(document.activeElement).toBe(trigger);
});
