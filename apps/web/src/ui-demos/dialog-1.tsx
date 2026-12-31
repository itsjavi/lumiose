// Generated from packages/ui/docs/dialog.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Dialog } from "../../../../packages/ui/themed/dialog.tsx";

export function DeleteProject() {
  return (
    <Dialog.Root role="alertdialog">
      <Dialog.Trigger>Delete project…</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>This removes the project and its deployments.</Dialog.Description>
        <footer role="none">
          <Dialog.Close value="cancel">Cancel</Dialog.Close>
          <Dialog.Close variant="destructive" value="delete">
            Delete
          </Dialog.Close>
        </footer>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
