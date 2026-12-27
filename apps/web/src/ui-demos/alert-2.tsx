// Generated from packages/ui/docs/alert.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Alert, Button } from "@lumiose/ui";
import { signal } from "lumiose";

export function AlertVariants() {
  const variant = signal<"info" | "success" | "warning" | "destructive">("info");
  const copy = {
    info: { title: "Update available", body: "Version 0.9 is ready to install." },
    success: { title: "Changes saved", body: "Your workspace settings are live." },
    warning: { title: "Storage almost full", body: "Archive old builds to free space." },
    destructive: { title: "Sync failed", body: "Check your token and try again." },
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(24rem, 100%)" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        {(["info", "success", "warning", "destructive"] as const).map((name) => (
          <Button
            class="lu-button"
            data-variant={variant() === name ? "primary" : undefined}
            onClick={() => variant.set(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <Alert.Root
        live={variant() === "destructive" ? "assertive" : "polite"}
        class="lu-alert"
        data-variant={variant()}
      >
        <Alert.Title>{copy[variant()].title}</Alert.Title>
        <Alert.Description>{copy[variant()].body}</Alert.Description>
      </Alert.Root>
    </div>
  );
}
