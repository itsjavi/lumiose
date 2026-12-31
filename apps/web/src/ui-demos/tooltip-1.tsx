// Generated from packages/ui/docs/tooltip.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Tooltip } from "../../../../packages/ui/themed/tooltip.tsx";

export function BoldButton() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger aria-label="Bold">B</Tooltip.Trigger>
      <Tooltip.Popup>Bold (Ctrl+B)</Tooltip.Popup>
    </Tooltip.Root>
  );
}
