import { ScrollArea } from "@lumiose/ui";
import { signal } from "lumiose";

/** A Scroll Area whose content grows from a signal: the scrollbar follows it (TASK-384). */
export function ScrollAreaSignals() {
  const count = signal(3);
  const log = signal(Array.from({ length: 20 }, (_, i) => `Log line ${i + 1}`));
  const atBottom = signal(true);
  const appendLog = (howMany: number) => {
    const start = log().length;
    log.set([...log(), ...Array.from({ length: howMany }, (_, i) => `Log line ${start + i + 1}`)]);
  };
  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <section>
        <button
          type="button"
          class="lu-button"
          data-testid="add-items"
          onClick={() => count.set(count() + 20)}
        >
          Add 20 messages
        </button>
        <ScrollArea.Root
          class="lu-scroll-area"
          style={{ "block-size": "10rem", "inline-size": "16rem" }}
        >
          <ScrollArea.Viewport role="region" aria-label="Messages">
            <ScrollArea.Content>
              <ol>
                {Array.from({ length: count() }, (_, i) => (
                  <li>Message {i + 1}</li>
                ))}
              </ol>
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar>
            <ScrollArea.Thumb />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      </section>

      <section>
        <h2>Stick to bottom</h2>
        <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
          <button
            type="button"
            class="lu-button"
            data-testid="append-log"
            onClick={() => appendLog(5)}
          >
            Append 5 lines
          </button>
          <button
            type="button"
            class="lu-button"
            data-testid="external-jump"
            command="--scroll-to-bottom"
            commandfor="live-log-area"
          >
            External jump
          </button>
        </div>
        <p data-testid="at-bottom-state">{atBottom() ? "At bottom" : "Scrolled up"}</p>
        <ScrollArea.Root
          id="live-log-area"
          class="lu-scroll-area"
          stickToBottom
          onAtBottomChange={(next) => atBottom.set(next)}
          style={{ "block-size": "10rem", "inline-size": "18rem" }}
        >
          <ScrollArea.Viewport role="region" aria-label="Live log">
            <ScrollArea.Content>
              <ol style={{ margin: "0", "padding-inline-start": "1.5rem" }}>
                {log().map((line) => (
                  <li style={{ "padding-block": "0.125rem" }}>{line}</li>
                ))}
              </ol>
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar>
            <ScrollArea.Thumb />
          </ScrollArea.Scrollbar>
          <ScrollArea.JumpToBottom>Jump to latest</ScrollArea.JumpToBottom>
        </ScrollArea.Root>
      </section>
    </div>
  );
}
