// Server HTML and unit math tests for AngleSlider (TASK-647): modulo-360 normalization, pointer
// angle geometry, formatting fallbacks, ARIA wiring, marker states, native numeric input fallback,
// Field integration, and Form.values refill.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { AngleSlider } from "./angle-slider.tsx";
import {
  angleFromPoint,
  formatAngle,
  lastStep,
  markerState,
  moveAngle,
  normalizeAngle,
} from "./format.ts";

describe("AngleSlider math and formatting", () => {
  it("normalizes angles modulo 360 cleanly without -0 or floating-point noise", () => {
    expect(normalizeAngle(0)).toBe(0);
    expect(normalizeAngle(-0)).toBe(0);
    expect(Object.is(normalizeAngle(-0), -0)).toBe(false);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(-1)).toBe(359);
    expect(normalizeAngle(-90)).toBe(270);
    expect(normalizeAngle(725)).toBe(5);
    expect(normalizeAngle(359.7, 1)).toBe(0);
    expect(normalizeAngle(44, 15)).toBe(45);
    expect(normalizeAngle(353, 15)).toBe(0);
    expect(normalizeAngle(350, 15)).toBe(345);
    expect(normalizeAngle(0.3, 0.1)).toBe(0.3);
    expect(normalizeAngle(Number.NaN)).toBe(0);
  });

  it("wraps on the step index and keeps normalized values on the same tick", () => {
    expect(normalizeAngle(359, 11)).toBe(0);
    expect(normalizeAngle(-11, 11)).toBe(352);
    expect(normalizeAngle(-361, 11)).toBe(0);
    expect(normalizeAngle(359, 2.75)).toBe(0);
    expect(normalizeAngle(-0.2, 0.7)).toBe(359.8);
    for (const step of [7, 11, 2.75, 0.7, 0.1, 0.025, 360, 400]) {
      const last = lastStep(step);
      expect(moveAngle(last, step, step)).toBe(0);
      expect(moveAngle(0, -step, step)).toBe(last);
      for (const degrees of [-721, -17, -1, 0, 1, 350, 359, 360, 725]) {
        const value = normalizeAngle(degrees, step);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(last);
        expect(value / step).toBeCloseTo(Math.round(value / step), 9);
        expect(normalizeAngle(value, step)).toBe(value);
      }
    }
  });

  it("computes the last step strictly below 360", () => {
    expect(lastStep(1)).toBe(359);
    expect(lastStep(15)).toBe(345);
    expect(lastStep(45)).toBe(315);
    expect(lastStep(0.5)).toBe(359.5);
    expect(lastStep(7)).toBe(357);
    expect(lastStep(11)).toBe(352);
    expect(lastStep(0.7)).toBe(359.8);
    expect(lastStep(0.1)).toBe(359.9);
    expect(lastStep(360)).toBe(0);
  });

  it("maps pointer coordinates clockwise with 0° at 12 o'clock", () => {
    const rect = { left: 100, top: 100, width: 80, height: 80 };
    // Center is (140, 140)
    expect(angleFromPoint(140, 110, rect)).toBe(0);
    expect(angleFromPoint(170, 110, rect)).toBe(45);
    expect(angleFromPoint(170, 140, rect)).toBe(90);
    expect(angleFromPoint(170, 170, rect)).toBe(135);
    expect(angleFromPoint(140, 170, rect)).toBe(180);
    expect(angleFromPoint(110, 170, rect)).toBe(225);
    expect(angleFromPoint(110, 140, rect)).toBe(270);
    expect(angleFromPoint(110, 110, rect)).toBe(315);
    expect(angleFromPoint(140, 140, rect)).toBeNull();
    expect(angleFromPoint(168, 112, rect, 15)).toBe(45);
  });

  it("computes marker states and formats degrees with safe fallbacks", () => {
    expect(markerState(0, 90)).toBe("under-value");
    expect(markerState(90, 90)).toBe("at-value");
    expect(markerState(180, 90)).toBe("over-value");

    expect(formatAngle(45, null, "en-US")).toBe("45°");
    expect(
      formatAngle(
        45,
        JSON.stringify({ style: "unit", unit: "degree", unitDisplay: "long" }),
        "en-US",
      ),
    ).toBe("45 degrees");
    // Invalid Intl options fall back gracefully.
    expect(formatAngle(90, JSON.stringify({ style: "currency" }), "en-US")).toBe("90°");
  });
});

