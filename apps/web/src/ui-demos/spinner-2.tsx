// Generated from packages/ui/docs/spinner.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Spinner } from "../../../../packages/ui/themed/spinner.tsx";
import { signal } from "lumiose";

export function SpinnerButton() {
  const busy = signal(false);
  return (
    <Button
      variant="primary"
      aria-busy={busy() ? "true" : undefined}
      style={{ "min-inline-size": "9rem" }}
      onClick={() => busy.set(!busy())}
    >
      {busy() ? (
        <>
          <Spinner label="" />
          Saving…
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}
