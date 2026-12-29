// Generated from packages/ui/docs/clipboard.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Clipboard } from "@lumiose/ui";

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
        <pre
          id="lumiose-cli-snippet"
          style={{ margin: 0, "overflow-x": "auto", "min-inline-size": 0, flex: "1 1 auto" }}
        >
          <code>npx create-lumiose my-app</code>
        </pre>
        <Clipboard.Root target="lumiose-cli-snippet" class="lu-clipboard">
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
