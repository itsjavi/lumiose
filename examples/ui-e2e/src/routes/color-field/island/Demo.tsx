import { Button, ColorField, Field } from "@lumiose/ui";
import { signal } from "lumiose";

export function ColorFieldDemo() {
  const color = signal("#2563eb");
  const committed = signal("#2563eb");
  return (
    <form
      on:submit={(event: Event) => event.preventDefault()}
      style={{ display: "grid", gap: "0.75rem", "max-inline-size": "18rem" }}
    >
      <Field.Root name="brand" class="lu-field">
        <Field.Label>Brand color</Field.Label>
        <ColorField.Root
          bind:value={color}
          onValueCommitted={(next) => committed.set(next)}
          class="lu-color-field"
          data-testid="island-color"
        >
          <ColorField.Trigger>
            <ColorField.Swatch />
            <ColorField.Value />
          </ColorField.Trigger>
        </ColorField.Root>
      </Field.Root>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        <Button type="button" class="lu-button" onClick={() => color.set("#dc2626")}>
          Set crimson
        </Button>
        <Button type="reset" class="lu-button">
          Reset
        </Button>
      </div>
      <p data-testid="color-state">
        value: {color()}, committed: {committed()}
      </p>
    </form>
  );
}
