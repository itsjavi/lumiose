import { Button, Input, InputGroup } from "@lumiose/ui";
import { signal } from "lumiose";

export function InputGroupDemo() {
  const query = signal("");
  const note = signal("");
  const actions = signal(0);
  return (
    <div
      style={{
        display: "grid",
        "grid-template-columns": "minmax(0, 1fr)",
        gap: "1rem",
        "max-inline-size": "24rem",
      }}
    >
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon align="inline-start">https://</InputGroup.Addon>
        <Input placeholder="lumiose.dev" aria-label="Domain" bind:value={query} />
        <InputGroup.Addon align="inline-end">
          <Button type="button" class="lu-button" onClick={() => actions.update((n) => n + 1)}>
            Check
          </Button>
        </InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root class="lu-input-group">
        <textarea
          rows={2}
          aria-label="Message"
          value={note()}
          on:input={(event: Event) => note.set((event.currentTarget as HTMLTextAreaElement).value)}
        />
        <InputGroup.Addon align="block-end" style={{ "justify-content": "space-between" }}>
          <span>{note().length} chars</span>
          <Button
            type="button"
            class="lu-button"
            data-variant="primary"
            onClick={() => actions.update((n) => n + 1)}
          >
            Send
          </Button>
        </InputGroup.Addon>
      </InputGroup.Root>
      <p data-testid="group-state">
        domain: {query() || "empty"}, note: {note().length}, actions: {actions()}
      </p>
    </div>
  );
}
