// Generated from packages/ui/docs/button.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function PostActions() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
      <Button variant="primary">Publish</Button>
      <Button variant="secondary">Save draft</Button>
      <Button variant="destructive">Delete</Button>
      <Button>Cancel</Button>
    </div>
  );
}
