// Generated from packages/ui/docs/command.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command, Dialog, VirtualList } from "@lumiose/ui";
import { signal } from "lumiose";

const COMMANDS = Array.from({ length: 1_000 }, (_, i) => ({
  id: `cmd-${i}`,
  label: `Action ${i + 1}`,
}));

export function VirtualCommandPalette() {
  const query = signal("");
  const last = signal("none");
  const open = signal(false);
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? COMMANDS.filter((c) => c.label.toLowerCase().includes(q)) : COMMANDS;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "22rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => last.set(v)}
      >
        <Command.Input placeholder="Search 1,000 actions…" aria-label="Search actions" />
        <Command.List aria-label="Actions">
          <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={12}>
            {(row) => <Command.Item value={row.item.id}>{row.item.label}</Command.Item>}
          </VirtualList>
        </Command.List>
        <Command.Empty>No actions match.</Command.Empty>
      </Command.Root>
      <Dialog.Root bind:open={open}>
        <Dialog.Trigger class="lu-button" style={{ "justify-self": "start" }}>
          Open in dialog
        </Dialog.Trigger>
        <Dialog.Popup class="lu-dialog">
          <Dialog.Title
            style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
          >
            Search actions
          </Dialog.Title>
          <Command.Root
            class="lu-command"
            filter="none"
            bind:value={query}
            onSelect={(v) => {
              last.set(v);
              open.set(false);
            }}
          >
            <Command.Input
              placeholder="Search 1,000 actions…"
              aria-label="Dialog action search"
              autofocus
            />
            <Command.List aria-label="Dialog actions">
              <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={12}>
                {(row) => <Command.Item value={row.item.id}>{row.item.label}</Command.Item>}
              </VirtualList>
            </Command.List>
            <Command.Empty>No actions match.</Command.Empty>
          </Command.Root>
        </Dialog.Popup>
      </Dialog.Root>
      <p style={{ margin: 0 }}>Last action: {last()}</p>
    </div>
  );
}
