// Generated from packages/ui/docs/scroll-area.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ScrollArea } from "@lumiose/ui";
import { onCleanup, signal } from "lumiose";

export function StreamingFeed() {
  const lines = signal(
    Array.from({ length: 8 }, (_, i) => `Line ${i + 1}: connected`),
  );
  const streaming = signal(false);
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    clearInterval(timer);
    timer = undefined;
    streaming.set(false);
  };
  const toggle = () => {
    if (streaming()) return stop();
    streaming.set(true);
    timer = setInterval(() => {
      lines.set([...lines(), `Line ${lines().length + 1}: chunk received`]);
    }, 350);
  };
  onCleanup(stop);

  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button type="button" class="lu-button" onClick={toggle}>
          {streaming() ? "Stop stream" : "Start stream"}
        </button>
        <button
          type="button"
          class="lu-button"
          onClick={() =>
            lines.set([...lines(), `Line ${lines().length + 1}: appended`])
          }
        >
          Append line
        </button>
      </div>
      <ScrollArea.Root
        class="lu-scroll-area"
        stickToBottom
        style={{ "inline-size": "18rem", "block-size": "10rem" }}
      >
        <ScrollArea.Viewport role="region" aria-label="Live feed">
          <ScrollArea.Content>
            <ol style={{ margin: "0", "padding-inline-start": "1.25rem" }}>
              {lines().map((line) => (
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
    </div>
  );
}
