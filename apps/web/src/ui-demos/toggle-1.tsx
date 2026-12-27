// Generated from packages/ui/docs/toggle.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Toggle } from "@lumiose/ui";
import { signal } from "lumiose";

export function PinToggle() {
  const pinned = signal(false);
  return (
    <div
      style={{
        display: "flex",
        "align-items": "center",
        gap: "0.75rem",
        "inline-size": "13.5rem",
      }}
    >
      <Toggle bind:pressed={pinned} class="lu-toggle">
        Pin
      </Toggle>
      <span>{pinned() ? "Pinned to the top." : "Not pinned."}</span>
    </div>
  );
}
