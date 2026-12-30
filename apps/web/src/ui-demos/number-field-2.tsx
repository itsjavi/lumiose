// Generated from packages/ui/docs/number-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { NumberField } from "@lumiose/ui";

export function StepperVariants() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "1rem" }}>
      <NumberField.Root
        id="qty-chevrons"
        defaultValue={4}
        min={0}
        max={20}
        icons="chevrons"
        class="lu-number-field"
      >
        <label for="qty-chevrons">Split chevrons</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
      <NumberField.Root
        id="qty-stacked-end"
        defaultValue={4}
        min={0}
        max={20}
        icons="chevrons"
        buttons="stacked-end"
        class="lu-number-field"
      >
        <label for="qty-stacked-end">Stacked end</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
      <NumberField.Root
        id="qty-stacked-start"
        defaultValue={4}
        min={0}
        max={20}
        buttons="stacked-start"
        class="lu-number-field"
      >
        <label for="qty-stacked-start">Stacked start</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
    </div>
  );
}
