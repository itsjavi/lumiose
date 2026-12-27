import { Button, Spinner } from "@lumiose/ui";
import { signal } from "lumiose";

export function SpinnerIsland() {
  const busy = signal(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "start" }}>
      <Button
        class="lu-button"
        data-variant="primary"
        aria-busy={busy() ? "true" : undefined}
        style={{ "min-inline-size": "9rem" }}
        data-testid="toggle-busy"
        onClick={() => busy.set(!busy())}
      >
        {busy() ? (
          <>
            <Spinner class="lu-spinner" label="" data-testid="button-spinner" />
            Saving…
          </>
        ) : (
          "Save changes"
        )}
      </Button>
      <div style={{ "min-block-size": "1.5rem" }}>
        {busy() ? <Spinner class="lu-spinner" label="Saving your changes" /> : null}
      </div>
    </div>
  );
}
