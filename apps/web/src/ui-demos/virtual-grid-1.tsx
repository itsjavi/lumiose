// Generated from packages/ui/docs/virtual-grid.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { VirtualGrid } from "@lumiose/ui";
import { Button } from "../../../../packages/ui/themed/button.tsx";

const ENTRIES = Array.from({ length: 1200 }, (_, i) => ({ id: `e${i + 1}`, label: `#${i + 1}` }));

export function EntryGrid() {
  let box: HTMLDivElement | undefined;
  return (
    <div
      ref={(el) => (box = el)}
      role="region"
      aria-label="Entries"
      tabindex={0}
      style={{ "inline-size": "100%", "max-block-size": "12rem", overflow: "auto" }}
    >
      <VirtualGrid
        aria-label="Entries"
        style={{
          margin: "0",
          padding: "0",
          "list-style": "none",
        }}
        items={ENTRIES}
        itemKey={(entry) => entry.id}
        minItemWidth={76}
        gap={8}
        size={56}
        scroller={() => box}
      >
        {(cell) => (
          <Button style={{ "inline-size": "100%", "block-size": "56px" }}>{cell.item.label}</Button>
        )}
      </VirtualGrid>
    </div>
  );
}
