// Generated from packages/ui/docs/drawer.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Drawer } from "../../../../packages/ui/themed/drawer.tsx";

export function FiltersSheet() {
  return (
    <Drawer.Root>
      <Drawer.Trigger>Filters</Drawer.Trigger>
      <Drawer.Popup>
        <Drawer.Title>Filters</Drawer.Title>
        <Drawer.Description>Swipe down, or press Done, to close.</Drawer.Description>
        <footer role="none">
          <Drawer.Close variant="primary">Done</Drawer.Close>
        </footer>
      </Drawer.Popup>
    </Drawer.Root>
  );
}
