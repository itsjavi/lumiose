// Generated from packages/ui/docs/progress.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Progress } from "../../../../packages/ui/themed/progress.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { signal } from "lumiose";

export function CircularProgress() {
  const done = signal<number | null>(60);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "start" }}>
      <Progress.Root value={done()} variant="circle">
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle>
          <Progress.CircleTrack />
          <Progress.CircleRange />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <Button onClick={() => done.set(((done() ?? 0) + 20) % 120)}>Advance</Button>
        <Button onClick={() => done.set(null)}>Indeterminate</Button>
      </div>
    </div>
  );
}
