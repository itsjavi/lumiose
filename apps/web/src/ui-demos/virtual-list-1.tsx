// Generated from packages/ui/docs/virtual-list.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { VirtualList, type Virtualizer } from "@lumiose/ui";
import { Button } from "../../../../packages/ui/themed/button.tsx";

const PEOPLE = Array.from({ length: 1000 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `Person ${i + 1}`,
}));

export function PeopleList() {
  let box: HTMLDivElement | undefined;
  let list: Virtualizer | undefined;
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "100%" }}>
      <Button
        style={{ "justify-self": "start" }}
        onClick={() => list?.scrollToIndex(499, { align: "start" })}
      >
        Go to person 500
      </Button>
      <div
        ref={(el) => (box = el)}
        role="region"
        aria-label="People"
        tabindex={0}
        style={{
          "max-block-size": "9.5rem",
          overflow: "auto",
          border: "1px solid var(--lu-border, currentColor)",
          padding: "0 0.75rem",
        }}
      >
        <VirtualList
          aria-label="People"
          style={{ margin: "0", padding: "0", "list-style": "none" }}
          items={PEOPLE}
          itemKey={(person) => person.id}
          size={36}
          initial={20}
          scroller={() => box}
          virtualizer={(v) => (list = v)}
        >
          {(row) => (
            <span style={{ display: "flex", "align-items": "center", "block-size": "36px" }}>
              {row.index + 1}. {row.item.name}
            </span>
          )}
        </VirtualList>
      </div>
    </div>
  );
}
