// Generated from packages/ui/docs/preview-card.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { PreviewCard } from "../../../../packages/ui/themed/preview-card.tsx";
import { Link } from "lumiose/router";

export function RoutingPreview() {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        render={(props) => <Link {...props} href="/docs/reference/router/" />}
      >
        Router reference
      </PreviewCard.Trigger>
      <PreviewCard.Popup>
        <strong>Client navigation</strong>
        <p>Prefetch routes and keep the current page marked.</p>
      </PreviewCard.Popup>
    </PreviewCard.Root>
  );
}
