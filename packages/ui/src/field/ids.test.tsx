import { renderToStream, renderToString, Suspense } from "lumiose";
import { expect, it } from "vitest";
import { ColorField } from "../color-field/color-field.tsx";
import { Combobox } from "../combobox/combobox.tsx";
import { DateField } from "../date-field/date-field.tsx";
import { Input } from "../input/input.tsx";
import { NumberField } from "../number-field/number-field.tsx";
import { OTPField } from "../otp-field/otp-field.tsx";
import { PasswordField } from "../password-field/password-field.tsx";
import { Select } from "../select/select.tsx";
import { attrs } from "../test/html.ts";
import { Field } from "./field.tsx";

const controls = [
  ["Input", (id?: string) => <Input id={id} />],
  ["Select", (id?: string) => <Select.Root id={id} />],
  [
    "DateField",
    (id?: string) => (
      <DateField.Root id={id}>
        <DateField.Input />
      </DateField.Root>
    ),
  ],
  [
    "ColorField",
    (id?: string) => (
      <ColorField.Root id={id}>
        <ColorField.Trigger />
      </ColorField.Root>
    ),
  ],
  [
    "NumberField",
    (id?: string) => (
      <NumberField.Root id={id}>
        <NumberField.Input />
      </NumberField.Root>
    ),
  ],
  [
    "OTPField",
    (id?: string) => (
      <OTPField.Root id={id} length={4}>
        <OTPField.Input />
      </OTPField.Root>
    ),
  ],
  [
    "PasswordField",
    (id?: string) => (
      <PasswordField.Root id={id}>
        <PasswordField.Input />
      </PasswordField.Root>
    ),
  ],
  [
    "Combobox",
    (id?: string) => (
      // @ts-expect-error: an untyped caller cannot override the generated id
      <Combobox.Root id={id}>
        <Combobox.Input />
      </Combobox.Root>
    ),
  ],
] as const;

it.each(controls)("links both part orders to the %s input on the server", async (name, control) => {
  for (const id of [undefined, "invite"]) {
    const before = await renderToString(() => (
      <Field.Root>
        <Field.Label>Invite</Field.Label>
        <Field.Error />
        {control(id)}
      </Field.Root>
    ));
    const after = await renderToString(() => (
      <Field.Root>
        {control(id)}
        <Field.Label>Invite</Field.Label>
        <Field.Error />
      </Field.Root>
    ));
    for (const html of [before, after]) {
      const field = attrs(html, "lu-field");
      const input = attrs(html, name === "Select" ? "select" : "input", (a) => a.type !== "hidden");
      const label = attrs(html, "label");
      expect(input.id).toBe(id && name !== "Combobox" ? id : `${field.id}-control`);
      expect(label.for).toBe(input.id);
      expect(attrs(html, "output").for).toBe(input.id);
      expect(input["aria-label"]).toBeUndefined();
      if (input["aria-labelledby"]) expect(input["aria-labelledby"]).toBe(label.id);
      expect(field).not.toHaveProperty("data-field-target");
    }
  }
});

it("keeps a field synchronous and renders label children once", async () => {
  let calls = 0;
  function Text() {
    calls++;
    return <span>Invite</span>;
  }
  const { body: html, stream } = await renderToStream(() => (
    <Suspense fallback="Loading">
      <Field.Root>
        <Field.Label>
          <Text />
        </Field.Label>
        <Field.Control id={'a"&b'} />
      </Field.Root>
    </Suspense>
  ));
  expect(stream).toBeNull();
  expect(html).not.toContain("Loading");
  expect(html).toContain('for="a&quot;&amp;b"');
  expect(calls).toBe(1);
});

it("names an input through a wrapped earlier label without replacing an explicit name", async () => {
  for (const name of [undefined, "Work email"]) {
    const html = await renderToString(() => (
      <Field.Root>
        <div>
          <Field.Label>Email</Field.Label>
        </div>
        <Field.Control id="contact" aria-label={name} />
      </Field.Root>
    ));
    expect(attrs(html, "lu-field")["data-field-target"]).toBe("contact");
    expect(attrs(html, "input")["aria-labelledby"]).toBe(
      name ? undefined : attrs(html, "label").id,
    );
    expect(attrs(html, "input")["aria-label"]).toBe(name);
  }
});

async function Country() {
  await Promise.resolve();
  return <Select.Root id="country" />;
}

it("marks links for an async control, including a streamed Suspense panel", async () => {
  const html = await renderToString(() => (
    <Field.Root>
      <Field.Label>Country</Field.Label>
      <Country />
      <Field.Error />
    </Field.Root>
  ));
  expect(attrs(html, "lu-field")["data-field-target"]).toBe("");
  expect(attrs(html, "select")["aria-labelledby"]).toBe(attrs(html, "label").id);
  const { body, stream } = await renderToStream(() => (
    <Field.Root>
      <Field.Label>Country</Field.Label>
      <Suspense fallback="Loading">
        <Country />
      </Suspense>
      <Field.Error />
    </Field.Root>
  ));
  expect(attrs(body, "lu-field")["data-field-target"]).toBe("");
  expect(body).toContain("Loading");
  let chunks = "";
  for await (const chunk of stream!) chunks += chunk;
  expect(attrs(chunks, "select").id).toBe("country");
});
