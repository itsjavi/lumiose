// Generated from packages/ui/docs/popover.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Popover } from "../../../../packages/ui/themed/popover.tsx";
import { Input } from "../../../../packages/ui/themed/input.tsx";

export function RenameFile() {
  return (
    <Popover.Root modal>
      <Popover.Trigger>Rename</Popover.Trigger>
      <Popover.Popup align="start" sideOffset={8}>
        <Popover.Title>Rename the file</Popover.Title>
        <label>
          Name <Input value="report.pdf" />
        </label>
        <footer role="none">
          <Popover.Close variant="primary">Done</Popover.Close>
        </footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
