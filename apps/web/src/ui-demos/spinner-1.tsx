// Generated from packages/ui/docs/spinner.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Spinner } from "../../../../packages/ui/themed/spinner.tsx";

export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "1rem" }}>
      <Spinner size="sm" />
      <Spinner size="md" label="Loading workspace" />
      <Spinner size="lg" />
      <Button disabled>
        <Spinner label="" />
        Saving…
      </Button>
    </div>
  );
}
