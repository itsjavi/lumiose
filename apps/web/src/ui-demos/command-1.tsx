// Generated from packages/ui/docs/command.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command } from "../../../../packages/ui/themed/command.tsx";
import { signal } from "lumiose";

export function QuickCommands() {
  const query = signal("");
  const last = signal("None");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "22rem" }}>
      <Command.Root bind:value={query} onSelect={(v) => last.set(v)}>
        <Command.Input placeholder="Type a command…" aria-label="Search commands" />
        <Command.List aria-label="Commands">
          <Command.Group>
            <Command.GroupLabel>Actions</Command.GroupLabel>
            <Command.Item value="new-file" keywords={["create", "blank"]}>
              New file
              <Command.Shortcut>⌘N</Command.Shortcut>
            </Command.Item>
            <Command.Item value="duplicate" keywords={["copy", "clone"]}>
              Duplicate
              <Command.Shortcut>⌘D</Command.Shortcut>
            </Command.Item>
            <Command.Item value="archive" disabled>
              Archive
            </Command.Item>
          </Command.Group>
          <Command.Separator />
          <Command.Group>
            <Command.GroupLabel>Navigate</Command.GroupLabel>
            <Command.LinkItem href="/ui/dialog">Dialog docs</Command.LinkItem>
            <Command.LinkItem href="/ui/combobox">Combobox docs</Command.LinkItem>
          </Command.Group>
        </Command.List>
        <Command.Empty>No matching commands.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Last action: {last()}</p>
    </div>
  );
}
