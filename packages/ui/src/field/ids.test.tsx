import { ErrorBoundary, renderToStream, renderToString, Suspense } from "lumiose";
import { renderShell } from "lumiose/internal/server/render.ts";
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

it("links a wrapped earlier label to a later control's own id, without a marker", async () => {
  for (const name of [undefined, "Work email"]) {
    const html = await renderToString(() => (
      <Field.Root>
        <div>
          <Field.Label>Email</Field.Label>
        </div>
        <Field.Control id="contact" aria-label={name} />
      </Field.Root>
    ));
    expect(attrs(html, "label").for).toBe("contact");
    expect(attrs(html, "lu-field")).not.toHaveProperty("data-field-target");
    // The label's for names the control: no aria-labelledby fallback.
    expect(attrs(html, "input")).not.toHaveProperty("aria-labelledby");
    expect(attrs(html, "input")["aria-label"]).toBe(name);
  }
});

it("lists every Description in the control's aria-describedby, in any order and wrapper", async () => {
  const html = await renderToString(() => (
    <Field.Root>
      <Field.Description>First.</Field.Description>
      <Field.Label>Email</Field.Label>
      <Field.Control id="contact" aria-describedby="own" />
      <div>
        <Field.Description>Second.</Field.Description>
      </div>
      <Field.Description>Third.</Field.Description>
    </Field.Root>
  ));
  const field = attrs(html, "lu-field");
  const ids = [...html.matchAll(/<p id="([^"]+)"/g)].map((match) => match[1]);
  expect(ids).toEqual([
    `${field.id}-description`,
    `${field.id}-description-2`,
    `${field.id}-description-3`,
  ]);
  expect(attrs(html, "input")["aria-describedby"]).toBe(["own", ...ids].join(" "));
});

async function Country() {
  await Promise.resolve();
  return <Select.Root id="country" />;
}

it("links an async control on the server, and marks one in a streamed Suspense panel", async () => {
  const html = await renderToString(() => (
    <Field.Root>
      <Field.Label>Country</Field.Label>
      <Country />
      <Field.Error />
    </Field.Root>
  ));
  // The shell waits for the async control: its links are read after it.
  expect(attrs(html, "lu-field")).not.toHaveProperty("data-field-target");
  expect(attrs(html, "label").for).toBe("country");
  expect(attrs(html, "output").for).toBe("country");
  expect(attrs(html, "select")).not.toHaveProperty("aria-labelledby");
  const { body, stream } = await renderToStream(() => (
    <Field.Root>
      <Field.Label>Country</Field.Label>
      <Suspense fallback="Loading">
        <Country />
      </Suspense>
      <Field.Error />
    </Field.Root>
  ));
  // The shell is sent before the control renders: the script fixes the label's for, and the
  // control is named by the label meanwhile.
  const field = attrs(body, "lu-field");
  expect(field["data-field-target"]).toBe("");
  expect(attrs(body, "label").for).toBe(`${field.id}-control`);
  expect(body).toContain("Loading");
  let chunks = "";
  for await (const chunk of stream!) chunks += chunk;
  expect(attrs(chunks, "select")).toMatchObject({
    id: "country",
    "aria-labelledby": attrs(body, "label").id,
  });
});

function Broken(): never {
  throw new Error("discard");
}

async function Rejected() {
  await Promise.resolve();
  return <Broken />;
}

it.each([Broken, Rejected])(
  "ignores discarded controls and descriptions when %s fails",
  async (Fail) => {
    const html = await renderToString(() => (
      <Field.Root>
        <Field.Label>Email</Field.Label>
        <Field.Control id="kept" />
        <ErrorBoundary fallback={<Field.Description>Fallback</Field.Description>}>
          <div>
            <Field.Description>Discarded</Field.Description>
            <Field.Control id="gone" />
            <Fail />
          </div>
        </ErrorBoundary>
        <Field.Description>After</Field.Description>
        <Field.Error />
      </Field.Root>
    ));
    expect(html).not.toContain("Discarded");
    expect(html).not.toContain("gone");
    expect(attrs(html, "label").for).toBe("kept");
    expect(attrs(html, "output").for).toBe("kept");
    const ids = [...html.matchAll(/<p id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(attrs(html, "input")["aria-describedby"]?.split(" ").toSorted()).toEqual(ids.toSorted());
  },
);

it("uses the fallback's registrations until a streamed boundary replaces it", async () => {
  const { body, stream } = await renderToStream(() => (
    <Field.Root>
      <Field.Label>Country</Field.Label>
      <Suspense fallback={<Field.Control id="temporary" />}>
        <Field.Description>Hint</Field.Description>
        <Country />
      </Suspense>
    </Field.Root>
  ));
  expect(attrs(body, "label").for).toBe("temporary");
  expect(attrs(body, "input")).not.toHaveProperty("aria-describedby");
  let chunk = "";
  for await (const part of stream!) chunk += part;
  expect(attrs(chunk, "select")["aria-describedby"]).toBe(attrs(chunk, "p").id);
});

function Preview({ children }: { children?: JSX.Element }) {
  return <div data-preview={JSON.stringify(children)}>{children}</div>;
}

it("refuses to serialize a compiled Field as preview data before its attributes settle", async () => {
  await expect(
    renderToString(() => (
      <Preview>
        <Field.Root>
          <Field.Control />
          <Field.Description>Hint</Field.Description>
        </Field.Root>
      </Preview>
    )),
  ).rejects.toThrow("pending deferred attributes");
});

async function LateHint() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  return <Field.Description>Delivered</Field.Description>;
}

it("links separately suspended parts when the response switches to one document", async () => {
  let streaming = true;
  const shell = await renderShell(
    () => {
      const field = (
        <Field.Root>
          <Field.Label>Country</Field.Label>
          <Suspense fallback={<Field.Control id="temporary" />}>
            <Country />
          </Suspense>
          <Suspense fallback={<Field.Description>Discarded</Field.Description>}>
            <LateHint />
          </Suspense>
        </Field.Root>
      );
      streaming = false;
      return field;
    },
    { streaming: () => streaming },
  );
  expect(shell.stream).toBeNull();
  expect(shell.html).not.toContain("Discarded");
  expect(attrs(shell.html, "label").for).toBe("country");
  expect(attrs(shell.html, "select")["aria-describedby"]).toBe(attrs(shell.html, "p").id);
});

it("links the surviving message when an earlier message was discarded", async () => {
  const html = await renderToString(() => (
    <Field.Root invalid>
      <Field.Control />
      <ErrorBoundary fallback={<Field.Error />}>
        <Field.Error />
        <Broken />
      </ErrorBoundary>
    </Field.Root>
  ));
  expect(attrs(html, "input")["aria-describedby"]).toBe(attrs(html, "output").id);
});
