// Generated from packages/ui/docs/date-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { DateField, Field } from "@lumiose/ui";

export function ScheduleDateFields() {
  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        "inline-size": "18rem",
        "max-inline-size": "100%",
      }}
    >
      <Field.Root name="date" class="lu-field">
        <Field.Label>Date</Field.Label>
        <DateField.Root type="date" class="lu-date-field">
          <DateField.Input defaultValue="2026-05-01" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="startsAt" class="lu-field">
        <Field.Label>Date and time</Field.Label>
        <DateField.Root type="datetime-local" class="lu-date-field">
          <DateField.Input defaultValue="2026-05-01T09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="time" class="lu-field">
        <Field.Label>Time</Field.Label>
        <DateField.Root type="time" class="lu-date-field">
          <DateField.Input defaultValue="09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
    </div>
  );
}
