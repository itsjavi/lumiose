// Generated from packages/ui/docs/textarea.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Textarea } from "../../../../packages/ui/themed/textarea.tsx";
import { signal } from "lumiose";

export function AutoResizeNote() {
  const note = signal("Ship the release notes before Friday.");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="note">
        <Field.Label>Release note</Field.Label>
        <Textarea autoResize placeholder="Write a short update…" bind:value={note} />
        <Field.Description>{note().length} characters</Field.Description>
      </Field.Root>
    </div>
  );
}
