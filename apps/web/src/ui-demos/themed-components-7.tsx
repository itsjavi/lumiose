// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Empty } from "../../../../packages/ui/themed/empty.tsx";

export function EmptyCalendar() {
  return (
    <Empty.Root>
      <Empty.Header>
        <Empty.Media>
          <time datetime="2027-01-08">Friday, 8 January</time>
        </Empty.Media>
        <Empty.Title render="h2">No meetings</Empty.Title>
      </Empty.Header>
    </Empty.Root>
  );
}
