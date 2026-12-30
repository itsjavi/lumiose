// Generated from packages/ui/docs/editable.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Editable } from "@lumiose/ui";

export function InlineTitleEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root
        defaultValue="Q4 Launch Plan"
        placeholder="Untitled document"
        class="lu-editable"
      >
        <Editable.Label>Document title</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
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
