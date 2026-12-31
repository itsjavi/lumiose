// Generated from packages/ui/docs/scroll-area.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ScrollArea } from "../../../../packages/ui/themed/scroll-area.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { onCleanup, signal } from "lumiose";

export function StreamingFeed() {
  const lines = signal(Array.from({ length: 8 }, (_, i) => `Line ${i + 1}: connected`));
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
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "100%" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        <Button onClick={toggle}>{streaming() ? "Stop stream" : "Start stream"}</Button>
        <Button onClick={() => lines.set([...lines(), `Line ${lines().length + 1}: appended`])}>
          Append line
        </Button>
      </div>
      <ScrollArea.Root
        stickToBottom
        style={{ "inline-size": "min(18rem, 100%)", "block-size": "10rem" }}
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
