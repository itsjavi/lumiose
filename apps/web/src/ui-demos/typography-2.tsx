// Generated from packages/ui/docs/typography.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Card } from "../../../../packages/ui/themed/card.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Switch } from "../../../../packages/ui/themed/switch.tsx";

export function BuildNotifications() {
  return (
    <Card.Root
      style={{
        "--lu-font-body": "system-ui, sans-serif",
        "--lu-font-heading": "Georgia, serif",
      }}
    >
      <Card.Header>
        <Card.Title>Build notifications</Card.Title>
        <Card.Description>
          Branch <code class="lu-code">main</code>
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form>
          <Label>
            <Switch.Root name="builds" defaultChecked />
            Email me when a build fails
          </Label>
        </form>
      </Card.Content>
    </Card.Root>
  );
}
