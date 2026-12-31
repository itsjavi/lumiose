// @vitest-environment happy-dom
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { DateField } from "../date-field/date-field.tsx";
import { NumberField } from "../number-field/number-field.tsx";
import { Radio, RadioGroup } from "../radio-group/radio-group.tsx";
import { Field } from "./field.tsx";

let dispose: (() => void) | undefined;

beforeAll(async () => {
  await import("./field.script.ts");
  await import("../number-field/number-field.script.ts");
});

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

it("passes the RadioGroup value to validate and clears earlier errors on previous radios", () => {
  const seen: (string | boolean)[] = [];
  const validate = vi.fn((value: string | boolean) => {
    seen.push(value);
    return value === "bad" ? "Pick another option" : null;
  });
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <form>
        <Field.Root name="choice" validationMode="onChange" validate={validate}>
          <Field.Label>Choice</Field.Label>
          <RadioGroup defaultValue="bad">
            <Radio.Root value="bad" />
            <Radio.Root value="good" />
          </RadioGroup>
          <Field.Error />
        </Field.Root>
      </form>
    ),
    container,
  );
  flush();
  const [bad, good] = container.querySelectorAll<HTMLInputElement>("input[type=radio]");
  expect(seen).toEqual(["bad"]);
  expect(container.querySelector("label")!.hasAttribute("for")).toBe(false);
  expect(bad!.validity.valid).toBe(false);
  expect(bad!.validationMessage).toBe("Pick another option");

  // Switching to "good" passes "good" (not boolean checked) and clears the error on "bad".
  bad!.checked = false;
  good!.checked = true;
  good!.dispatchEvent(new Event("change", { bubbles: true }));
  flush();
  expect(seen).toEqual(["bad", "good"]);
  expect(bad!.validity.valid).toBe(true);
  expect(good!.validity.valid).toBe(true);
});

it("marks the RadioGroup fieldset aria-invalid when a non-first radio fails validate", () => {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <form>
        <Field.Root
          name="tier"
          validationMode="onChange"
          validate={(value) => (value === "blocked" ? "Unavailable" : null)}
        >
          <Field.Label>Tier</Field.Label>
          <RadioGroup defaultValue="ok">
            <Radio.Root value="ok" />
            <Radio.Root value="blocked" />
          </RadioGroup>
          <Field.Error />
        </Field.Root>
      </form>
    ),
    container,
  );
  flush();
  const [ok, blocked] = container.querySelectorAll<HTMLInputElement>("input[type=radio]");
  const fieldset = container.querySelector<HTMLElement>("fieldset[role=radiogroup]")!;
  ok!.checked = false;
  blocked!.checked = true;
  blocked!.dispatchEvent(new Event("change", { bubbles: true }));
  flush();
  expect(ok!.validity.valid).toBe(true);
  expect(blocked!.validity.valid).toBe(false);
  expect(fieldset.getAttribute("aria-invalid")).toBe("true");
});

it("preserves a control's own aria-describedby and aria-invalid values in field.script.ts", () => {
  document.body.innerHTML = `<form><lu-field id="f1" validation-mode="onChange">
    <input id="f1-control" required aria-describedby="external-hint f1-description" aria-invalid="grammar" value="ok">
    <p id="f1-description">Field help</p>
    <output id="f1-error" for="f1-control" hidden></output>
  </lu-field></form>`;
  const input = document.getElementById("f1-control") as HTMLInputElement;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  expect(input.getAttribute("aria-describedby")).toBe("external-hint f1-description");
  expect(input.getAttribute("aria-invalid")).toBe("grammar");

  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  expect(input.getAttribute("aria-describedby")).toBe("external-hint f1-description f1-error");
  expect(input.getAttribute("aria-invalid")).toBe("true");

  input.value = "fixed";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  expect(input.getAttribute("aria-describedby")).toBe("external-hint f1-description");
  expect(input.getAttribute("aria-invalid")).toBe("grammar");
});

