import { Marquee } from "@lumiose/ui";
import { onMount, signal } from "lumiose";

export function MarqueeSignals() {
  const ready = signal(false);
  onMount(() => ready.set(true));
  const local = signal(false);
  const paused = signal(false);
  const pausedChanges = signal(0);
  const loopCompletions = signal(0);

  return (
    <div style={{ display: "grid", gap: "1.25rem", "max-inline-size": "24rem" }}>
      <form
        aria-label="Headlines"
        data-ready={ready() ? "" : undefined}
        style={{ display: "grid", gap: "0.75rem" }}
      >
        <h2>Bound pause state</h2>
        <label>
          <input
            type="checkbox"
            class="lu-checkbox"
            name="local"
            on:change={() => local.set(!local())}
          />
          Local news
        </label>
        <Marquee.Root
          bind:paused={paused}
          speed={50}
          spacing="1rem"
          autoFill
          class="lu-marquee"
          data-testid="island-marquee"
          onPausedChange={() => pausedChanges.set(pausedChanges() + 1)}
        >
          <Marquee.Edge side="start" />
          <Marquee.Viewport>
            <Marquee.Content>
              <Marquee.Item>
                <a class="lu-button" href={local() ? "#local-alpha" : "#alpha"}>
                  {local() ? "Local Alpha" : "Alpha"}
                </a>
              </Marquee.Item>
              <Marquee.Item>
                <span class="lu-badge" data-variant="outline">
                  Beta
                </span>
              </Marquee.Item>
              <Marquee.Item>
                <a class="lu-button" href={local() ? "#local-gamma" : "#gamma"}>
                  {local() ? "Local Gamma" : "Gamma"}
                </a>
              </Marquee.Item>
            </Marquee.Content>
          </Marquee.Viewport>
          <Marquee.Edge side="end" />
          <Marquee.Toggle />
        </Marquee.Root>
        <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
          <button type="button" class="lu-button" onClick={() => paused.set(!paused())}>
            Toggle signal
          </button>
        </div>
        <p data-testid="island-paused">paused: {String(paused())}</p>
        <p data-testid="island-changes">changes: {pausedChanges()}</p>
      </form>

      <section style={{ display: "grid", gap: "0.75rem" }}>
        <h2>Finite loop callback</h2>
        <Marquee.Root
          loopCount={1}
          speed={800}
          pauseOnInteraction={false}
          class="lu-marquee"
          data-testid="island-finite-marquee"
          onLoopComplete={() => loopCompletions.set(loopCompletions() + 1)}
        >
          <Marquee.Viewport>
            <Marquee.Content>
              <Marquee.Item>Step A</Marquee.Item>
              <Marquee.Item>Step B</Marquee.Item>
            </Marquee.Content>
          </Marquee.Viewport>
          <Marquee.Toggle />
        </Marquee.Root>
        <p data-testid="island-completions">completions: {loopCompletions()}</p>
      </section>
    </div>
  );
}
