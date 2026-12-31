// Generated from packages/ui/docs/combobox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Combobox } from "../../../../packages/ui/themed/combobox.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function CityField() {
  return (
    <form method="post">
      <Combobox.Root name="city" defaultValue="lis" required>
        <Combobox.Label>City</Combobox.Label>
        <Combobox.Input placeholder="Search cities" />
        <Combobox.Clear aria-label="Clear city" />
        <Combobox.Trigger aria-label="Show cities" />
        <Combobox.Popup>
          <Combobox.List>
            <Combobox.Item value="ber">Berlin</Combobox.Item>
            <Combobox.Item value="lis">Lisbon</Combobox.Item>
            <Combobox.Item value="mad">Madrid</Combobox.Item>
          </Combobox.List>
          <Combobox.Empty>No city matches.</Combobox.Empty>
        </Combobox.Popup>
      </Combobox.Root>
      <Button type="submit">Save</Button>
    </form>
  );
}
