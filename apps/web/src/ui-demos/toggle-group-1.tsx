// Generated from packages/ui/docs/toggle-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Toggle } from "../../../../packages/ui/themed/toggle.tsx";
import { ToggleGroup } from "../../../../packages/ui/themed/toggle-group.tsx";
import { signal } from "lumiose";

export function TextAlignment() {
  const align = signal<string[]>(["left"]);
  return (
    <div style={{ display: "grid", gap: "0.5rem", "justify-items": "center" }}>
      <ToggleGroup aria-label="Text alignment" bind:value={align}>
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
      <p>Aligned: {align()[0] ?? "none"}.</p>
    </div>
  );
}
