// Generated from packages/ui/docs/checkbox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Checkbox } from "../../../../packages/ui/themed/checkbox.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { signal } from "lumiose";

export function NewsletterOptIn() {
  const subscribed = signal(false);
  return (
    <div>
      <Label>
        <Checkbox.Root name="newsletter" bind:checked={subscribed} />
        Send me the newsletter
      </Label>
      <p>{subscribed() ? "Subscribed." : "Unsubscribed."}</p>
    </div>
  );
}
