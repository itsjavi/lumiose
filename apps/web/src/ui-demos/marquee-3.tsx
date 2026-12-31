// Generated from packages/ui/docs/marquee.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Marquee } from "../../../../packages/ui/themed/marquee.tsx";
import { signal } from "lumiose";

const UPDATES = [
  "EU-Central: 99.99% uptime",
  "US-East: latency 14 ms",
  "AP-Tokyo: deploy v2.8 live",
];

export function StatusTickerMarquee() {
  const paused = signal(false);
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "min(20rem, 100%)" }}>
      <Marquee.Root
        side="top"
        speed={30}
        spacing="0.5rem"
        autoFill
        bind:paused={paused}
        style={{ "block-size": "6.5rem" }}
      >
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            {UPDATES.map((line) => (
              <Marquee.Item>{line}</Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle />
      </Marquee.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>
        State: {paused() ? "Paused" : "Running"}
      </p>
    </div>
  );
}
