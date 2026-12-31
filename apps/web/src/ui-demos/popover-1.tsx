// Generated from packages/ui/docs/popover.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Popover } from "../../../../packages/ui/themed/popover.tsx";

export function Notifications() {
  return (
    <Popover.Root>
      <Popover.Trigger>Notifications</Popover.Trigger>
      <Popover.Popup align="start">
        <Popover.Title>Notifications</Popover.Title>
        <Popover.Description>You are all caught up.</Popover.Description>
        <footer role="none">
          <Popover.Close>Close</Popover.Close>
        </footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
