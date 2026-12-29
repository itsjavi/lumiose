import { Button, DateField, Field, Form } from "@lumiose/ui";
import { signal } from "lumiose";

export function DateFieldDemo() {
  const date = signal("2026-05-01");
  const time = signal("09:30");
  return (
    <Form
      method="get"
      action="/date-field/island"
      style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}
      data-testid="island-form"
    >
      <Field.Root name="releaseDate" class="lu-field">
        <Field.Label>Release date</Field.Label>
        <DateField.Root class="lu-date-field">
          <DateField.Input defaultValue="2026-05-01" bind:value={date} />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="releaseTime" class="lu-field">
        <Field.Label>Release time</Field.Label>
        <DateField.Root type="time" class="lu-date-field">
          <DateField.Input defaultValue="09:30" bind:value={time} />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <Button type="button" class="lu-button" onClick={() => date.set("2026-10-20")}>
          Set date from outside
        </Button>
        <Button type="reset" class="lu-button">
          Reset
        </Button>
      </div>
      <p data-testid="date-state">
        date: {date()}, time: {time()}
      </p>
    </Form>
  );
}
