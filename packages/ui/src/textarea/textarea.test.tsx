// Server HTML of Textarea (TASK-629): native `<textarea>` with text content (never a `value`
// attribute), FieldContext wiring, Form values refill, disabled guards, leading-newline
// preservation, and `autoResize` attribute.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Fieldset } from "../fieldset/fieldset.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { Textarea } from "./textarea.tsx";

describe("Textarea on the server", () => {
  it("renders a native textarea with defaultValue as text content, not a value attribute", async () => {
    const html = await renderToString(() => (
      <Textarea
        name="bio"
        rows={4}
        placeholder="About you"
        defaultValue={"Line 1\nLine 2"}
        class="lu-textarea"
      />
    ));
    const el = attrs(html, "textarea");
    expect(el).toMatchObject({
      name: "bio",
      rows: "4",
      placeholder: "About you",
      class: "lu-textarea",
    });
    expect(el).not.toHaveProperty("value");
    expect(el).not.toHaveProperty("data-auto-resize");
    expect(html).toContain(">Line 1\nLine 2</textarea>");
  });

  it("escapes HTML special characters and preserves a leading newline", async () => {
    const html = await renderToString(() => (
      <Textarea name="code" defaultValue={"\n</textarea><script>alert(1)</script>"} />
    ));
    // HTML strips one leading newline after `<textarea>`, so SSR emits two.
    expect(html).toContain(">\n\n&lt;/textarea>&lt;script>alert(1)&lt;/script></textarea>");
  });

  it("wires id, name, disabled, aria-describedby and aria-invalid from Field.Root", async () => {
    const html = await renderToString(() => (
      <Form method="post" errors={{ note: "Too short." }}>
        <Field.Root name="note" class="lu-field">
          <Field.Label>Note</Field.Label>
          <Field.Description>Add context.</Field.Description>
          <Textarea required minlength={5} class="lu-textarea" />
          <Field.Error />
        </Field.Root>
      </Form>
    ));
    const root = attrs(html, "lu-field");
    const area = attrs(html, "textarea");
    expect(attrs(html, "label")).toMatchObject({ for: area.id });
    expect(area).toMatchObject({
      id: `${root.id}-control`,
      name: "note",
      required: "",
      minlength: "5",
      "aria-invalid": "true",
      "aria-describedby": `${root.id}-description ${root.id}-error`,
    });
  });

  it("lets own id, name, and aria-invalid win while merging aria-describedby", async () => {
    const html = await renderToString(() => (
      <Field.Root name="field-name" invalid>
        <Textarea id="custom-id" name="own-name" aria-invalid="false" aria-describedby="hint" />
      </Field.Root>
    ));
    const root = attrs(html, "lu-field");
    expect(attrs(html, "textarea")).toMatchObject({
      id: "custom-id",
      name: "own-name",
      "aria-invalid": "false",
      "aria-describedby": `hint ${root.id}-error`,
    });
  });

  it("refills from Form values after a failed action, unless disabled or controlled", async () => {
    const values = new FormData();
    values.set("bio", "Submitted draft");
    values.set("locked", "Should not refill");
    values.set("grouped", "Also not refilled");
    values.set("controlled", "Ignored when controlled");

    const html = await renderToString(() => (
      <Form method="post" values={values}>
        <Field.Root name="bio">
          <Textarea defaultValue="Initial" />
        </Field.Root>
        <Field.Root name="locked" disabled>
          <Textarea defaultValue="Default locked" />
        </Field.Root>
        <Fieldset.Root disabled>
          <Textarea name="grouped" defaultValue="Default grouped" />
        </Fieldset.Root>
        <Textarea name="controlled" value="Controlled value" />
      </Form>
    ));
    const contents = [...html.matchAll(/<textarea\b[^>]*>([\s\S]*?)<\/textarea>/g)].map(
      (match) => match[1],
    );
    expect(contents).toEqual([
      "Submitted draft",
      "Default locked",
      "Default grouped",
      "Controlled value",
    ]);
  });

  it("emits data-auto-resize only when autoResize is true", async () => {
    const plain = await renderToString(() => <Textarea name="a" />);
    const growing = await renderToString(() => <Textarea name="b" autoResize />);
    expect(attrs(plain, "textarea")).not.toHaveProperty("data-auto-resize");
    expect(attrs(growing, "textarea")).toHaveProperty("data-auto-resize", "");
  });
});
