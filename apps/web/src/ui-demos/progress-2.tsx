// Generated from packages/ui/docs/progress.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Progress } from "@lumiose/ui";
import { signal } from "lumiose";

export function CircularProgress() {
  const done = signal<number | null>(60);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "start" }}>
      <Progress.Root value={done()} class="lu-progress-circle">
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle>
          <Progress.CircleTrack />
          <Progress.CircleRange />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <button
          type="button"
          class="lu-button"
          onClick={() => done.set(((done() ?? 0) + 20) % 120)}
        >
          Advance
        </button>
        <button type="button" class="lu-button" onClick={() => done.set(null)}>
          Indeterminate
        </button>
      </div>
    </div>
  );
}
