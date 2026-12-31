// Generated from packages/ui/docs/dialog.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Dialog } from "../../../../packages/ui/themed/dialog.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { signal } from "lumiose";

export function EditProfile() {
  const open = signal(false);
  const saved = signal("");
  return (
    <>
      <Button type="button" onClick={() => open.set(true)}>
        Edit profile
      </Button>
      <Dialog.Root bind:open={open}>
        <Dialog.Popup on:close={(event) => saved.set(event.currentTarget.returnValue)}>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Description>Your name as others see it.</Dialog.Description>
          <footer role="none">
            <Dialog.Close variant="primary" value="save">
              Save
            </Dialog.Close>
          </footer>
        </Dialog.Popup>
      </Dialog.Root>
      <p>{open() ? "Editing…" : `Last answer: ${saved() || "none"}`}</p>
    </>
  );
}
