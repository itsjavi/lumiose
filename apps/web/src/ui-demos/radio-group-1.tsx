// Generated from packages/ui/docs/radio-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Fieldset } from "../../../../packages/ui/themed/fieldset.tsx";
import { Radio, RadioGroup } from "../../../../packages/ui/themed/radio-group.tsx";
import { signal } from "lumiose";

export function ShippingChoice() {
  const speed = signal("standard");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "13rem" }}>
      <RadioGroup name="shipping" bind:value={speed}>
        <Fieldset.Legend>Shipping</Fieldset.Legend>
        <label>
          <Radio.Root value="standard" /> Standard
        </label>
        <label>
          <Radio.Root value="express" /> Express
        </label>
        <label>
          <Radio.Root value="drone" disabled /> Drone (soon)
        </label>
      </RadioGroup>
      <p>Arrives {speed() === "express" ? "tomorrow" : "in three days"}.</p>
    </div>
  );
}
