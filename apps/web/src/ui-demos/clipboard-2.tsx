// Generated from packages/ui/docs/clipboard.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Clipboard } from "../../../../packages/ui/themed/clipboard.tsx";

export function CodeBlockClipboard() {
  return (
    <div
      style={{ display: "grid", gap: "0.5rem", "inline-size": "18rem", "max-inline-size": "100%" }}
    >
      <div
        style={{
          display: "flex",
          "align-items": "center",
          "justify-content": "space-between",
          gap: "0.5rem",
          "min-inline-size": 0,
        }}
      >
        <code
          id="lumiose-cli-snippet"
          style={{ "overflow-wrap": "anywhere", "min-inline-size": 0, flex: "1 1 auto" }}
        >
          npx create-lumiose my-app
        </code>
        <Clipboard.Root target="lumiose-cli-snippet">
          <Clipboard.Trigger>
            <Clipboard.Indicator copied="Copied" failed="Failed">
              Copy
            </Clipboard.Indicator>
          </Clipboard.Trigger>
        </Clipboard.Root>
      </div>
    </div>
  );
}
