// Generated from packages/ui/docs/virtual-grid.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command, VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const CELLS = Array.from({ length: 1200 }, (_, i) => ({
  id: `cell-${i + 1}`,
  label: `#${i + 1}`,
}));

export function SearchableVirtualGrid() {
  const query = signal("");
  const chosen = signal("none");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? CELLS.filter((cell) => cell.label.toLowerCase().includes(q)) : CELLS;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => chosen.set(v)}
      >
        <Command.Input placeholder="Filter 1,200 cells…" aria-label="Filter cells" />
        <Command.List aria-label="Grid cells">
          <VirtualGrid
            items={filtered()}
            itemKey={(item) => item.id}
            columns={4}
            size={40}
            gap={4}
            initial={16}
          >
            {(cell) => (
              <Command.Item
                value={cell.item.id}
                label={cell.item.label}
                style={{ "justify-content": "center", "inline-size": "100%", "block-size": "100%" }}
              >
                {cell.item.label}
              </Command.Item>
            )}
          </VirtualGrid>
        </Command.List>
        <Command.Empty>No cells match.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Selected: {chosen()}</p>
    </div>
  );
}
