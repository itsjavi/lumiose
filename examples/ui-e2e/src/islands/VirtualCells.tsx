import { editableRows } from "./virtual-rows.ts";
import { VirtualGrid } from "@lumiose/ui/virtualizer";

const ENTRIES = Array.from({ length: 1200 }, (_, i) => ({ id: `e${i + 1}`, label: `#${i + 1}` }));

/**
 * VirtualGrid of fixed-size cells (TASK-565), as a tracker's: the server renders the first cells in
 * a CSS grid with the same columns, and once mounted the island
 * places the same cells. Each cell is a button: the focused one stays rendered.
 */
export function VirtualCells() {
  const { items, edit } = editableRows(ENTRIES);
  return (
    <VirtualGrid
      class="cells"
      aria-label="Entries"
      items={items()}
      onKeyDown={edit}
      itemKey={(entry) => entry.id}
      minItemWidth={96}
      minColumns={2}
      gap={8}
      size={64}
    >
      {(cell) => (
        <button type="button" class="cell">
          {cell.item.label}
        </button>
      )}
    </VirtualGrid>
  );
}
