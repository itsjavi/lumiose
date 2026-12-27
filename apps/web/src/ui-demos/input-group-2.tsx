// Generated from packages/ui/docs/input-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button, InputGroup } from "@lumiose/ui";
import { signal } from "lumiose";

const MAX = 280;

export function MessageComposer() {
  const message = signal("");
  const count = () => message().length;
  return (
    <div style={{ "inline-size": "20rem", "max-inline-size": "100%" }}>
      <InputGroup.Root class="lu-input-group">
        <textarea
          name="message"
          rows={3}
          maxlength={MAX}
          placeholder="Write a note…"
          aria-label="Note"
          value={message()}
          on:input={(event: Event) =>
            message.set((event.currentTarget as HTMLTextAreaElement).value)
          }
        />
        <InputGroup.Addon align="block-end" style={{ "justify-content": "space-between" }}>
          <span>
            {count()} / {MAX}
          </span>
          <Button type="button" class="lu-button" data-variant="primary">
            Send
          </Button>
        </InputGroup.Addon>
      </InputGroup.Root>
    </div>
  );
}
