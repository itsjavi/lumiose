import { Alert, Button } from "@lumiose/ui";
import { signal } from "lumiose";

export function AlertIsland() {
  const mode = signal<"polite" | "assertive" | "off">("polite");
  const count = signal(0);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "28rem" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        <Button
          class="lu-button"
          data-testid="set-assertive"
          onClick={() => {
            mode.set("assertive");
            count.update((n) => n + 1);
          }}
        >
          Trigger assertive
        </Button>
        <Button
          class="lu-button"
          data-testid="set-off"
          onClick={() => {
            mode.set("off");
            count.update((n) => n + 1);
          }}
        >
          Set static
        </Button>
      </div>
      <Alert.Root
        live={mode()}
        class="lu-alert"
        data-variant={mode() === "assertive" ? "destructive" : "info"}
        data-testid="live-alert"
      >
        <Alert.Title>
          {mode() === "assertive"
            ? "Action required"
            : mode() === "off"
              ? "Static note"
              : "Status ready"}
        </Alert.Title>
        <Alert.Description>Update count: {count()}</Alert.Description>
      </Alert.Root>
    </div>
  );
}
