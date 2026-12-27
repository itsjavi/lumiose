// Generated from packages/ui/docs/spinner.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button, Spinner } from "@lumiose/ui";

export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "1rem" }}>
      <Spinner class="lu-spinner" data-size="sm" />
      <Spinner class="lu-spinner" data-size="md" label="Loading workspace" />
      <Spinner class="lu-spinner" data-size="lg" />
      <Button class="lu-button" disabled>
        <Spinner class="lu-spinner" label="" />
        Saving…
      </Button>
    </div>
  );
}
