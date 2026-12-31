// Generated from packages/ui/docs/drawer.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Drawer } from "../../../../packages/ui/themed/drawer.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { signal } from "lumiose";

export function NavigationDrawer() {
  const open = signal(false);
  return (
    <>
      <Button type="button" onClick={() => open.set(true)}>
        Menu
      </Button>
      <Drawer.Root bind:open={open} swipeDirection="left">
        <Drawer.Popup>
          <Drawer.Title>Menu</Drawer.Title>
          <Drawer.Description>Swipe left to close.</Drawer.Description>
          <Drawer.Close>Close</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
      <p>{open() ? "The menu is open" : "The menu is closed"}</p>
    </>
  );
}
