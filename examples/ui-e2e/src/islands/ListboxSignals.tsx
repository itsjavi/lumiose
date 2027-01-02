import { signal } from "lumiose";
import { Listbox } from "../../../../packages/ui/themed/listbox.tsx";

export function ListboxSignals() {
  const days = signal(["Friday"]);
  return (
    <div>
      <Listbox.Root multiple name="days" bind:value={days}>
        <Listbox.Label>Office days</Listbox.Label>
        <Listbox.List>
          <Listbox.Item value="Monday">Monday</Listbox.Item>
          <Listbox.Item value="Wednesday">Wednesday</Listbox.Item>
          <Listbox.Item value="Friday">Friday</Listbox.Item>
        </Listbox.List>
      </Listbox.Root>
      <p>
        <output>{days().join(", ")}</output>
      </p>
      <button class="lu-button" type="button" on:click={() => days.set(["Wednesday"])}>
        Midweek only
      </button>
    </div>
  );
}
