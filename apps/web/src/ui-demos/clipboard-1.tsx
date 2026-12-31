// Generated from packages/ui/docs/clipboard.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Clipboard } from "../../../../packages/ui/themed/clipboard.tsx";

export function InstallCommandClipboard() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Clipboard.Root defaultValue="pnpm add @lumiose/ui">
        <Clipboard.Label>Install package</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Input />
          <Clipboard.Trigger />
        </Clipboard.Control>
      </Clipboard.Root>
    </div>
  );
}
