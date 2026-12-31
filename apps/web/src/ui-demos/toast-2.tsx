// Generated from packages/ui/docs/toast.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Toast } from "../../../../packages/ui/themed/toast.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function UploadButton() {
  const toasts = Toast.createToastManager();
  const upload = () =>
    toasts
      .promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
        loading: "Uploading…",
        success: "Uploaded",
        error: "Upload failed",
      })
      .catch(() => undefined);
  const fail = () =>
    toasts.add({
      title: "Upload failed",
      description: "Check your connection and try again.",
      type: "error",
      priority: "high",
      timeout: 0,
      actionProps: { children: "Retry", onClick: upload },
    });
  return (
    <Toast.Provider toastManager={toasts}>
      <Button onClick={upload}>Upload</Button>
      <Button variant="destructive" onClick={fail}>
        Simulate error
      </Button>
      <Toast.Viewport>
        {toasts.toasts().map((toast) => (
          <Toast.Root toast={toast}>
            <Toast.Title />
            <Toast.Description />
            <Toast.Action variant="primary" />
            <Toast.Close aria-label="Close" />
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Provider>
  );
}
