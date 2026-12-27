// Generated from packages/ui/docs/command.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command, VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const SHADES = Array.from({ length: 120 }, (_, i) => {
  const pct = Math.round((i / 119) * 100);
  return { id: `gray-${pct}-${i}`, label: `G${i + 1}`, tone: `${pct}%` };
});

export function VirtualSwatchGrid() {
  const query = signal("");
  const chosen = signal("none");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q
      ? SHADES.filter((s) => s.label.toLowerCase().includes(q) || s.tone.includes(q))
      : SHADES;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => chosen.set(v)}
      >
        <Command.Input placeholder="Filter swatches…" aria-label="Filter swatches" />
        <Command.List aria-label="Grey swatches">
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
        <Command.Empty>No swatches match.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Selected swatch: {chosen()}</p>
    </div>
  );
}
