// Server HTML of Color Field (TASK-645): transparently overlaid native `<input type="color">`,
// default swatch when Trigger is empty, explicit Swatch + Value, presets `<datalist>`, WHATWG
// `alpha`/`colorspace` passthrough, Field label/invalid/disabled wiring, Form values refill,
// localized fallback `aria-label`, and outside-Root errors.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { ColorField } from "./color-field.tsx";

describe("ColorField on the server", () => {
  it('renders <lu-color-field> with --lu-color, native <input type="color">, and a default swatch', async () => {
    const html = await renderToString(() => (
      <ColorField.Root name="accent" defaultValue="#2563eb" class="lu-color-field">
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    const root = attrs(html, "lu-color-field");
    const trigger = attrs(html, "span", (a) => "data-trigger" in a);
    const input = attrs(html, "input");
    const swatch = attrs(html, "span", (a) => "data-swatch" in a);

    expect(root).toMatchObject({ class: "lu-color-field" });
    expect(root.style).toContain("--lu-color:#2563eb");
    expect(trigger).toHaveProperty("data-trigger", "");
    expect(input).toMatchObject({
      type: "color",
      id: `${root.id}-input`,
      name: "accent",
      value: "#2563eb",
      "aria-label": "Choose color",
      "data-default-label": "",
    });
    expect(swatch).toMatchObject({
      "aria-hidden": "true",
      "data-swatch": "",
    });
    // Never nest a `<button>` around `<input type="color">`.
    expect(html).not.toContain("<button");
  });

  it("defaults to #000000 and supports explicit Swatch, Value, and custom Value renderers", async () => {
    const html = await renderToString(() => (
      <ColorField.Root aria-label="Theme color">
        <ColorField.Trigger>
          <ColorField.Swatch />
          <ColorField.Value />
        </ColorField.Trigger>
      </ColorField.Root>
    ));
    const root = attrs(html, "lu-color-field");
    const input = attrs(html, "input");
    const output = attrs(html, "output");

    expect(root.style).toContain("--lu-color:#000000");
    expect(input).toMatchObject({ value: "#000000", "aria-label": "Theme color" });
    expect(input).not.toHaveProperty("data-default-label");
    expect(output).toMatchObject({
      "aria-live": "off",
      "data-value": "",
      for: input.id,
    });
    expect(html).toContain(">#000000</output>");

    const custom = await renderToString(() => (
      <ColorField.Root defaultValue="#f5a300" aria-label="Accent">
        <ColorField.Trigger>
          <ColorField.Swatch />
        </ColorField.Trigger>
        <ColorField.Value>{(c) => c.toUpperCase()}</ColorField.Value>
      </ColorField.Root>
    ));
    const customOutput = attrs(custom, "output");
    expect(customOutput).toMatchObject({ "aria-live": "off", "data-value": "" });
    expect(customOutput).not.toHaveProperty("for");
    expect(custom).toContain(">#F5A300</output>");
  });

  it("renders a <datalist> for presets and lets an explicit list prop win", async () => {
    const withPresets = await renderToString(() => (
      <ColorField.Root id="brand" presets={["#000000", "#2563eb", "#f5a300"]}>
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    expect(attrs(withPresets, "input")).toMatchObject({
      id: "brand",
      list: "brand-presets",
    });
    expect(attrs(withPresets, "datalist")).toMatchObject({ id: "brand-presets" });
    expect(withPresets).toContain('<option value="#000000">');
    expect(withPresets).toContain('<option value="#2563eb">');
    expect(withPresets).toContain('<option value="#f5a300">');

    const withExternalList = await renderToString(() => (
      <ColorField.Root id="brand" list="shared-palette" presets={["#000000"]}>
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    expect(attrs(withExternalList, "input")).toMatchObject({ list: "shared-palette" });
    expect(withExternalList).not.toContain("<datalist");
  });

  it("passes through forward-compatible WHATWG alpha and colorspace attributes", async () => {
    const html = await renderToString(() => (
      <ColorField.Root alpha colorspace="display-p3" aria-label="HDR color">
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    expect(attrs(html, "lu-color-field")).toHaveProperty("data-alpha", "");
    const input = attrs(html, "input");
    expect(input).toHaveProperty("alpha", "");
    expect(input).toMatchObject({ colorspace: "display-p3" });
  });

  it("uses localized fallback aria-label from lang only when no Field.Label, aria-label, or aria-labelledby exists", async () => {
    const localized = await renderToString(() => (
      <ColorField.Root lang="es">
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    expect(attrs(localized, "input")).toMatchObject({
      "aria-label": "Elegir color",
      "data-default-label": "",
    });

    const labelledBy = await renderToString(() => (
      <ColorField.Root lang="es" aria-labelledby="color-heading">
        <ColorField.Trigger />
      </ColorField.Root>
    ));
    const inputBy = attrs(labelledBy, "input");
    expect(inputBy).toMatchObject({ "aria-labelledby": "color-heading" });
    expect(inputBy).not.toHaveProperty("aria-label");
    expect(inputBy).not.toHaveProperty("data-default-label");
  });

  it("integrates with Field (label, invalid, disabled, description) and Form values refill", async () => {
    const html = await renderToString(() => (
      <Form values={{ accent: "#16a34a" }} errors={{ accent: "Pick a darker contrast color." }}>
        <Field.Root name="accent" class="lu-field">
          <Field.Label>Accent color</Field.Label>
          <Field.Description>Used for highlights.</Field.Description>
          <ColorField.Root defaultValue="#2563eb" required class="lu-color-field">
            <ColorField.Trigger>
              <ColorField.Swatch />
              <ColorField.Value />
            </ColorField.Trigger>
          </ColorField.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));
    const field = attrs(html, "lu-field");
    const root = attrs(html, "lu-color-field");
    const input = attrs(html, "input");
    const label = attrs(html, "label");

    expect(root).toHaveProperty("data-invalid", "");
    expect(root.style).toContain("--lu-color:#16a34a");
    expect(label).toMatchObject({ for: `${field.id}-control` });
    expect(input).toMatchObject({
      id: `${field.id}-control`,
      name: "accent",
      value: "#16a34a",
      required: "",
      "aria-invalid": "true",
      "aria-describedby": `${field.id}-description ${field.id}-error`,
    });
    // Field.Label names the control, so no fallback aria-label shadows it.
    expect(input).not.toHaveProperty("aria-label");
    expect(input).not.toHaveProperty("data-default-label");
    expect(html).toContain(">#16a34a</output>");

    const disabledHtml = await renderToString(() => (
      <Field.Root name="locked" disabled>
        <Field.Label>Locked color</Field.Label>
        <ColorField.Root defaultValue="#111111">
          <ColorField.Trigger />
        </ColorField.Root>
      </Field.Root>
    ));
    expect(attrs(disabledHtml, "lu-color-field")).toHaveProperty("data-disabled", "");
    expect(attrs(disabledHtml, "input")).toHaveProperty("disabled", "");
  });

  it("throws a clear error when Trigger, Swatch, or Value is rendered outside ColorField.Root", async () => {
    const triggerErr = await renderToString(() => <ColorField.Trigger />).catch(
      (caught: Error) => caught,
    );
    expect((triggerErr as Error).message).toMatch(
      /^ColorField\.Trigger must be inside <ColorField\.Root>\./,
    );
    const swatchErr = await renderToString(() => <ColorField.Swatch />).catch(
      (caught: Error) => caught,
    );
    expect((swatchErr as Error).message).toMatch(
      /^ColorField\.Swatch must be inside <ColorField\.Root>\./,
    );
    const valueErr = await renderToString(() => <ColorField.Value />).catch(
      (caught: Error) => caught,
    );
    expect((valueErr as Error).message).toMatch(
      /^ColorField\.Value must be inside <ColorField\.Root>\./,
    );
  });
});
