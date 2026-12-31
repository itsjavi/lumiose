import { Autocomplete, Combobox, Command, VirtualGrid, VirtualList } from "@lumiose/ui";
import { onMount, signal } from "lumiose";

interface Entry {
  id: string;
  label: string;
}

const ITEMS: Entry[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `item-${i}`,
  label: `Option ${i}`,
}));

const GRID_ITEMS: Entry[] = ITEMS.slice(0, 200);

const BY_ID = new Map(ITEMS.map((item) => [item.id, item.label]));

const filterList = (source: Entry[], query: string) => {
  const q = query.trim().toLowerCase();
  return q ? source.filter((item) => item.label.toLowerCase().includes(q)) : source;
};

export function VirtualPickersIsland() {
  const ready = signal(false);
  onMount(() => ready.set(true));
  const gridItems = signal(GRID_ITEMS);
  const selected = signal("item-9500");
  const comboQuery = signal("");
  const autoQuery = signal("");
  const cmdQuery = signal("");
  const cmdLast = signal("none");

  const comboItems = () => filterList(ITEMS, comboQuery());
  const autoItems = () => filterList(ITEMS, autoQuery());
  const cmdItems = () => filterList(gridItems(), cmdQuery());

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <section aria-labelledby="vp-combo">
        <h2 id="vp-combo">Combobox + VirtualList (10,000)</h2>
        <Combobox.Root
          class="lu-combobox"
          bind:value={selected}
          filter="none"
          itemToStringLabel={(value) => BY_ID.get(value)}
        >
          <Combobox.Label>Virtualized option</Combobox.Label>
          <Combobox.Input
            placeholder="Search 10,000…"
            on:input={(event: Event) => {
              const target = event.target as HTMLInputElement;
              comboQuery.set(target.value);
            }}
          />
          <Combobox.Trigger aria-label="Toggle options" />
          <Combobox.List>
            <VirtualList items={comboItems()} itemKey={(item) => item.id} size={32} initial={12}>
              {(row) => <Combobox.Item value={row.item.id}>{row.item.label}</Combobox.Item>}
            </VirtualList>
          </Combobox.List>
        </Combobox.Root>
        <p data-testid="combo-value">selected={selected()}</p>
      </section>

      <form aria-label="Grid pickers" data-ready={ready() ? "" : undefined}>
        <button
          type="button"
          class="lu-button"
          onClick={() => gridItems.set(GRID_ITEMS.slice(100))}
        >
          Last 100
        </button>
        <Combobox.Root class="lu-combobox" name="choice" filter="none">
          <Combobox.Label>Grid option</Combobox.Label>
          <Combobox.Input />
          <Combobox.List>
            <VirtualGrid
              items={gridItems()}
              itemKey={(item) => item.id}
              columns={4}
              size={40}
              initial={16}
            >
              {(cell) => <Combobox.Item value={cell.item.id}>{cell.item.label}</Combobox.Item>}
            </VirtualGrid>
          </Combobox.List>
        </Combobox.Root>

        <section aria-labelledby="vp-cmd">
          <h2 id="vp-cmd">Command + VirtualGrid (4 columns)</h2>
          <Command.Root
            class="lu-command"
            filter="none"
            bind:value={cmdQuery}
            onSelect={(value) => cmdLast.set(value)}
          >
            <Command.Input placeholder="Filter grid…" aria-label="Filter grid commands" />
            <Command.List aria-label="Grid commands">
              <VirtualGrid
                items={cmdItems()}
                itemKey={(item) => item.id}
                columns={4}
                size={40}
                measure
                initial={16}
              >
                {(cell) => (
                  <Command.Item
                    value={cell.item.id}
                    style={{
                      "inline-size": "100%",
                      "block-size": "100%",
                      padding: "0.375rem",
                      "justify-content": "center",
                      "text-align": "center",
                    }}
                  >
                    {cell.item.label}
                  </Command.Item>
                )}
              </VirtualGrid>
            </Command.List>
            <Command.Empty>No matches.</Command.Empty>
          </Command.Root>
          <p data-testid="cmd-last">last={cmdLast()}</p>
        </section>

        <input type="hidden" name="command" value={cmdLast()} />
      </form>

      <section aria-labelledby="vp-auto">
        <h2 id="vp-auto">Autocomplete + VirtualList (10,000)</h2>
        <Autocomplete.Root class="lu-combobox" mode="none" bind:value={autoQuery}>
          <Autocomplete.Label>Virtualized search</Autocomplete.Label>
          <Autocomplete.Input placeholder="Type to filter…" />
          <Autocomplete.List>
            <VirtualList items={autoItems()} itemKey={(item) => item.id} size={32} initial={12}>
              {(row) => <Autocomplete.Item value={row.item.id}>{row.item.label}</Autocomplete.Item>}
            </VirtualList>
          </Autocomplete.List>
        </Autocomplete.Root>
      </section>
    </div>
  );
}
