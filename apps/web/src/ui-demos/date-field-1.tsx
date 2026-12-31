// Generated from packages/ui/docs/date-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { DateField } from "../../../../packages/ui/themed/date-field.tsx";
import { Field } from "../../../../packages/ui/themed/field.tsx";

export function ScheduleDateFields() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="date">
        <Field.Label>Date</Field.Label>
        <DateField.Root type="date">
          <DateField.Input defaultValue="2026-05-01" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="startsAt">
        <Field.Label>Date and time</Field.Label>
        <DateField.Root type="datetime-local">
          <DateField.Input defaultValue="2026-05-01T09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="time">
        <Field.Label>Time</Field.Label>
        <DateField.Root type="time">
          <DateField.Input defaultValue="09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
    </div>
  );
}
