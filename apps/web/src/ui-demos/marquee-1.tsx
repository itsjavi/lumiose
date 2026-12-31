// Generated from packages/ui/docs/marquee.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Marquee } from "../../../../packages/ui/themed/marquee.tsx";
import { Badge } from "../../../../packages/ui/themed/badge.tsx";

const PARTNERS = ["Northwind", "Contoso", "Tailspin", "Fabrikam", "Adventure"];

export function PartnerMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root autoFill speed={45} spacing="0.75rem">
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            {PARTNERS.map((name) => (
              <Marquee.Item>
                <Badge variant="outline">{name}</Badge>
              </Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle />
      </Marquee.Root>
    </div>
  );
}