describe("AngleSlider on the server", () => {
  it("associates a centred readout with the slider when there is no input", async () => {
    const html = await renderToString(() => (
      <AngleSlider.Root aria-label="Rotation" defaultValue={135}>
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.Value />
        </AngleSlider.Control>
      </AngleSlider.Root>
    ));
    const root = attrs(html, "lu-angle-slider");
    expect(root.id).toBeTruthy();
    expect(attrs(html, "output").for).toBe(root.id);
    expect(html).toContain(">135°</output>");
    expect(html).not.toContain("<input");
  });

  it.each([
    [11, 359, 0, 352],
    [0.7, -0.2, 359.8, 359.8],
  ])(
    "uses the same grid for the input and thumb with step %s",
    async (step, initial, value, max) => {
      const html = await renderToString(() => (
        <AngleSlider.Root step={step} defaultValue={initial}>
          <AngleSlider.Control>
            <AngleSlider.Thumb />
          </AngleSlider.Control>
          <AngleSlider.Input />
        </AngleSlider.Root>
      ));
      expect(attrs(html, "input")).toMatchObject({
        value: String(value),
        step: String(step),
        max: String(max),
      });
      expect(attrs(html, "div", (a) => "data-thumb" in a)).toMatchObject({
        "aria-valuenow": String(value),
        "aria-valuemax": String(max),
      });
    },
  );

  it("renders the dial, ARIA slider thumb, markers, value output, and native numeric input", async () => {
    const html = await renderToString(() => (
      <AngleSlider.Root
        name="rotation"
        defaultValue={90}
        step={5}
        largeStep={30}
        locale="en-US"
        class="lu-angle-slider"
      >
        <AngleSlider.Label>Rotation</AngleSlider.Label>
        <AngleSlider.Value />
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.MarkerGroup>
            <AngleSlider.Marker value={0} />
            <AngleSlider.Marker value={90} />
            <AngleSlider.Marker value={180} />
          </AngleSlider.MarkerGroup>
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>
    ));

    const root = attrs(html, "lu-angle-slider");
    expect(root).toMatchObject({
      step: "5",
      "large-step": "30",
      locale: "en-US",
      "data-value": "90",
      style: "--lu-angle:90deg",
    });

    const label = attrs(html, "label");
    const input = attrs(html, "input");
    expect(input).toMatchObject({
      "data-input": "",
      type: "number",
      name: "rotation",
      min: "0",
      max: "355",
      step: "5",
      value: "90",
    });
    // Native input stays visible/accessible before upgrade (no aria-hidden or tabindex=-1 in SSR).
    expect(input).not.toHaveProperty("aria-hidden");
    expect(input).not.toHaveProperty("tabindex");
    expect(label).toMatchObject({ id: `${root.id}-label`, for: input.id });

    const thumbMatch = html.match(/<div\b[^>]*data-thumb[^>]*>/);
    expect(thumbMatch).toBeTruthy();
    const thumb = attrs(thumbMatch![0], "div");
    expect(thumb).toMatchObject({
      role: "slider",
      tabindex: "0",
      "aria-valuemin": "0",
      "aria-valuemax": "355",
      "aria-valuenow": "90",
      "aria-valuetext": "90°",
      "aria-labelledby": `${root.id}-label`,
    });

    const markerMatches = [...html.matchAll(/<div\b[^>]*data-marker=""[^>]*>/g)].map((m) =>
      attrs(m[0], "div"),
    );
    expect(markerMatches).toEqual([
      {
        "data-marker": "",
        "data-value": "0",
        "data-state": "under-value",
        style: "--lu-marker-value:0deg",
      },
      {
        "data-marker": "",
        "data-value": "90",
        "data-state": "at-value",
        style: "--lu-marker-value:90deg",
      },
      {
        "data-marker": "",
        "data-value": "180",
        "data-state": "over-value",
        style: "--lu-marker-value:180deg",
      },
    ]);

    const output = attrs(html, "output");
    expect(output).toMatchObject({ "aria-live": "off", "data-value": "", for: input.id });
    expect(html).toContain(">90°</output>");
  });

  it("supports custom Value render function without `for`, and disabled/readOnly states", async () => {
    const html = await renderToString(() => (
      <AngleSlider.Root defaultValue={-45} disabled readOnly required locale="en-US">
        <AngleSlider.Value>{(text, val) => `Angle ${text} (${val})`}</AngleSlider.Value>
        <AngleSlider.Control>
          <AngleSlider.Thumb aria-label="Heading" />
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>
    ));

    const root = attrs(html, "lu-angle-slider");
    expect(root).toMatchObject({
      "data-value": "315",
      "data-disabled": "",
      "data-readonly": "",
      style: "--lu-angle:315deg",
    });

    const thumb = attrs(html.match(/<div\b[^>]*data-thumb[^>]*>/)![0], "div");
    expect(thumb).toMatchObject({
      tabindex: "-1",
      "aria-valuenow": "315",
      "aria-disabled": "true",
      "aria-readonly": "true",
      "aria-label": "Heading",
    });

    const input = attrs(html, "input");
    expect(input).toMatchObject({
      value: "315",
      disabled: "",
      readonly: "",
      required: "",
    });

    const output = attrs(html, "output");
    expect(output).not.toHaveProperty("for");
    expect(html).toContain("Angle 315° (315)");
  });

  it("keeps its own native label alongside a Field label with a custom id", async () => {
    const html = await renderToString(() => (
      <Field.Root>
        <Field.Label>Heading</Field.Label>
        <AngleSlider.Root id="bearing">
          <AngleSlider.Label>Degrees</AngleSlider.Label>
          <AngleSlider.Input />
        </AngleSlider.Root>
      </Field.Root>
    ));
    expect(html.match(/for="bearing"/g)).toHaveLength(2);
    expect(attrs(html, "input")).not.toHaveProperty("aria-labelledby");
  });

  it("integrates with Field and refills from Form.values", async () => {
    const html = await renderToString(() => (
      <Form values={{ heading: "270" }} errors={{ heading: "Pick a smaller angle." }}>
        <Field.Root name="heading">
          <Field.Label>Heading</Field.Label>
          <Field.Description>Clockwise from north.</Field.Description>
          <AngleSlider.Root defaultValue={45} locale="en-US">
            <AngleSlider.Value />
            <AngleSlider.Control>
              <AngleSlider.Thumb />
            </AngleSlider.Control>
            <AngleSlider.Input />
          </AngleSlider.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));

    const field = attrs(html, "lu-field");
    const root = attrs(html, "lu-angle-slider");
    expect(root).toMatchObject({
      "data-value": "270",
      "data-invalid": "",
      style: "--lu-angle:270deg",
    });

    const thumb = attrs(html.match(/<div\b[^>]*data-thumb[^>]*>/)![0], "div");
    expect(thumb).toMatchObject({
      "aria-valuenow": "270",
      "aria-labelledby": `${field.id}-label`,
      "aria-describedby": `${field.id}-description ${field.id}-error`,
      "aria-invalid": "true",
    });

    const input = attrs(html, "input");
    expect(input).toMatchObject({
      id: `${field.id}-control`,
      name: "heading",
      value: "270",
      "aria-describedby": `${field.id}-description ${field.id}-error`,
      "aria-invalid": "true",
    });
  });

  it("throws when a part is rendered outside <AngleSlider.Root>", async () => {
    await expect(renderToString(() => <AngleSlider.Thumb />)).rejects.toThrow(
      "AngleSlider.Thumb must be inside <AngleSlider.Root>",
    );
  });
});
