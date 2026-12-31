// @vitest-environment happy-dom
// `<lu-angle-slider>` client script tests (TASK-647): upgrade hiding of native input, keyboard
// wrap-around & large steps, pointer click/drag across quadrants, marker `data-state` updates,
// label click focusing thumb, disabled/readonly/invalid & `<fieldset disabled>` sync, and form
// reset.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { lastStep } from "./format.ts";
import type { AngleSliderElement } from "./angle-slider.script.ts";

beforeAll(async () => {
  await import("./angle-slider.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function mount({
  value = 0,
  step = 1,
  largeStep = 15,
  disabled = false,
  readOnly = false,
  invalid = false,
  format = "",
  locale = "en-US",
  markers = [0, 90, 180, 270],
  withForm = false,
  withFieldsetDisabled = false,
}: {
  value?: number;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  format?: string;
  locale?: string;
  markers?: number[];
  withForm?: boolean;
  withFieldsetDisabled?: boolean;
} = {}): AngleSliderElement {
  const sliderHtml = `
    <lu-angle-slider
      step="${step}"
      large-step="${largeStep}"
      ${format ? `format='${format}'` : ""}
      ${locale ? `locale="${locale}"` : ""}
      data-value="${value}"
      ${disabled ? 'data-disabled=""' : ""}
      ${readOnly ? 'data-readonly=""' : ""}
      ${invalid ? 'data-invalid=""' : ""}
      style="--lu-angle:${value}deg"
    >
      <label id="lbl" for="inp" data-label="">Rotation</label>
      <output aria-live="off" data-value="" for="inp">${value}°</output>
      <div data-control="">
        <div
          data-thumb=""
          role="slider"
          tabindex="${disabled ? -1 : 0}"
          aria-valuemin="0"
          aria-valuemax="${lastStep(step)}"
          aria-valuenow="${value}"
          aria-valuetext="${value}°"
          aria-labelledby="lbl"
          ${disabled ? 'aria-disabled="true"' : ""}
          ${readOnly ? 'aria-readonly="true"' : ""}
          ${invalid ? 'aria-invalid="true"' : ""}
        ></div>
        <div aria-hidden="true" data-marker-group="">
          ${markers
            .map(
              (m) =>
                `<div data-marker="" data-value="${m}" data-state="${m === value ? "at-value" : m < value ? "under-value" : "over-value"}" style="--lu-marker-value:${m}deg"></div>`,
            )
            .join("")}
        </div>
      </div>
      <input
        data-input=""
        type="number"
        id="inp"
        name="angle"
        min="0"
        max="${lastStep(step)}"
        step="${step}"
        value="${value}"
        ${disabled ? "disabled" : ""}
        ${readOnly ? "readonly" : ""}
        ${invalid ? 'aria-invalid="true"' : ""}
      />
    </lu-angle-slider>
  `;
  const wrapped = withFieldsetDisabled
    ? `<fieldset disabled><legend>Group</legend>${sliderHtml}</fieldset>`
    : sliderHtml;
  document.body.innerHTML = withForm ? `<form>${wrapped}</form>` : wrapped;
  return document.querySelector("lu-angle-slider") as AngleSliderElement;
}

const key = (target: Element, name: string, shiftKey = false) =>
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: name, shiftKey, bubbles: true, cancelable: true }),
  );

