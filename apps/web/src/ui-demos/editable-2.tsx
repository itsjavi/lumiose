// Generated from packages/ui/docs/editable.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Editable } from "../../../../packages/ui/themed/editable.tsx";

export function MultilineNotesEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root
        defaultValue={"First line of notes\nSecond line of details"}
        placeholder="Add release notes"
        autoResize
      >
        <Editable.Label>Release notes</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Textarea />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>
    </div>
  );
}
