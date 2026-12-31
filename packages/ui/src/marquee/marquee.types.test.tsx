// Marquee's prop types (TASK-649). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Marquee } from "./marquee.tsx";

export function Typed() {
  const paused = signal(false);
  return (
    <>
      <Marquee.Root
        side="start"
        speed={60}
        spacing="1.25rem"
        autoFill
        reverse
        bind:paused={paused}
        pauseOnInteraction
        pauseOnClick={false}
        loopCount={3}
        lang="en"
        onLoopComplete={() => {}}
        class="lu-marquee"
      >
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Acme</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle pauseLabel="Hold" playLabel="Go" />
      </Marquee.Root>

      <Marquee.Root
        side="top"
        defaultPaused
        onPausedChange={(next) => {
          const isPaused: boolean = next;
          return isPaused;
        }}
      >
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Status</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Toggle />
      </Marquee.Root>

      {/* @ts-expect-error: bind:paused expects a boolean signal */}
      <Marquee.Root bind:paused={signal("yes")} />
      {/* @ts-expect-error: invalid side */}
      <Marquee.Root side="left" />
      {/* @ts-expect-error: Edge requires side="start" | "end" */}
      <Marquee.Edge side="top" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
