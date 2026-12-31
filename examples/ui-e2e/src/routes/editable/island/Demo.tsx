import { Editable } from "@lumiose/ui";
import { signal } from "lumiose";

export function EditableDemo() {
  const title = signal("Roadmap v1");
  const editing = signal(false);
  const lastEvent = signal("none");

  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Editable.Root
        bind:value={title}
        bind:editing={editing}
        placeholder="Untitled"
        class="lu-editable"
        data-testid="island-editable"
        onValueCommitted={(val) => lastEvent.set(`commit:${val}`)}
        onValueRevert={(val) => lastEvent.set(`revert:${val}`)}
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
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <button type="button" class="lu-button" onClick={() => editing.set(!editing())}>
          Toggle editing
        </button>
        <button type="button" class="lu-button" onClick={() => title.set("Roadmap v2")}>
          Set v2
        </button>
      </div>
      <p data-testid="island-value">value: {title()}</p>
      <p data-testid="island-editing">editing: {String(editing())}</p>
      <p data-testid="island-event">event: {lastEvent()}</p>
    </div>
  );
}
