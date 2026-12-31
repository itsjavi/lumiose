// Generated from packages/ui/docs/combobox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Combobox } from "../../../../packages/ui/themed/combobox.tsx";
import { VirtualList } from "@lumiose/ui";
import { signal } from "lumiose";

const CITIES = Array.from({ length: 10_000 }, (_, i) => ({
  value: `city-${i}`,
  label: `City #${i + 1}`,
}));
const CITY_LABELS = new Map(CITIES.map((city) => [city.value, city.label]));

export function VirtualCityPicker() {
  const value = signal("city-4999");
  const query = signal("");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? CITIES.filter((c) => c.label.toLowerCase().includes(q)) : CITIES;
  };
  return (
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "18rem" }}>
      <Combobox.Root
        bind:value={value}
        filter="none"
        itemToStringLabel={(id) => CITY_LABELS.get(id)}
      >
        <Combobox.Label>City (10,000 items)</Combobox.Label>
        <Combobox.Input
          placeholder="Search cities…"
          on:input={(event: Event) => query.set((event.target as HTMLInputElement).value)}
        />
        <Combobox.Trigger aria-label="Toggle cities" />
        <Combobox.List>
          <VirtualList items={filtered()} itemKey={(item) => item.value} size={32} initial={12}>
            {(row) => <Combobox.Item value={row.item.value}>{row.item.label}</Combobox.Item>}
          </VirtualList>
        </Combobox.List>
      </Combobox.Root>
      <p style={{ margin: 0 }}>
        Selected: {value() ? (CITY_LABELS.get(value()) ?? value()) : "none"}
      </p>
    </div>
  );
}
