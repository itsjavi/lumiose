// Generated from packages/ui/docs/date-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { DateField, Field } from "@lumiose/ui";
import { signal } from "lumiose";

export function BoundDateField() {
  const deadline = signal("2026-06-15");
  return (
    <div
      style={{
        display: "grid",
        gap: "0.5rem",
        "inline-size": "18rem",
        "max-inline-size": "100%",
      }}
    >
      <Field.Root name="deadline" class="lu-field">
        <Field.Label>Release date</Field.Label>
        <DateField.Root min="2026-01-01" max="2026-12-31" class="lu-date-field">
          <DateField.Input bind:value={deadline} />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>Selected: {deadline() || "None"}</p>
    </div>
  );
}
