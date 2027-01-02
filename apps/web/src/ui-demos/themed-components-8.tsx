// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { signal } from "lumiose";
import { Empty } from "../../../../packages/ui/themed/empty.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function FilterTasks() {
  const openOnly = signal(false);
  return (
    <div>
      <Button on:click={() => openOnly.update((on) => !on)}>
        {openOnly() ? "Show all tasks" : "Show open tasks"}
      </Button>
      <Empty.Root role="status" style={{ "min-block-size": "7rem" }}>
        {openOnly() ? (
          <Empty.Header>
            <Empty.Title>No open tasks</Empty.Title>
          </Empty.Header>
        ) : (
          "Send invoices (completed)"
        )}
      </Empty.Root>
    </div>
  );
}
