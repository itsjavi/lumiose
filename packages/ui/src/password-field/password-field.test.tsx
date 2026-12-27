// Server HTML of Password Field (TASK-633): plain masked password input by default, ARIA wiring
// on the toggle button, Field invalid/disabled propagation, Form never-refill rule, localized
// Show/Hide defaults, custom label/children overrides, and the outside-Root error.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { PasswordField } from "./password-field.tsx";

describe("PasswordField on the server", () => {
  it('renders a masked <input type="password"> and an accessible toggle button', async () => {
    const html = await renderToString(() => (
      <PasswordField.Root name="password" class="lu-password-field">
        <PasswordField.Input autocomplete="current-password" />
        <PasswordField.Toggle />
      </PasswordField.Root>
    ));
    const root = attrs(html, "lu-password-field");
    const input = attrs(html, "input");
    const button = attrs(html, "button");

    expect(root).toMatchObject({ class: "lu-password-field" });
    expect(root).not.toHaveProperty("data-visible");
    expect(input).toMatchObject({
      type: "password",
      id: `${root.id}-input`,
      name: "password",
      autocomplete: "current-password",
      spellcheck: "false",
      autocapitalize: "none",
    });
    expect(button).toMatchObject({
      type: "button",
      "data-action": "toggle",
      "aria-pressed": "false",
      "aria-controls": input.id,
      "aria-label": "Show password",
    });
  });

  it("supports defaultVisible, localized lang labels, and custom showLabel/hideLabel", async () => {
    const localized = await renderToString(() => (
      <PasswordField.Root defaultVisible lang="es">
        <PasswordField.Input aria-label="Contraseña" />
        <PasswordField.Toggle />
      </PasswordField.Root>
    ));
    expect(attrs(localized, "lu-password-field")).toHaveProperty("data-visible", "");
    expect(attrs(localized, "input").type).toBe("text");
    expect(attrs(localized, "button")).toMatchObject({
      "aria-pressed": "true",
      "aria-label": "Ocultar contraseña",
    });

    const custom = await renderToString(() => (
      <PasswordField.Root>
        <PasswordField.Input aria-label="API secret" />
        <PasswordField.Toggle showLabel="Reveal secret" hideLabel="Mask secret">
          Show
        </PasswordField.Toggle>
      </PasswordField.Root>
    ));
    expect(attrs(custom, "button")).toMatchObject({
      "aria-label": "Reveal secret",
      "data-show-label": "Reveal secret",
      "data-hide-label": "Mask secret",
    });
    expect(custom).toContain(">Show</button>");
  });

  it("integrates with Field and honors Form's never-refill rule for passwords", async () => {
    const html = await renderToString(() => (
      <Form values={{ password: "leaked-secret" }} errors={{ password: "Too short." }}>
        <Field.Root name="password" class="lu-field">
          <Field.Label>Password</Field.Label>
          <PasswordField.Root required class="lu-password-field">
            <PasswordField.Input />
            <PasswordField.Toggle />
          </PasswordField.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));
    const field = attrs(html, "lu-field");
    expect(attrs(html, "lu-password-field")).toMatchObject({ "data-invalid": "" });
    const input = attrs(html, "input");
    expect(input).toMatchObject({
      id: `${field.id}-control`,
      name: "password",
      type: "password",
      required: "",
      "aria-invalid": "true",
      "aria-describedby": `${field.id}-error`,
    });
    // Form values must NEVER refill password inputs.
    expect(input).not.toHaveProperty("value");
    expect(html).not.toContain("leaked-secret");
  });

  it("propagates Field disabled state to root, input, and toggle button", async () => {
    const html = await renderToString(() => (
      <Field.Root name="secret" disabled>
        <Field.Label>Secret</Field.Label>
        <PasswordField.Root>
          <PasswordField.Input />
          <PasswordField.Toggle />
        </PasswordField.Root>
      </Field.Root>
    ));
    expect(attrs(html, "lu-password-field")).toHaveProperty("data-disabled", "");
    expect(attrs(html, "input")).toHaveProperty("disabled", "");
    expect(attrs(html, "button")).toHaveProperty("disabled", "");
  });

  it("throws a clear error when Input or Toggle is rendered outside PasswordField.Root", async () => {
    const inputErr = await renderToString(() => <PasswordField.Input />).catch(
      (caught: Error) => caught,
    );
    expect((inputErr as Error).message).toMatch(
      /^PasswordField\.Input must be inside <PasswordField\.Root>\./,
    );
    const toggleErr = await renderToString(() => <PasswordField.Toggle />).catch(
      (caught: Error) => caught,
    );
    expect((toggleErr as Error).message).toMatch(
      /^PasswordField\.Toggle must be inside <PasswordField\.Root>\./,
    );
  });
});
