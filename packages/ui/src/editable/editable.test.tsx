// Server HTML of Editable (TASK-648): single-line Input & multiline Textarea rendering, Preview
// placeholder state, localized default button aria-labels, Field/Form wiring (controlId,
// aria-describedby, aria-invalid, Form values refill), defaultEditing, activation/submit/select
// attributes, and outside-Root errors.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { Editable } from "./editable.tsx";

describe("Editable on the server", () => {
  it("renders a wired label, a preview whose semantics the script sets, native input, and localized icon triggers", async () => {
    const html = await renderToString(() => (
      <Editable.Root
        defaultValue="Project roadmap"
        placeholder="Untitled"
        name="title"
        maxLength={80}
        class="lu-editable"
      >
        <Editable.Label>Document title</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>
    ));

    const root = attrs(html, "lu-editable");
    const label = attrs(html, "label");
    const preview = attrs(html, "span", (a) => "data-preview" in a);
    const input = attrs(html, "input");
    const editBtn = attrs(html, "button", (a) => a["data-action"] === "edit");
    const submitBtn = attrs(html, "button", (a) => a["data-action"] === "submit");
    const cancelBtn = attrs(html, "button", (a) => a["data-action"] === "cancel");

    expect(root).toMatchObject({
      class: "lu-editable",
      placeholder: "Untitled",
    });
    expect(root).not.toHaveProperty("data-editing");
    expect(root).not.toHaveProperty("data-empty");
    expect(label).toMatchObject({
      for: `${root.id}-input`,
      "data-label": "",
    });
    // Hidden without JavaScript; the client script decides its tab stop and role (TASK-660).
    expect(preview).toMatchObject({ "data-preview": "", id: `${root.id}-preview` });
    expect(preview).not.toHaveProperty("tabindex");
    expect(preview).not.toHaveProperty("role");
    expect(preview).not.toHaveProperty("data-placeholder");
    expect(attrs(html, "span", (a) => "data-hint" in a)).toMatchObject({
      hidden: "",
      id: `${root.id}-hint`,
    });
    expect(html).toMatch(/data-hint="" id="[^"]+">Edit<\/span>/);
    expect(html).toContain(">Project roadmap</span>");
    expect(input).toMatchObject({
      type: "text",
      id: `${root.id}-input`,
      name: "title",
      value: "Project roadmap",
      placeholder: "Untitled",
      maxlength: "80",
      "data-input": "",
    });
    expect(editBtn).toMatchObject({ type: "button", id: `${root.id}-edit`, "aria-label": "Edit" });
    expect(submitBtn).toMatchObject({ type: "button", "aria-label": "Save" });
    expect(cancelBtn).toMatchObject({ type: "button", "aria-label": "Cancel" });
  });

  it("renders placeholder with data-placeholder when empty and supports Editable.Textarea + autoResize", async () => {
    const html = await renderToString(() => (
      <Editable.Root
        defaultValue=""
        placeholder="Add notes"
        autoResize
        defaultEditing
        activationMode="dblclick"
        submitMode="enter"
        selectOnFocus={false}
        lang="es"
      >
        <Editable.Area>
          <Editable.Preview />
          <Editable.Textarea />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>
    ));

    const root = attrs(html, "lu-editable");
    const preview = attrs(html, "span", (a) => "data-preview" in a);
    const textarea = attrs(html, "textarea");

    expect(root).toMatchObject({
      editing: "",
      "data-editing": "",
      "data-empty": "",
      "activation-mode": "dblclick",
      "submit-mode": "enter",
      "select-on-focus": "false",
      "auto-resize": "",
      lang: "es",
    });
    expect(preview).toMatchObject({ "data-placeholder": "" });
    expect(preview).not.toHaveProperty("data-placeholder-shown");
    expect(html).toContain(">Add notes</span>");
    expect(html).toMatch(/data-hint="" id="[^"]+">Editar<\/span>/);
    expect(textarea).toMatchObject({
      "data-input": "",
      "data-auto-resize": "",
      placeholder: "Add notes",
    });
    expect(attrs(html, "button", (a) => a["data-action"] === "edit")["aria-label"]).toBe("Editar");
    expect(attrs(html, "button", (a) => a["data-action"] === "submit")["aria-label"]).toBe(
      "Guardar",
    );
    expect(attrs(html, "button", (a) => a["data-action"] === "cancel")["aria-label"]).toBe(
      "Cancelar",
    );
  });

  it("preserves a leading newline in Editable.Textarea SSR output", async () => {
    const html = await renderToString(() => (
      <Editable.Root defaultValue={"\nsecond line"}>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Textarea />
        </Editable.Area>
      </Editable.Root>
    ));
    expect(html).toMatch(/<textarea[^>]*>\n\nsecond line<\/textarea>/);
  });

  it("wires Field.Root (controlId, aria-describedby, aria-invalid, disabled) and Form values refill", async () => {
    const html = await renderToString(() => (
      <Form values={{ heading: "Refilled heading" }} errors={{ heading: "Too short" }}>
        <Field.Root name="heading">
          <Field.Label>Heading</Field.Label>
          <Field.Description>Shown at the top.</Field.Description>
          <Editable.Root defaultValue="Original" required>
            <Editable.Area>
              <Editable.Preview />
              <Editable.Input />
            </Editable.Area>
          </Editable.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));

    const field = attrs(html, "lu-field");
    const root = attrs(html, "lu-editable");
    const input = attrs(html, "input");

    expect(root).toMatchObject({ "data-invalid": "" });
    expect(input).toMatchObject({
      id: `${field.id}-control`,
      name: "heading",
      required: "",
      value: "Refilled heading",
      "aria-invalid": "true",
      "aria-describedby": `${field.id}-description ${field.id}-error`,
    });
    expect(html).toContain(">Refilled heading</span>");
  });

  it("renders no preview tabindex and disables triggers when disabled, readOnly, or activationMode='none'", async () => {
    const disabledHtml = await renderToString(() => (
      <Editable.Root defaultValue="Locked" disabled>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
        </Editable.Control>
      </Editable.Root>
    ));
    expect(attrs(disabledHtml, "lu-editable")).toMatchObject({ "data-disabled": "" });
    expect(attrs(disabledHtml, "span", (a) => "data-preview" in a)).not.toHaveProperty("tabindex");
    expect(attrs(disabledHtml, "input")).toMatchObject({ disabled: "" });
    expect(attrs(disabledHtml, "button")).toMatchObject({ disabled: "" });

    const readOnlyHtml = await renderToString(() => (
      <Editable.Root defaultValue="Fixed" readOnly>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
        </Editable.Control>
      </Editable.Root>
    ));
    expect(attrs(readOnlyHtml, "lu-editable")).toMatchObject({ "data-readonly": "" });
    expect(attrs(readOnlyHtml, "span", (a) => "data-preview" in a)).not.toHaveProperty("tabindex");
    expect(attrs(readOnlyHtml, "input")).toMatchObject({ readonly: "" });
    expect(attrs(readOnlyHtml, "button")).toMatchObject({ disabled: "" });

    const noneHtml = await renderToString(() => (
      <Editable.Root defaultValue="Button only" activationMode="none">
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger>Rename</Editable.EditTrigger>
        </Editable.Control>
      </Editable.Root>
    ));
    expect(attrs(noneHtml, "span", (a) => "data-preview" in a)).not.toHaveProperty("tabindex");
    // Text children keep their visible accessible name (WCAG 2.5.3 Label in Name).
    expect(attrs(noneHtml, "button")).not.toHaveProperty("aria-label");
  });

  it("throws clear errors when parts are rendered outside Editable.Root", async () => {
    const parts: [string, () => JSX.Element][] = [
      ["Label", () => <Editable.Label>Title</Editable.Label>],
      ["Area", () => <Editable.Area />],
      ["Preview", () => <Editable.Preview />],
      ["Input", () => <Editable.Input />],
      ["Textarea", () => <Editable.Textarea />],
      ["Control", () => <Editable.Control />],
      ["EditTrigger", () => <Editable.EditTrigger />],
      ["SubmitTrigger", () => <Editable.SubmitTrigger />],
      ["CancelTrigger", () => <Editable.CancelTrigger />],
    ];
    for (const [name, render] of parts) {
      const error = await renderToString(render).catch((caught: Error) => caught);
      expect((error as Error).message).toMatch(
        new RegExp(`^Editable\\.${name} must be inside <Editable\\.Root>\\.`),
      );
    }
  });
});
