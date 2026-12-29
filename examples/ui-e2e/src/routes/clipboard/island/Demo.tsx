import { Clipboard } from "@lumiose/ui";
import { signal } from "lumiose";

export function ClipboardDemo() {
  const token = signal("tok_initial_123");
  const status = signal("idle");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Clipboard.Root
        bind:value={token}
        timeout={350}
        class="lu-clipboard"
        data-testid="island-clipboard"
        onStatusChange={({ copied, failed }) => {
          status.set(copied ? "copied" : failed ? "failed" : "idle");
        }}
      >
        <Clipboard.Label>Deploy token</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Input />
          <Clipboard.Trigger />
        </Clipboard.Control>
        <p style={{ margin: 0, "font-size": "0.8125rem" }} data-testid="island-value">
          Value: <Clipboard.Value />
        </p>
      </Clipboard.Root>
      <button type="button" class="lu-button" onClick={() => token.set("tok_rotated_999")}>
        Rotate token
      </button>
      <p data-testid="island-status">status: {status()}</p>
    </div>
  );
}
