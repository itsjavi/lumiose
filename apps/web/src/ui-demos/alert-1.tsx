// Generated from packages/ui/docs/alert.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Alert } from "@lumiose/ui";

export function StatusAlert() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(24rem, 100%)" }}>
      <Alert.Root live="off" class="lu-alert">
        <Alert.Title>Scheduled maintenance</Alert.Title>
        <Alert.Description>
          Read-only mode starts Sunday at 02:00 UTC.
        </Alert.Description>
      </Alert.Root>
      <Alert.Root live="assertive" class="lu-alert" data-variant="destructive">
        <Alert.Title>Payment failed</Alert.Title>
        <Alert.Description>
          Update your card to keep deployments running.
        </Alert.Description>
      </Alert.Root>
    </div>
  );
}
