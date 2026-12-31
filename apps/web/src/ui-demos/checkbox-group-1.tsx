// Generated from packages/ui/docs/checkbox-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Checkbox } from "../../../../packages/ui/themed/checkbox.tsx";
import { CheckboxGroup } from "../../../../packages/ui/themed/checkbox-group.tsx";
import { Fieldset } from "../../../../packages/ui/themed/fieldset.tsx";

const TOPPINGS = ["Cheese", "Olives", "Peppers"];

export function ToppingsGroup() {
  return (
    <CheckboxGroup name="toppings" defaultValue={["Cheese"]} allValues={TOPPINGS}>
      <Fieldset.Legend>Toppings</Fieldset.Legend>
      <label>
        <Checkbox.Root parent /> All toppings
      </label>
      {TOPPINGS.map((topping) => (
        <label>
          <Checkbox.Root value={topping} /> {topping}
        </label>
      ))}
    </CheckboxGroup>
  );
}
