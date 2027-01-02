// Generated from packages/ui/docs/composition.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Menu } from "../../../../packages/ui/themed/menu.tsx";
import { Tooltip } from "../../../../packages/ui/themed/tooltip.tsx";

export function FileCommands() {
  return (
    <Menu.Root>
      <Tooltip.Root>
        <Tooltip.Trigger render={(props) => <Menu.Trigger {...props} />}>
          File
        </Tooltip.Trigger>
        <Tooltip.Popup>Show file actions</Tooltip.Popup>
      </Tooltip.Root>
      <Menu.Popup>
        <Menu.Item>Print</Menu.Item>
        <Menu.Item>Download</Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}
