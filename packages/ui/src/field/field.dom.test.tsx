// @vitest-environment happy-dom
import { flush } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from "../radio-group/radio-group.tsx";
import { Field } from "./field.tsx";

let dispose: (() => void) | undefined;

beforeAll(async () => {
  await import("./field.script.ts");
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
