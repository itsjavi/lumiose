// Generated from packages/ui/docs/toast.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Toast } from "../../../../packages/ui/themed/toast.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function SaveButton() {
  const toasts = Toast.createToastManager();
  return (
    <Toast.Provider toastManager={toasts}>
      <Button
        variant="primary"
        onClick={() =>
          toasts.add({
            type: "success",
            title: "Saved",
            description: "Your changes are live.",
          })
        }
      >
        Save
      </Button>
      <Toast.Viewport>
        {toasts.toasts().map((toast) => (
          <Toast.Root toast={toast}>
            <Toast.Title />
            <Toast.Description />
            <Toast.Close aria-label="Close" />
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Provider>
  );
}
