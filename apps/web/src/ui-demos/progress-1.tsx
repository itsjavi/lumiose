// Generated from packages/ui/docs/progress.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Progress } from "../../../../packages/ui/themed/progress.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { signal } from "lumiose";

export function UploadProgress() {
  const done = signal<number | null>(null);
  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        "inline-size": "min(15rem, 100%)",
        "justify-items": "start",
      }}
    >
      <Progress.Root value={done()}>
        <Progress.Label>Uploading</Progress.Label>
        <Progress.Value />
        <Progress.Track />
      </Progress.Root>
      <Button onClick={() => done.set(Math.min(100, (done() ?? 0) + 20))}>Upload a part</Button>
    </div>
  );
}
