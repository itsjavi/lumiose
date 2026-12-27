// Generated from packages/ui/docs/combobox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Combobox, VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const TOKENS = Array.from({ length: 240 }, (_, i) => ({
  value: `tok-${i + 1}`,
  label: `T${String(i + 1).padStart(3, "0")}`,
}));
const TOKEN_LABELS = new Map(TOKENS.map((token) => [token.value, token.label]));

export function VirtualTokenGridPicker() {
  const value = signal("tok-42");
  const query = signal("");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? TOKENS.filter((t) => t.label.toLowerCase().includes(q)) : TOKENS;
  };
  return (
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "18rem" }}>
      <Combobox.Root
        class="lu-combobox"
        bind:value={value}
        filter="none"
        getItemLabel={(id) => TOKEN_LABELS.get(id)}
      >
        <Combobox.Label>Token (virtualized grid)</Combobox.Label>
        <Combobox.Input
          placeholder="Search 240 tokens…"
          on:input={(event: Event) => query.set((event.target as HTMLInputElement).value)}
        />
        <Combobox.Trigger aria-label="Toggle token grid" />
        <Combobox.List>
          <VirtualGrid
            items={filtered()}
            itemKey={(item) => item.value}
            columns={4}
            size={36}
            gap={4}
            initial={16}
          >
            {(cell) => (
              <Combobox.Item
                value={cell.item.value}
                label={cell.item.label}
                style={{ "justify-content": "center", "inline-size": "100%", "block-size": "100%" }}
              >
                {cell.item.label}
              </Combobox.Item>
            )}
          </VirtualGrid>
        </Combobox.List>
      </Combobox.Root>
      <p style={{ margin: 0 }}>
        Selected: {value() ? (TOKEN_LABELS.get(value()) ?? value()) : "none"}
      </p>
    </div>
  );
}
