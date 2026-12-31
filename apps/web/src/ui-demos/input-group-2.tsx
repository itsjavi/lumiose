// Generated from packages/ui/docs/input-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Textarea } from "../../../../packages/ui/themed/textarea.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { InputGroup } from "../../../../packages/ui/themed/input-group.tsx";
import { signal } from "lumiose";

const MAX = 280;

export function MessageComposer() {
  const message = signal("");
  const count = () => message().length;
  return (
    <div style={{ "inline-size": "20rem", "max-inline-size": "100%" }}>
      <InputGroup.Root>
        <Textarea
          name="message"
          rows={3}
          maxlength={MAX}
          placeholder="Write a note…"
          aria-label="Note"
          bind:value={message}
        />
        <InputGroup.Addon align="block-end" style={{ "justify-content": "space-between" }}>
          <span>
            {count()} / {MAX}
          </span>
          <Button type="button" variant="primary" onClick={() => message.set("")}>
            Clear
          </Button>
        </InputGroup.Addon>
      </InputGroup.Root>
    </div>
  );
}
