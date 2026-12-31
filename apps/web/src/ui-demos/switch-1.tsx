// Generated from packages/ui/docs/switch.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Switch } from "../../../../packages/ui/themed/switch.tsx";

export function EmailUpdates() {
  return (
    <Label>
      <Switch.Root name="updates" defaultChecked />
      Email updates
    </Label>
  );
}
