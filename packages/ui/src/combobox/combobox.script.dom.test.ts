// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it } from "vitest";
import type { ComboboxElement } from "./combobox.script.ts";

const formValues = new WeakMap<Element, FormData | string | File | null>();
const validities = new WeakMap<Element, ValidityStateFlags>();

beforeAll(async () => {
  if (typeof HTMLElement.prototype.attachInternals !== "function") {
    HTMLElement.prototype.attachInternals = function () {
      return {
        setFormValue: (value: FormData | string | File | null) => {
          formValues.set(this, value);
        },
        setValidity: (flags: ValidityStateFlags = {}) => {
          validities.set(this, flags);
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

it("takes the ordered server values once, including a label outside the list, and keeps a search", async () => {
  const cb = mount("", true);
  cb.querySelector("[data-part=chips]")!.id = "cb-chips";
  cb.insertAdjacentHTML(
    "beforeend",
    `
    <input type="hidden" name="fruit" data-selection value="pear" data-label="Pear">
    <input type="hidden" name="fruit" data-selection value="apple" data-label="Apple">
    <input type="hidden" name="other" value="keep">
  `,
  );
  cb.input!.value = "Ban";
  await Promise.resolve();
  expect(cb.querySelectorAll("input[type=hidden]")).toHaveLength(1);
  expect(cb.querySelector("input[name=other]")).not.toBeNull();
  expect(cb.value).toEqual(["pear", "apple"]);
  expect((formValues.get(cb) as FormData).getAll("fruit")).toEqual(["pear", "apple"]);
  expect(cb.input!.value).toBe("Ban");
  expect(cb.querySelector<HTMLElement>("#opt-apple")!.hidden).toBe(true);
  expect(cb.querySelector<HTMLElement>("#opt-banana")!.hidden).toBe(false);
  cb.value = ["banana"];
  cb.formResetCallback();
  expect(cb.value).toEqual(["pear", "apple"]);
  expect(cb.querySelector("#cb-chips")!.textContent).toContain("Pear");
});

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

it("restores data-highlighted when a highlighted option is re-rendered and clears stale activedescendant (#6376)", async () => {
  const cb = mount();
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const listbox = cb.querySelector<HTMLElement>("[role=listbox]")!;
  input.focus();
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
  );
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-apple");
  expect(document.getElementById("opt-apple")!.hasAttribute("data-highlighted")).toBe(true);

  // Replace option nodes in place with new DOM elements carrying the same id.
  listbox.innerHTML = `
    <div role="option" id="opt-apple" data-value="apple" aria-selected="true">Apple</div>
    <div role="option" id="opt-banana" data-value="banana" aria-selected="false">Banana</div>`;
  await Promise.resolve();
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-apple");
  expect(document.getElementById("opt-apple")!.hasAttribute("data-highlighted")).toBe(true);

  // Remove the highlighted option completely: aria-activedescendant must not stay dangling.
  listbox.innerHTML = `<div role="option" id="opt-banana" data-value="banana">Banana</div>`;
  await Promise.resolve();
  expect(input.getAttribute("aria-activedescendant")).toBeNull();
});

it("opens by pointer or `open` with only the selection highlighted, as in Base UI (#7)", async () => {
  const cb = mount();
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const toggle = cb.querySelector<HTMLButtonElement>("button[command='--toggle']")!;
  const enter = () => {
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    return event;
  };

  // Empty: a click on the input, the trigger or `open` highlights nothing, and Enter chooses nothing.
  cb.value = "";
  input.value = "";
  input.focus();
  input.click();
  expect(cb.open).toBe(true);
  expect(input.getAttribute("aria-activedescendant")).toBeNull();
  expect(cb.querySelector("[data-highlighted]")).toBeNull();
  expect(enter().defaultPrevented).toBe(false);
  expect(cb.value).toBe("");
  expect(cb.open).toBe(false);

  toggle.click();
  expect(cb.open).toBe(true);
  expect(input.getAttribute("aria-activedescendant")).toBeNull();
  toggle.click();
  expect(cb.open).toBe(false);

  cb.open = true;
  expect(input.getAttribute("aria-activedescendant")).toBeNull();
  cb.open = false;

  // With a selection, each of them highlights it.
  cb.value = "banana";
  input.click();
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-banana");
  cb.open = false;
  toggle.click();
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-banana");
  cb.open = false;
  cb.open = true;
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-banana");
  cb.open = false;

  // The arrow keys still open on the first or last option without a selection.
  cb.value = "";
  input.value = "";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
  );
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-banana");
});

it("chooses the highlighted option on Space when the input is empty and the popup is open (#5997)", async () => {
  const cb = mount();
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  cb.value = "";
  input.value = "";
  input.focus();
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
  );
  expect(cb.open).toBe(true);
  expect(input.getAttribute("aria-activedescendant")).toBe("opt-apple");

  const space = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
  input.dispatchEvent(space);
  expect(space.defaultPrevented).toBe(true);
  expect(cb.value).toBe("apple");
  expect(cb.open).toBe(false);
});

it("forwards ArrowDown, Enter, Space, and printable letters from a focused chip to the input", async () => {
  const cb = mount("", true);
  await Promise.resolve();
  const input = cb.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const chip = cb.querySelector<HTMLElement>("[role=listitem]")!;
  // Ensure chip is in the `#part("chips")` container (`id="cb-chips"`).
  cb.querySelector<HTMLElement>("[data-part=chips]")!.id = "cb-chips";

  // Printable letter focuses the input without preventing default so the browser types it.
  chip.focus();
  const letter = new KeyboardEvent("keydown", { key: "b", bubbles: true, cancelable: true });
  chip.dispatchEvent(letter);
  expect(document.activeElement).toBe(input);
  expect(letter.defaultPrevented).toBe(false);

  // ArrowDown focuses the input and opens the popup.
  chip.focus();
  const down = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
  chip.dispatchEvent(down);
  expect(document.activeElement).toBe(input);
  expect(down.defaultPrevented).toBe(true);
  expect(cb.open).toBe(true);

  // Close, then Enter from chip focuses input and opens popup.
  cb.open = false;
  chip.focus();
  const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
  chip.dispatchEvent(enter);
  expect(document.activeElement).toBe(input);
  expect(enter.defaultPrevented).toBe(true);
  expect(cb.open).toBe(true);

  // Close, then Space from chip focuses input and opens popup.
  cb.open = false;
  chip.focus();
  const space = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
  chip.dispatchEvent(space);
  expect(document.activeElement).toBe(input);
  expect(space.defaultPrevented).toBe(true);
  expect(cb.open).toBe(true);

  // Enter and Space on the chip's nested Remove button must not be intercepted.
  cb.open = false;
  const removeBtn = chip.querySelector<HTMLButtonElement>("button")!;
  removeBtn.focus();
  const btnEnter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
  removeBtn.dispatchEvent(btnEnter);
  expect(btnEnter.defaultPrevented).toBe(false);
  expect(cb.open).toBe(false);
  const btnSpace = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
  removeBtn.dispatchEvent(btnSpace);
  expect(btnSpace.defaultPrevented).toBe(false);
  expect(cb.open).toBe(false);
});

it("syncs typed text, filter, Clear button, and Escape when free-mode value is set programmatically", async () => {
  document.body.innerHTML = `<form><lu-combobox id="ac" name="query" free inline>
    <input role="combobox" name="query" aria-controls="ac-list" aria-expanded="false" value="">
    <button type="button" command="--clear" commandfor="ac">Clear</button>
    <div role="listbox" id="ac-list" popover="manual">
      <div role="option" id="ac-a" data-value="Apple">Apple</div>
      <div role="option" id="ac-b" data-value="Banana">Banana</div>
    </div>
  </lu-combobox></form>`;
  const ac = document.getElementById("ac") as ComboboxElement;
  const popup = document.getElementById("ac-list")!;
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
  const input = ac.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const clear = ac.querySelector<HTMLButtonElement>("button[command='--clear']")!;
  await Promise.resolve();
  expect(clear.hidden).toBe(true);

  ac.value = "Ban";
  expect(ac.value).toBe("Ban");
  expect(input.value).toBe("Ban");
  expect(clear.hidden).toBe(false);
  expect(document.getElementById("ac-a")!.hidden).toBe(true);
  expect(document.getElementById("ac-b")!.hidden).toBe(false);

  // Open via ArrowDown (inline fills "Banana"), then Escape must restore "Ban", not "".
  input.focus();
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
  );
  expect(ac.open).toBe(true);
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
  );
  expect(ac.open).toBe(false);
  expect(input.value).toBe("Ban");
});
