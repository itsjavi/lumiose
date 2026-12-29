// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it } from "vitest";
import type { ComboboxElement } from "./combobox.script.ts";

const formValues = new WeakMap<Element, FormData | string | File | null>();
const validities = new WeakMap<Element, ValidityStateFlags>();

beforeAll(async () => {
  if (typeof HTMLElement.prototype.attachInternals !== "function") {
    HTMLElement.prototype.attachInternals = function () {
      const host = this;
      return {
        setFormValue(value: FormData | string | File | null) {
          formValues.set(host, value);
        },
        setValidity(flags: ValidityStateFlags = {}) {
          validities.set(host, flags);
        },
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

it("submits empty string for an empty single combobox while keeping multiple empty and free untouched", async () => {
  // Single empty combobox submits "".
  document.body.innerHTML = `<form><lu-combobox id="single" name="country">
    <input role="combobox" aria-controls="single-list" aria-expanded="false">
    <div role="listbox" id="single-list" popover="manual">
      <div role="option" id="s-de" data-value="de" aria-selected="false">Germany</div>
    </div>
  </lu-combobox></form>`;
  const single = document.getElementById("single") as ComboboxElement;
  await Promise.resolve();
  expect(formValues.get(single)).toBe("");
  expect(validities.get(single)).toEqual({});

  // Required empty single combobox still sets valueMissing and submits "".
  single.setAttribute("required", "");
  single.value = "";
  expect(formValues.get(single)).toBe("");
  expect(validities.get(single)).toEqual({ valueMissing: true });

  // Multiple empty combobox submits an empty FormData (no entries).
  document.body.innerHTML = `<form><lu-combobox id="multi" name="tags" multiple>
    <input role="combobox" aria-controls="multi-list" aria-expanded="false">
    <div role="listbox" id="multi-list" popover="manual">
      <div role="option" id="m-a" data-value="a" aria-selected="false">A</div>
    </div>
  </lu-combobox></form>`;
  const multi = document.getElementById("multi") as ComboboxElement;
  await Promise.resolve();
  const data = formValues.get(multi);
  expect(data).toBeInstanceOf(FormData);
  expect([...(data as FormData).entries()]).toEqual([]);

  // Autocomplete (`free`) keeps formValue null (its native input submits directly).
  document.body.innerHTML = `<form><lu-combobox id="auto" name="query" free>
    <input role="combobox" name="query" aria-controls="auto-list" aria-expanded="false">
    <div role="listbox" id="auto-list" popover="manual">
      <div role="option" id="a-x" data-value="x">X</div>
    </div>
  </lu-combobox></form>`;
  const auto = document.getElementById("auto") as ComboboxElement;
  await Promise.resolve();
  expect(formValues.get(auto)).toBeNull();
});

it("caps matching options to the limit attribute", async () => {
  document.body.innerHTML = `<form><lu-combobox id="limited" name="fruit" limit="2">
    <input role="combobox" aria-controls="limited-list" aria-expanded="false">
    <div role="listbox" id="limited-list" popover="manual">
      <div role="option" id="l-a" data-value="a">Apple</div>
      <div role="option" id="l-b" data-value="b">Apricot</div>
      <div role="option" id="l-c" data-value="c">Avocado</div>
    </div>
  </lu-combobox></form>`;
  const cb = document.getElementById("limited") as ComboboxElement;
  const popup = document.getElementById("limited-list")!;
  let shown = false;
  popup.showPopover = () => {
    shown = true;
  };
  popup.hidePopover = () => {
    shown = false;
  };
  const origMatches = popup.matches.bind(popup);
  popup.matches = ((selector: string) =>
    selector === ":popover-open" ? shown : origMatches(selector)) as HTMLElement["matches"];
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  await Promise.resolve();
  input.focus();

  input.value = "a";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  const visible = [...cb.querySelectorAll<HTMLElement>("[role=option]")].filter((o) => !o.hidden);
  expect(visible.map((o) => o.dataset.value)).toEqual(["a", "b"]);

  input.value = "av";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  const narrowed = [...cb.querySelectorAll<HTMLElement>("[role=option]")].filter((o) => !o.hidden);
  expect(narrowed.map((o) => o.dataset.value)).toEqual(["c"]);
});
