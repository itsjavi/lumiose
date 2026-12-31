// Generated from packages/ui/docs/popover.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Popover } from "../../../../packages/ui/themed/popover.tsx";

export function HoverProfile() {
  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={200}>
        Ada Lovelace
      </Popover.Trigger>
      <Popover.Popup sideOffset={8}>
        <Popover.Title>Ada Lovelace</Popover.Title>
        <Popover.Description>Wrote the first published program.</Popover.Description>
      </Popover.Popup>
    </Popover.Root>
  );
}
