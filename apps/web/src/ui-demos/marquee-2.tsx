// Generated from packages/ui/docs/marquee.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Marquee } from "../../../../packages/ui/themed/marquee.tsx";

const NEWS = [
  { title: "Release 2.8", href: "#release" },
  { title: "Status page", href: "#status" },
  { title: "Roadmap", href: "#roadmap" },
];

export function NewsMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root speed={40}>
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>News:</Marquee.Item>
            {NEWS.map((item) => (
              <Marquee.Item>
                <a href={item.href}>{item.title}</a>
              </Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
      </Marquee.Root>
    </div>
  );
}