describe("<lu-angle-slider> client script", () => {
  it("hides the native input from tab order/a11y on upgrade and syncs CSS variable and output", () => {
    const el = mount({ value: 45 });
    expect(el.value).toBe(45);
    expect(el.style.getPropertyValue("--lu-angle")).toBe("45deg");
    expect(el.input!.tabIndex).toBe(-1);
    expect(el.input!.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelector("output")!.textContent).toBe("45°");
    expect(el.thumb!.getAttribute("aria-valuetext")).toBe("45°");
  });

  it("handles keyboard arrows, PageUp/PageDown, Shift+Arrow, Home, End, and modulo-360 wrap-around", () => {
    const el = mount({ value: 359, step: 1, largeStep: 15 });
    const thumb = el.thumb!;
    const inputs: number[] = [];
    const commits: number[] = [];
    el.addEventListener("input", () => inputs.push(el.value));
    el.addEventListener("change", () => commits.push(el.value));

    key(thumb, "ArrowRight");
    expect(el.value).toBe(0);
    key(thumb, "ArrowLeft");
    expect(el.value).toBe(359);
    key(thumb, "ArrowUp");
    expect(el.value).toBe(0);
    key(thumb, "ArrowDown");
    expect(el.value).toBe(359);
    key(thumb, "PageUp");
    expect(el.value).toBe(14);
    key(thumb, "PageDown");
    expect(el.value).toBe(359);
    key(thumb, "ArrowRight", true);
    expect(el.value).toBe(14);
    key(thumb, "ArrowLeft", true);
    expect(el.value).toBe(359);
    key(thumb, "Home");
    expect(el.value).toBe(0);
    // Home again when already 0 emits nothing.
    key(thumb, "Home");
    expect(el.value).toBe(0);
    key(thumb, "End");
    expect(el.value).toBe(359);

    expect(inputs).toEqual([0, 359, 0, 359, 14, 359, 14, 359, 0, 359]);
    expect(commits).toEqual([0, 359, 0, 359, 14, 359, 14, 359, 0, 359]);
    expect(el.input!.value).toBe("359");
    expect(el.style.getPropertyValue("--lu-angle")).toBe("359deg");
    expect(el.querySelector("output")!.textContent).toBe("359°");
  });

  it("updates marker data-state live as value changes", () => {
    const el = mount({ value: 0, markers: [0, 90, 180, 270] });
    const states = () =>
      [...el.querySelectorAll("[data-marker]")].map((m) => m.getAttribute("data-state"));

    expect(states()).toEqual(["at-value", "over-value", "over-value", "over-value"]);
    el.value = 90;
    expect(states()).toEqual(["under-value", "at-value", "over-value", "over-value"]);
    el.value = 200;
    expect(states()).toEqual(["under-value", "under-value", "under-value", "over-value"]);
  });

  it("handles pointer click and drag on Control, ignoring secondary buttons", () => {
    const el = mount({ value: 0, step: 1 });
    const control = el.control!;
    vi.spyOn(control, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 100,
      width: 80,
      height: 80,
      right: 180,
      bottom: 180,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });

    const onInput = vi.fn();
    const onChange = vi.fn();
    el.addEventListener("input", onInput);
    el.addEventListener("change", onChange);

    // Secondary mouse button is ignored.
    control.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 2,
        isPrimary: true,
        pointerId: 1,
        clientX: 170,
        clientY: 140,
      }),
    );
    expect(el.value).toBe(0);
    expect(onInput).not.toHaveBeenCalled();

    // Primary pointer down at 3 o'clock -> 90°, drag to 6 o'clock -> 180°, release -> commit.
    control.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        isPrimary: true,
        pointerId: 1,
        clientX: 170,
        clientY: 140,
      }),
    );
    expect(el.value).toBe(90);
    expect(el.hasAttribute("data-dragging")).toBe(true);
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(0);

    document.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 1,
        clientX: 140,
        clientY: 170,
      }),
    );
    expect(el.value).toBe(180);
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledTimes(0);

    document.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 1,
        clientX: 140,
        clientY: 170,
      }),
    );
    expect(el.hasAttribute("data-dragging")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("focuses Thumb when Label is clicked, unless disabled", () => {
    const el = mount({ value: 30 });
    const label = el.querySelector("label")!;
    label.click();
    expect(document.activeElement).toBe(el.thumb);

    const disabledEl = mount({ value: 30, disabled: true });
    disabledEl.querySelector("label")!.click();
    expect(document.activeElement).not.toBe(disabledEl.thumb);
  });

  it("respects disabled, readOnly, and ancestor <fieldset disabled>", async () => {
    const ro = mount({ value: 45, readOnly: true });
    key(ro.thumb!, "ArrowRight");
    expect(ro.value).toBe(45);
    expect(ro.thumb!.tabIndex).toBe(0);
    expect(ro.thumb!.getAttribute("aria-readonly")).toBe("true");

    const fs = mount({ value: 45, withFieldsetDisabled: true });
    await Promise.resolve();
    expect(fs.hasAttribute("data-disabled")).toBe(true);
    expect(fs.thumb!.tabIndex).toBe(-1);
    expect(fs.thumb!.getAttribute("aria-disabled")).toBe("true");
    key(fs.thumb!, "ArrowRight");
    expect(fs.value).toBe(45);

    const fieldset = document.querySelector("fieldset")!;
    fieldset.disabled = false;
    await new Promise((resolve) => queueMicrotask(() => resolve(undefined)));
    expect(fs.hasAttribute("data-disabled")).toBe(false);
    expect(fs.thumb!.tabIndex).toBe(0);
  });

  it.each([
    [11, 352],
    [7, 357],
    [0.7, 359.8],
  ])("wraps both ways and restores the last tick on reset with step %s", async (step, last) => {
    const el = mount({ value: last, step, withForm: true });
    const thumb = el.thumb!;
    expect(thumb.getAttribute("aria-valuemax")).toBe(String(last));
    key(thumb, "ArrowRight");
    expect(el.value).toBe(0);
    key(thumb, "ArrowLeft");
    expect(el.value).toBe(last);
    key(thumb, "Home");
    el.input!.form!.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(el.value).toBe(last);
    expect(el.input!.value).toBe(String(last));
    expect(thumb.getAttribute("aria-valuenow")).toBe(String(last));
  });

  it("restores angle, CSS variable, markers, and Value output on native form reset", async () => {
    const el = mount({ value: 45, withForm: true });
    const form = document.querySelector("form")!;
    key(el.thumb!, "PageUp");
    expect(el.value).toBe(60);
    expect(el.input!.value).toBe("60");

    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(el.value).toBe(45);
    expect(el.style.getPropertyValue("--lu-angle")).toBe("45deg");
    expect(el.querySelector("output")!.textContent).toBe("45°");
    expect(el.thumb!.getAttribute("aria-valuenow")).toBe("45");
  });
});
