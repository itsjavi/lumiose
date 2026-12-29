// Server HTML of Date Field (TASK-646): native temporal inputs (`date`, `datetime-local`, `time`,
// `month`, `week`), progressive picker trigger with localized labels, Field invalid/disabled
// propagation, Form `values` refill, readOnly trigger disabling, custom label/children overrides,
// and outside-Root errors.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { DateField } from "./date-field.tsx";

describe("DateField on the server", () => {
  it('renders a native <input type="date"> and an accessible picker trigger by default', async () => {
    const html = await renderToString(() => (
      <DateField.Root
        name="startDate"
        min="2026-01-01"
        max="2026-12-31"
        step={1}
        class="lu-date-field"
      >
        <DateField.Input defaultValue="2026-05-01" />
        <DateField.Trigger />
      </DateField.Root>
    ));
    const root = attrs(html, "lu-date-field");
    const input = attrs(html, "input");
    const button = attrs(html, "button");

    expect(root).toMatchObject({ class: "lu-date-field", "data-type": "date" });
    expect(root).not.toHaveProperty("data-disabled");
    expect(root).not.toHaveProperty("data-readonly");
    expect(root).not.toHaveProperty("data-invalid");
    expect(input).toMatchObject({
      type: "date",
      id: `${root.id}-input`,
      name: "startDate",
      min: "2026-01-01",
      max: "2026-12-31",
      step: "1",
      value: "2026-05-01",
    });
    expect(button).toMatchObject({
      type: "button",
      "data-action": "picker",
      "aria-controls": input.id,
      "aria-label": "Choose date",
    });
  });

  it("supports datetime-local, time, month, week, localized labels, and custom overrides", async () => {
    const datetime = await renderToString(() => (
      <DateField.Root type="datetime-local" lang="es">
        <DateField.Input aria-label="Cita" />
        <DateField.Trigger />
      </DateField.Root>
    ));
    expect(attrs(datetime, "lu-date-field")).toMatchObject({
      "data-type": "datetime-local",
      lang: "es",
    });
    expect(attrs(datetime, "input").type).toBe("datetime-local");
    expect(attrs(datetime, "button")["aria-label"]).toBe("Elegir fecha y hora");

    const time = await renderToString(() => (
      <DateField.Root type="time" lang="es">
        <DateField.Input aria-label="Hora" />
        <DateField.Trigger />
      </DateField.Root>
    ));
    expect(attrs(time, "lu-date-field")["data-type"]).toBe("time");
    expect(attrs(time, "input").type).toBe("time");
    expect(attrs(time, "button")["aria-label"]).toBe("Elegir hora");

    const month = await renderToString(() => (
      <DateField.Root type="month" lang="fr">
        <DateField.Input aria-label="Mois" />
        <DateField.Trigger />
      </DateField.Root>
    ));
    expect(attrs(month, "lu-date-field")["data-type"]).toBe("month");
    expect(attrs(month, "input").type).toBe("month");
    expect(attrs(month, "button")["aria-label"]).toBe("Choisir une date");

    const week = await renderToString(() => (
      <DateField.Root type="week">
        <DateField.Input aria-label="Week" />
        <DateField.Trigger aria-label="Pick sprint week">Calendar</DateField.Trigger>
      </DateField.Root>
    ));
    expect(attrs(week, "lu-date-field")["data-type"]).toBe("week");
    expect(attrs(week, "input").type).toBe("week");
    expect(attrs(week, "button")).toMatchObject({
      "aria-label": "Pick sprint week",
      "data-custom-label": "",
    });
    expect(week).toContain(">Calendar</button>");
  });

  it("integrates with Field and refills from Form values after a failed submission", async () => {
    const html = await renderToString(() => (
      <Form values={{ deadline: "2026-06-15" }} errors={{ deadline: "Must be in the future." }}>
        <Field.Root name="deadline" class="lu-field">
          <Field.Label>Deadline</Field.Label>
          <DateField.Root required class="lu-date-field">
            <DateField.Input defaultValue="2026-01-01" />
            <DateField.Trigger />
          </DateField.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));
    const field = attrs(html, "lu-field");
    expect(attrs(html, "lu-date-field")).toMatchObject({ "data-invalid": "" });
    expect(attrs(html, "input")).toMatchObject({
      id: `${field.id}-control`,
      name: "deadline",
      type: "date",
      required: "",
      value: "2026-06-15",
      "aria-invalid": "true",
      "aria-describedby": `${field.id}-error`,
    });
  });

  it("propagates disabled and readOnly states and disables the picker trigger", async () => {
    const disabledHtml = await renderToString(() => (
      <Form values={{ locked: "2026-09-01" }}>
        <Field.Root name="locked" disabled>
          <Field.Label>Locked</Field.Label>
          <DateField.Root>
            <DateField.Input defaultValue="2026-05-01" />
            <DateField.Trigger />
          </DateField.Root>
        </Field.Root>
      </Form>
    ));
    expect(attrs(disabledHtml, "lu-date-field")).toHaveProperty("data-disabled", "");
    expect(attrs(disabledHtml, "input")).toMatchObject({
      disabled: "",
      value: "2026-05-01",
    });
    expect(attrs(disabledHtml, "button")).toHaveProperty("disabled", "");

    const readOnlyHtml = await renderToString(() => (
      <DateField.Root readOnly>
        <DateField.Input aria-label="Created" defaultValue="2026-05-01" />
        <DateField.Trigger />
      </DateField.Root>
    ));
    expect(attrs(readOnlyHtml, "lu-date-field")).toHaveProperty("data-readonly", "");
    expect(attrs(readOnlyHtml, "input")).toHaveProperty("readonly", "");
    expect(attrs(readOnlyHtml, "button")).toHaveProperty("disabled", "");
  });

  it("throws a clear error when Input or Trigger is rendered outside DateField.Root", async () => {
    const inputErr = await renderToString(() => <DateField.Input />).catch(
      (caught: Error) => caught,
    );
    expect((inputErr as Error).message).toMatch(
      /^DateField\.Input must be inside <DateField\.Root>\./,
    );
    const triggerErr = await renderToString(() => <DateField.Trigger />).catch(
      (caught: Error) => caught,
    );
    expect((triggerErr as Error).message).toMatch(
      /^DateField\.Trigger must be inside <DateField\.Root>\./,
    );
  });
});
