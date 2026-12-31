// Generated from packages/ui/docs/number-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { NumberField } from "../../../../packages/ui/themed/number-field.tsx";

export function StepperVariants() {
  return (
    <NumberField.Root
      id="quantity"
      defaultValue={4}
      min={0}
      max={20}
      icons="chevrons"
      buttons="stacked-end"
    >
      <label for="quantity">Quantity</label>
      <NumberField.Group>
        <NumberField.Decrement />
        <NumberField.Input />
        <NumberField.Increment />
      </NumberField.Group>
    </NumberField.Root>
  );
}
