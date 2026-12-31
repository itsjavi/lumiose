// Generated from packages/ui/docs/switch.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Switch } from "../../../../packages/ui/themed/switch.tsx";
import { signal } from "lumiose";

export function AirplaneMode() {
  const on = signal(false);
  return (
    <div>
      <Label>
        <Switch.Root name="airplane" bind:checked={on} />
        Airplane mode
      </Label>
      <p>{on() ? "Radios off." : "Radios on."}</p>
    </div>
  );
}