it("reports range errors from a formatted NumberField with allowOutOfRange on the visible input", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <form>
        <Field.Root name="budget" validationMode="onBlur">
          <Field.Label>Budget</Field.Label>
          <NumberField.Root
            defaultValue={10}
            min={0}
            max={20}
            format={{ style: "currency", currency: "USD" }}
            locale="en-US"
            allowOutOfRange
          >
            <NumberField.Input />
          </NumberField.Root>
          <Field.Error />
          <Field.Validity>
            {(state) => (
              <span data-testid="validity">
                {String(state.validity.rangeOverflow)}:{String(state.validity.valid)}
              </span>
            )}
          </Field.Validity>
        </Field.Root>
      </form>
    ),
    container,
  );
  flush();
  await new Promise((resolve) => setTimeout(resolve, 0));

  const visible = container.querySelector<HTMLInputElement>("input[role=spinbutton]")!;
  const proxy = container.querySelector<HTMLInputElement>("input[data-value-input]")!;
  const error = container.querySelector<HTMLElement>("output")!;
  const validity = () =>
    container.querySelector<HTMLElement>("[data-testid=validity]")!.textContent;

  visible.value = "50";
  visible.dispatchEvent(new Event("input", { bubbles: true }));
  visible.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  flush();

  expect(proxy.value).toBe("50");
  expect(proxy.validity.rangeOverflow).toBe(true);
  expect(error.hidden).toBe(false);
  expect(error.textContent).not.toBe("");
  expect(visible.getAttribute("aria-invalid")).toBe("true");
  expect(visible.getAttribute("aria-describedby")).toContain(error.id);
  expect(proxy.hasAttribute("aria-invalid")).toBe(false);
  expect(validity()).toBe("true:false");

  visible.value = "15";
  visible.dispatchEvent(new Event("input", { bubbles: true }));
  flush();

  expect(proxy.validity.valid).toBe(true);
  expect(error.hidden).toBe(true);
  expect(visible.hasAttribute("aria-invalid")).toBe(false);
  expect(validity()).toBe("false:true");
});

it("follows a live id and validates the control on mount", () => {
  const id = signal<string | undefined>("contact");
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Field.Root validate={() => "Check email"}>
        <Field.Label>Email</Field.Label>
        <Field.Control id={id()} />
        <Field.Error />
      </Field.Root>
    ),
    container,
  );
  flush();
  const field = container.querySelector("lu-field")!;
  const input = container.querySelector("input")!;
  expect(input.validationMessage).toBe("Check email");
  for (const value of ["contact", "work", undefined]) {
    id.set(value);
    flush();
    expect(input.id).toBe(value ?? `${field.id}-control`);
    expect(container.querySelector("label")!.htmlFor).toBe(input.id);
    expect(container.querySelector("output")!.getAttribute("for")).toBe(input.id);
  }
});

it("retargets a later label when the compound control is replaced", () => {
  const date = signal(true);
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Field.Root>
        <Field.Error />
        {date() ? (
          <DateField.Root id="start">
            <DateField.Input />
          </DateField.Root>
        ) : (
          <Field.Control />
        )}
        <Field.Label>Start</Field.Label>
      </Field.Root>
    ),
    container,
  );
  for (const value of [true, false, true]) {
    date.set(value);
    flush();
    const id = container.querySelector("input")!.id;
    expect(id).toBe(value ? "start" : `${container.querySelector("lu-field")!.id}-control`);
    expect(container.querySelector("label")!.htmlFor).toBe(id);
    expect(container.querySelector("output")!.getAttribute("for")).toBe(id);
  }
});

it("validates plain native radios on mount and reset without an adapter", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <form>
        <Field.Root validate={() => "Pick one"}>
          <input type="radio" name="size" value="s" />
          <input type="radio" name="size" value="m" />
        </Field.Root>
      </form>
    ),
    container,
  );
  flush();
  const first = container.querySelector("input")!;
  expect(first.validationMessage).toBe("Pick one");
  first.setCustomValidity("");
  container.querySelector("form")!.reset();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(first.validationMessage).toBe("Pick one");
});

it.each([false, true])("repairs async targets on upgrade (streamed: %s)", async (streamed) => {
  document.body.innerHTML = `<lu-field id="f" data-field-target="">
    <label id="f-label" for="f-control">Country</label>
    <div></div>
    <output id="f-error" for="f-control" hidden></output>
  </lu-field>`;
  const field = document.querySelector("lu-field")!;
  const insert = () => {
    field.querySelector("div")!.innerHTML =
      '<select id="country" aria-labelledby="f-label"></select>';
  };
  if (!streamed) insert();
  field.dispatchEvent(new CustomEvent("validitychange"));
  if (streamed) {
    insert();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  expect(field.querySelector("label")!.htmlFor).toBe("country");
  expect(field.querySelector("output")!.getAttribute("for")).toBe("country");
  expect(field.querySelector("select")!.hasAttribute("aria-labelledby")).toBe(false);
});

it("follows a replacement control and a later description after upgrade", async () => {
  document.body.innerHTML = `<lu-field id="f">
    <label id="f-label" for="old">Name</label>
    <!--?start name="lb0"--><input id="old"><!--?end-->
    <div><!--?start name="lb1"--><!--?end--></div>
    <output id="f-error" for="old" hidden></output>
  </lu-field>`;
  const field = document.querySelector("lu-field")!;
  field.dispatchEvent(new CustomEvent("validitychange"));
  const old = field.querySelector("input")!;
  old.previousSibling!.remove();
  old.nextSibling!.remove();
  old.outerHTML = '<input id="new" aria-describedby="own">';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(field.querySelector("label")!.htmlFor).toBe("new");
  expect(field.querySelector("output")!.getAttribute("for")).toBe("new");
  field.querySelector("div")!.innerHTML = '<p id="f-description">Hint</p>';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(field.querySelector("input")!.getAttribute("aria-describedby")).toBe("own f-description");
});
