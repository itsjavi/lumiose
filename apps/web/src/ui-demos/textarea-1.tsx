// Generated from packages/ui/docs/textarea.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field, Textarea } from "@lumiose/ui";
import { signal } from "lumiose";

export function AutoResizeNote() {
  const note = signal("Ship the release notes before Friday.");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="note" class="lu-field">
        <Field.Label>Release note</Field.Label>
        <Textarea
          autoResize
          placeholder="Write a short update…"
          bind:value={note}
          class="lu-textarea"
        />
        <Field.Description>{note().length} characters</Field.Description>
      </Field.Root>
    </div>
  );
}
