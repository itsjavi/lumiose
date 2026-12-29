// @vitest-environment happy-dom
// Color Field's client script (TASK-645): keeps `--lu-color` and default `ColorField.Value`
// synced on `input`, `change`, programmatic `.value` updates, and native form `reset`; syncs
// `data-invalid` and `data-disabled` (including `<fieldset disabled>`); and drops fallback
// `aria-label` when an external `<label for>` associates with the input.
import { afterEach, describe, expect, it } from "vitest";
import { ColorFieldElement } from "./color-field.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

function mount(html: string): ColorFieldElement {
  document.body.innerHTML = html;
  return document.body.querySelector("lu-color-field") as ColorFieldElement;
}

describe("ColorField client script", () => {
  it("syncs --lu-color and default ColorField.Value on input, change, and programmatic .value", () => {
    const host = mount(`
      <lu-color-field style="--lu-color: #2563eb">
        <span data-trigger="">
          <input type="color" id="c1" value="#2563eb" aria-label="Accent" />
          <span aria-hidden="true" data-swatch=""></span>
          <output aria-live="off" data-value="" for="c1">#2563eb</output>
        </span>
      </lu-color-field>
    `);
    const input = host.input!;
    const output = host.querySelector("output")!;

    expect(host.value).toBe("#2563eb");
    expect(host.style.getPropertyValue("--lu-color")).toBe("#2563eb");

    input.value = "#16a34a";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(host.style.getPropertyValue("--lu-color")).toBe("#16a34a");
    expect(output.textContent).toBe("#16a34a");

    input.value = "#dc2626";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(host.style.getPropertyValue("--lu-color")).toBe("#dc2626");
    expect(output.textContent).toBe("#dc2626");

    host.value = "#f5a300";
    expect(input.value).toBe("#f5a300");
    expect(host.style.getPropertyValue("--lu-color")).toBe("#f5a300");
    expect(output.textContent).toBe("#f5a300");
  });

  it("does not overwrite a custom-rendered ColorField.Value (output without for)", () => {
    const host = mount(`
      <lu-color-field style="--lu-color: #2563eb">
        <span data-trigger="">
          <input type="color" id="c2" value="#2563eb" aria-label="Accent" />
          <span aria-hidden="true" data-swatch=""></span>
        </span>
        <output aria-live="off" data-value="">Custom: #2563EB</output>
      </lu-color-field>
    `);
    host.value = "#16a34a";
    expect(host.style.getPropertyValue("--lu-color")).toBe("#16a34a");
    expect(host.querySelector("output")!.textContent).toBe("Custom: #2563EB");
  });

  it("resyncs --lu-color and ColorField.Value on native form reset", async () => {
    document.body.innerHTML = `
      <form>
        <lu-color-field style="--lu-color: #2563eb">
          <span data-trigger="">
            <input type="color" id="c3" name="accent" value="#2563eb" aria-label="Accent" />
            <span aria-hidden="true" data-swatch=""></span>
            <output aria-live="off" data-value="" for="c3">#2563eb</output>
          </span>
        </lu-color-field>
      </form>
    `;
    const form = document.querySelector("form")!;
    const host = document.querySelector("lu-color-field") as ColorFieldElement;
    const input = host.input!;
    const output = host.querySelector("output")!;

    input.value = "#dc2626";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(host.style.getPropertyValue("--lu-color")).toBe("#dc2626");
    expect(output.textContent).toBe("#dc2626");

    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(input.value).toBe("#2563eb");
    expect(host.style.getPropertyValue("--lu-color")).toBe("#2563eb");
    expect(output.textContent).toBe("#2563eb");
  });

  it("syncs data-invalid and data-disabled dynamically, including ancestor <fieldset disabled>", async () => {
    document.body.innerHTML = `
      <fieldset>
        <lu-color-field>
          <span data-trigger="">
            <input type="color" value="#000000" aria-label="Accent" />
            <span aria-hidden="true" data-swatch=""></span>
          </span>
        </lu-color-field>
      </fieldset>
    `;
    const fieldset = document.querySelector("fieldset")!;
    const host = document.querySelector("lu-color-field") as ColorFieldElement;
    const input = host.input!;

    input.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(true);

    input.removeAttribute("aria-invalid");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(false);

    input.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);

    input.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);

    fieldset.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);

    fieldset.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);
  });

  it("removes fallback aria-label when an external <label for> names the input", async () => {
    document.body.innerHTML = `
      <label for="ext-color">Background</label>
      <lu-color-field>
        <span data-trigger="">
          <input type="color" id="ext-color" value="#000000" aria-label="Choose color" data-default-label="" />
          <span aria-hidden="true" data-swatch=""></span>
        </span>
      </lu-color-field>
    `;
    const host = document.querySelector("lu-color-field") as ColorFieldElement;
    await Promise.resolve();
    expect(host.input!.hasAttribute("aria-label")).toBe(false);
  });
});
