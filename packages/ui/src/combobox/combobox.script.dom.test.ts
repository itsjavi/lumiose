// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it } from "vitest";
import type { ComboboxElement } from "./combobox.script.ts";

beforeAll(async () => {
  if (typeof HTMLElement.prototype.attachInternals !== "function") {
    HTMLElement.prototype.attachInternals = function () {
      return {
        setFormValue() {},
        setValidity() {},
      } as unknown as ElementInternals;
    };
  }
  await import("./combobox.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function mount(extraInputAttrs = "", multiple = false): ComboboxElement {
  document.body.innerHTML = `<form><lu-combobox id="cb" name="fruit"${multiple ? " multiple" : ""}>
    ${multiple ? '<div data-part="chips"><span role="listitem" tabindex="0" data-value="apple">Apple<button type="button" value="apple">x</button></span></div>' : ""}
    <input role="combobox" aria-controls="cb-list" aria-expanded="false" ${extraInputAttrs} value="Apple">
    <button type="button" command="--toggle" commandfor="cb">Toggle</button>
    <button type="button" command="--clear" commandfor="cb">Clear</button>
    <div popover="manual" data-part="popup">
      <div role="listbox" id="cb-list">
        <div role="option" id="opt-apple" data-value="apple" aria-selected="true">Apple</div>
        <div role="option" id="opt-banana" data-value="banana" aria-selected="false">Banana</div>
      </div>
    </div>
  </lu-combobox></form>`;
  const el = document.querySelector("lu-combobox") as ComboboxElement;
  const popup = el.querySelector<HTMLElement>("[data-part=popup]")!;
  let shown = false;
  popup.showPopover = () => {
    shown = true;
    popup.setAttribute("data-open", "");
  };
  popup.hidePopover = () => {
    shown = false;
    popup.removeAttribute("data-open");
  };
  const origMatches = popup.matches.bind(popup);
  popup.matches = ((selector: string) =>
    selector === ":popover-open" ? shown : origMatches(selector)) as HTMLElement["matches"];
  return el;
}

it("closes the popup when Enter is pressed with nothing highlighted", async () => {
  const cb = mount();
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  input.focus();
  // Open via Alt+ArrowDown so nothing is highlighted.
  input.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowDown",
      altKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(cb.open).toBe(true);
  expect(input.getAttribute("aria-activedescendant")).toBeNull();

  const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
  input.dispatchEvent(enter);
  expect(enter.defaultPrevented).toBe(false);
  expect(cb.open).toBe(false);
});

it("locks the value and prevents opening or clearing when Combobox.Input is readonly", async () => {
  const cb = mount("readonly", true);
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const toggle = cb.querySelector<HTMLButtonElement>("button[command='--toggle']")!;
  const clear = cb.querySelector<HTMLButtonElement>("button[command='--clear']")!;
  const chip = cb.querySelector<HTMLElement>("[role=listitem]")!;
  const chipRemove = chip.querySelector<HTMLButtonElement>("button")!;

  expect(cb.value).toEqual(["apple"]);

  // Clicking input, toggle, or pressing ArrowDown does not open.
  input.click();
  expect(cb.open).toBe(false);
  toggle.click();
  expect(cb.open).toBe(false);
  const arrow = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
  input.dispatchEvent(arrow);
  expect(cb.open).toBe(false);
  expect(arrow.defaultPrevented).toBe(false);

  // Clear button, Escape, Backspace, and chip removal do not mutate values.
  clear.click();
  expect(cb.value).toEqual(["apple"]);
  const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  input.dispatchEvent(esc);
  expect(esc.defaultPrevented).toBe(false);
  expect(cb.value).toEqual(["apple"]);
  chip.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true }),
  );
  expect(cb.value).toEqual(["apple"]);
  chipRemove.click();
  expect(cb.value).toEqual(["apple"]);
});
