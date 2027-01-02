// Generated from packages/ui/docs/tooltip.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Tooltip } from "../../../../packages/ui/themed/tooltip.tsx";

export function CompositionLink() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render="a" href="/ui/composition/">
        Composing components
      </Tooltip.Trigger>
      <Tooltip.Popup>Learn how to share a trigger</Tooltip.Popup>
    </Tooltip.Root>
  );
}
