// Generated from packages/ui/docs/command.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command } from "@lumiose/ui";
import { signal } from "lumiose";

export function CommandPopover() {
  const open = signal(false);
  return (
    <Command.Root class="lu-command" bind:open={open}>
      <Command.Trigger class="lu-button">Actions…</Command.Trigger>
      <Command.Popup>
        <Command.Input placeholder="Jump to…" aria-label="Jump to action" />
        <Command.List aria-label="Actions">
          <Command.Item value="rename">Rename</Command.Item>
          <Command.Item value="share">Share</Command.Item>
        </Command.List>
        <Command.Empty>No matches.</Command.Empty>
      </Command.Popup>
    </Command.Root>
  );
}
