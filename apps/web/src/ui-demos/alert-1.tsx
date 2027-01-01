// Generated from packages/ui/docs/alert.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Alert } from "../../../../packages/ui/themed/alert.tsx";

export function StatusAlert() {
  return (
    <Alert.Root live="off" variant="success" style={{ "max-inline-size": "24rem" }}>
      <Alert.Title>Deployment complete</Alert.Title>
      <Alert.Description>Your changes are live.</Alert.Description>
    </Alert.Root>
  );
}
