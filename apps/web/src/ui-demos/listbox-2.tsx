// Generated from packages/ui/docs/listbox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { signal } from "lumiose";
import { Listbox } from "../../../../packages/ui/themed/listbox.tsx";

export function Destination() {
  const city = signal("Lisbon");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Listbox.Root name="city" bind:value={city}>
        <Listbox.Label>Destination</Listbox.Label>
        <Listbox.List>
          <Listbox.Group>
            <Listbox.GroupLabel>Portugal</Listbox.GroupLabel>
            <Listbox.Item value="Lisbon">Lisbon</Listbox.Item>
            <Listbox.Item value="Porto">Porto</Listbox.Item>
          </Listbox.Group>
          <Listbox.Group>
            <Listbox.GroupLabel>Spain</Listbox.GroupLabel>
            <Listbox.Item value="Madrid">Madrid</Listbox.Item>
            <Listbox.Item value="Seville">Seville</Listbox.Item>
          </Listbox.Group>
        </Listbox.List>
      </Listbox.Root>
      <p>Travelling to {city()}</p>
    </div>
  );
}
