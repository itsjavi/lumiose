// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { ButtonGroup } from "../../../../packages/ui/themed/button-group.tsx";

export function TimeRange() {
  return (
    <ButtonGroup aria-label="Time range">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
