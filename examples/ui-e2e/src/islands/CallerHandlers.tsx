import { Dialog, Input, Select, Switch, Tabs } from "@lumiose/ui";
import { signal } from "lumiose";

/**
 * Parts given a caller's native handler next to their own callback (TASK-652): each event logs
 * the caller's handler and then the component's callback, once each.
 */
export function CallerHandlers() {
  const log = signal<string[]>([]);
  const add = (entry: string) => log.update((entries) => [...entries, entry]);
  return (
    <section>
      <Input
        aria-label="Name"
        class="lu-input"
        on:input={() => add("on:input")}
        onValueChange={(value) => add(`onValueChange ${value}`)}
      />
      <Switch.Root
        aria-label="Wi-Fi"
        class="lu-switch"
        on:change={() => add("on:change")}
        onCheckedChange={(checked) => add(`onCheckedChange ${checked}`)}
      />
      <Select.Root
        aria-label="Plan"
        class="lu-select"
        on:change={() => add("on:change")}
        onValueChange={(value) => add(`onValueChange ${value}`)}
      >
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Item value="free">Free</Select.Item>
        <Select.Item value="pro">Pro</Select.Item>
      </Select.Root>
      <Dialog.Root onOpenChange={(open) => add(`onOpenChange ${open}`)}>
        <Dialog.Trigger class="lu-button">Open dialog</Dialog.Trigger>
        <Dialog.Popup class="lu-dialog" on:toggle={() => add("on:toggle")}>
          <Dialog.Title>Hello</Dialog.Title>
          <Dialog.Close class="lu-button">Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Root>
      <Tabs.Root
        class="lu-tabs"
        defaultValue="one"
        on:valuechange={() => add("on:valuechange")}
        onValueChange={(value) => add(`onValueChange ${value}`)}
      >
        <Tabs.List aria-label="Sections">
          <Tabs.Tab value="one">One</Tabs.Tab>
          <Tabs.Tab value="two">Two</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="one">First</Tabs.Panel>
        <Tabs.Panel value="two">Second</Tabs.Panel>
      </Tabs.Root>
      <button type="button" class="lu-button" onClick={() => add("ping")}>
        Ping
      </button>
      <button type="button" class="lu-button" onClick={() => log.set([])}>
        Clear log
      </button>
      <output data-testid="log">{log().join("\n")}</output>
    </section>
  );
}
