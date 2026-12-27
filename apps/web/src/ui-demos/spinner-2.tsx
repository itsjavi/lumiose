// Generated from packages/ui/docs/spinner.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button, Spinner } from "@lumiose/ui";
import { signal } from "lumiose";

export function SpinnerButton() {
  const busy = signal(false);
  return (
    <Button
      class="lu-button"
      data-variant="primary"
      aria-busy={busy() ? "true" : undefined}
      style={{ "min-inline-size": "9rem" }}
      onClick={() => busy.set(!busy())}
    >
      {busy() ? (
        <>
          <Spinner class="lu-spinner" label="" />
          Saving…
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}
