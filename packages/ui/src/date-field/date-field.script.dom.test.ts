// @vitest-environment happy-dom
// Date Field's client script (TASK-646): clicking the trigger focuses the input and calls
// `input.showPicker()`, the input keeping the focus when that throws or is missing, respects
// disabled and readonly inputs, updates localized labels from `lang`, and dynamically syncs
// `data-type`, `data-invalid`, `data-disabled`, and `data-readonly` (including `<fieldset disabled>`).
import { afterEach, describe, expect, it, vi } from "vitest";
import { DateFieldElement } from "./date-field.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

function mount(html: string): DateFieldElement {
  document.body.innerHTML = html;
  return document.body.querySelector("lu-date-field") as DateFieldElement;
}

describe("DateField client script", () => {
  it("focuses the input, then calls input.showPicker(), when the trigger is clicked", () => {
    const host = mount(`
      <lu-date-field data-type="date">
        <input type="date" aria-label="Start date" />
        <button type="button" data-action="picker" aria-label="Choose date"></button>
      </lu-date-field>
    `);
    const input = host.input!;
    // Safari closes its picker when the input loses focus, so the input must have it first.
    const focusedFirst: boolean[] = [];
    const showPicker = vi.fn(() => focusedFirst.push(document.activeElement === input));
    input.showPicker = showPicker;

    host.trigger!.click();
    expect(showPicker).toHaveBeenCalledTimes(1);
    expect(focusedFirst).toEqual([true]);
  });

  it("blurs another focused date field, then opens this picker in a later task", () => {
    vi.useFakeTimers();
    try {
      document.body.innerHTML = `
        <lu-date-field data-type="date">
          <input type="date" aria-label="Start date" />
          <button type="button" data-action="picker" aria-label="Choose start date"></button>
        </lu-date-field>
        <lu-date-field data-type="date">
          <input type="date" aria-label="End date" />
          <button type="button" data-action="picker" aria-label="Choose end date"></button>
        </lu-date-field>
      `;
      const [first, second] = document.querySelectorAll<DateFieldElement>("lu-date-field");
      const previous = first!.input!;
      const input = second!.input!;
      const showPicker = vi.fn();
      input.showPicker = showPicker;
      previous.focus();

      // Safari closes the first picker by a round trip to the app: opening this one in the same
      // task lets the late reply clear it, so it waits for the reply.
      second!.trigger!.click();
      expect(document.activeElement).not.toBe(previous);
      expect(showPicker).not.toHaveBeenCalled();

      vi.runAllTimers();
      expect(showPicker).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(input);
    } finally {
      vi.useRealTimers();
    }
  });

  it("clicks the input when showPicker is refused for want of user activation", () => {
    const host = mount(`
      <lu-date-field data-type="date">
        <input type="date" aria-label="Start date" />
        <button type="button" data-action="picker" aria-label="Choose date"></button>
      </lu-date-field>
    `);
    const input = host.input!;
    // Safari refuses showPicker() on the click that closed another field's picker; a click on the
    // input opens the picker as a click on the field does.
    input.showPicker = () => {
      throw new DOMException("Input showPicker() requires a user gesture.", "NotAllowedError");
    };
    const clicks = vi.fn();
    input.addEventListener("click", clicks);

    host.trigger!.click();
    expect(clicks).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);

    input.showPicker = () => {
      throw new DOMException("Not in a cross-origin frame", "SecurityError");
    };
    host.trigger!.click();
    expect(clicks).toHaveBeenCalledTimes(1);
  });

  it("keeps the input focused when showPicker throws or is unavailable", () => {
    const throwingHost = mount(`
      <lu-date-field data-type="date">
        <input type="date" aria-label="Start date" />
        <button type="button" data-action="picker" aria-label="Choose date"></button>
      </lu-date-field>
    `);
    const input = throwingHost.input!;
    input.showPicker = () => {
      throw new DOMException("Not allowed", "NotAllowedError");
    };
    const focusSpy = vi.spyOn(input, "focus");

    throwingHost.trigger!.click();
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);

    const missingHost = mount(`
      <lu-date-field data-type="time">
        <input type="time" aria-label="Start time" />
        <button type="button" data-action="picker" aria-label="Choose time"></button>
      </lu-date-field>
    `);
    const timeInput = missingHost.input!;
    Object.defineProperty(timeInput, "showPicker", { value: undefined, configurable: true });
    const timeFocusSpy = vi.spyOn(timeInput, "focus");

    missingHost.trigger!.click();
    expect(timeFocusSpy).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(timeInput);
  });

  it("syncs data-invalid, data-disabled, data-readonly, and disables/enables the trigger dynamically", async () => {
    const host = mount(`
      <lu-date-field data-type="date">
        <input type="date" aria-label="Due date" />
        <button type="button" data-action="picker" aria-label="Choose date"></button>
      </lu-date-field>
    `);
    await Promise.resolve();
    const input = host.input!;
    const trigger = host.trigger!;

    input.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(true);

    input.removeAttribute("aria-invalid");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(false);

    input.readOnly = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-readonly")).toBe(true);
    expect(trigger.disabled).toBe(true);

    input.readOnly = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-readonly")).toBe(false);
    expect(trigger.disabled).toBe(false);

    input.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);
    expect(trigger.disabled).toBe(true);

    input.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);
    expect(trigger.disabled).toBe(false);
  });

  it("syncs disabled state from a surrounding <fieldset disabled>", async () => {
    document.body.innerHTML = `
      <fieldset>
        <lu-date-field data-type="date">
          <input type="date" aria-label="Event date" />
          <button type="button" data-action="picker" aria-label="Choose date"></button>
        </lu-date-field>
      </fieldset>
    `;
    const fieldset = document.querySelector("fieldset")!;
    const host = document.querySelector("lu-date-field") as DateFieldElement;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);

    fieldset.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);
    expect(host.trigger!.disabled).toBe(true);

    fieldset.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);
    expect(host.trigger!.disabled).toBe(false);
  });

  it("updates localized labels from lang and preserves custom labels", async () => {
    const host = mount(`
      <lu-date-field lang="es">
        <input type="time" aria-label="Hora" />
        <button type="button" data-action="picker"></button>
      </lu-date-field>
    `);
    await Promise.resolve();
    expect(host.getAttribute("data-type")).toBe("time");
    expect(host.trigger!.getAttribute("aria-label")).toBe("Elegir hora");

    host.input!.setAttribute("type", "datetime-local");
    await Promise.resolve();
    expect(host.getAttribute("data-type")).toBe("datetime-local");
    expect(host.trigger!.getAttribute("aria-label")).toBe("Elegir fecha y hora");

    const custom = mount(`
      <lu-date-field lang="es">
        <input type="date" aria-label="Fecha" />
        <button type="button" data-action="picker" aria-label="Pick release date" data-custom-label=""></button>
      </lu-date-field>
    `);
    await Promise.resolve();
    expect(custom.trigger!.getAttribute("aria-label")).toBe("Pick release date");
  });
});
