// Generated from packages/ui/docs/context-menu.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ContextMenu } from "../../../../packages/ui/themed/context-menu.tsx";

export function FileActions() {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        class="file"
        role="group"
        tabindex={0}
        aria-label="report.pdf"
        style={{
          padding: "0.75rem 1.25rem",
          border: "1px dashed var(--lu-input)",
          "font-size": "0.875rem",
        }}
      >
        Right-click report.pdf
      </ContextMenu.Trigger>
      <ContextMenu.Popup aria-label="File actions">
        <ContextMenu.Item>Rename</ContextMenu.Item>
        <ContextMenu.Item>Duplicate</ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.SubmenuRoot>
          <ContextMenu.SubmenuTrigger>Move to</ContextMenu.SubmenuTrigger>
          <ContextMenu.Popup>
            <ContextMenu.Item>Archive</ContextMenu.Item>
            <ContextMenu.Item>Trash</ContextMenu.Item>
          </ContextMenu.Popup>
        </ContextMenu.SubmenuRoot>
      </ContextMenu.Popup>
    </ContextMenu.Root>
  );
}
