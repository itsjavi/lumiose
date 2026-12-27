// Server HTML of Input Group (TASK-630): `<lu-input-group>` with `data-align` addons,
// Field invalid/disabled propagation, native Input / textarea / Button composition, and the
// outside-Root error.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button.tsx";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { Input } from "../input/input.tsx";
import { attrs } from "../test/html.ts";
import { InputGroup } from "./input-group.tsx";

describe("InputGroup on the server", () => {
  it("renders <lu-input-group> with inline-start default and explicit align values", async () => {
    const html = await renderToString(() => (
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon>https://</InputGroup.Addon>
        <Input name="site" placeholder="example.com" aria-label="Website" />
        <InputGroup.Addon align="inline-end">.dev</InputGroup.Addon>
      </InputGroup.Root>
    ));
    const root = attrs(html, "lu-input-group");
    expect(root).toEqual({ class: "lu-input-group" });
    expect(root).not.toHaveProperty("role");
    const addons = [...html.matchAll(/<div\b([^>]*)>/g)].map((m) => attrs(`<div${m[1]}>`, "div"));
    expect(addons).toEqual([{ "data-align": "inline-start" }, { "data-align": "inline-end" }]);
    expect(attrs(html, "input")).toMatchObject({
      name: "site",
      placeholder: "example.com",
      "aria-label": "Website",
    });
  });

  it("supports block-start and block-end addons around a textarea with inline buttons", async () => {
    const html = await renderToString(() => (
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon align="block-start">note.md</InputGroup.Addon>
        <textarea name="body" aria-label="Note" />
        <InputGroup.Addon align="block-end">
          <Button type="submit">Send</Button>
        </InputGroup.Addon>
      </InputGroup.Root>
    ));
    const addons = [...html.matchAll(/<div\b([^>]*)>/g)].map((m) => attrs(`<div${m[1]}>`, "div"));
    expect(addons).toEqual([{ "data-align": "block-start" }, { "data-align": "block-end" }]);
    expect(attrs(html, "textarea")).toMatchObject({ name: "body", "aria-label": "Note" });
    expect(attrs(html, "button")).toMatchObject({ type: "submit" });
  });

  it("propagates Field invalid and disabled states to Root and the inner Input", async () => {
    const invalidHtml = await renderToString(() => (
      <Form errors={{ handle: "Already taken." }}>
        <Field.Root name="handle" class="lu-field">
          <Field.Label>Handle</Field.Label>
          <InputGroup.Root class="lu-input-group">
            <InputGroup.Addon>@</InputGroup.Addon>
            <Input />
          </InputGroup.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));
    const field = attrs(invalidHtml, "lu-field");
    expect(attrs(invalidHtml, "lu-input-group")).toMatchObject({
      class: "lu-input-group",
      "data-invalid": "",
    });
    expect(attrs(invalidHtml, "input")).toMatchObject({
      id: `${field.id}-control`,
      name: "handle",
      "aria-invalid": "true",
      "aria-describedby": `${field.id}-error`,
    });

    const disabledHtml = await renderToString(() => (
      <Field.Root name="token" disabled class="lu-field">
        <Field.Label>Token</Field.Label>
        <InputGroup.Root class="lu-input-group">
          <Input defaultValue="sk_test_123" />
          <InputGroup.Addon align="inline-end">
            <Button>Copy</Button>
          </InputGroup.Addon>
        </InputGroup.Root>
      </Field.Root>
    ));
    expect(attrs(disabledHtml, "lu-input-group")).toMatchObject({ "data-disabled": "" });
    expect(attrs(disabledHtml, "input")).toMatchObject({ disabled: "" });
    expect(attrs(disabledHtml, "button")).not.toHaveProperty("disabled");
  });

  it("throws a clear error when InputGroup.Addon is rendered outside InputGroup.Root", async () => {
    const error = await renderToString(() => <InputGroup.Addon>$</InputGroup.Addon>).catch(
      (caught: Error) => caught,
    );
    expect((error as Error).message).toMatch(
      /^InputGroup\.Addon must be inside <InputGroup\.Root>\./,
    );
  });
});
