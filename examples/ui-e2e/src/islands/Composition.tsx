import { Accordion, Dialog, Menu, Toggle, Tooltip } from "@lumiose/ui";
import { effect, signal } from "lumiose";

function Link(props: JSX.IntrinsicElements["a"]) {
  return <a {...props} href="/tooltip" />;
}

export function Composition() {
  const ready = signal(false);
  effect(() => ready.set(true));
  return (
    <div class="grid" data-ready={ready() ? "" : undefined}>
      <section>
        <Accordion.Root class="lu-accordion">
          <Accordion.Item value="a">
            <Accordion.Header render="h4" aria-level={5}>
              <Accordion.Trigger>Shipping</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel render="section">Free</Accordion.Panel>
          </Accordion.Item>
        </Accordion.Root>
        <Tooltip.Root>
          <Tooltip.Trigger render="a" href="/menu" delay={0}>
            Menu guide
          </Tooltip.Trigger>
          <Tooltip.Popup class="lu-tooltip">Read the guide</Tooltip.Popup>
        </Tooltip.Root>
        <Tooltip.Root>
          <Tooltip.Trigger render={(p) => <Link {...p} />} delay={0}>
            Router guide
          </Tooltip.Trigger>
          <Tooltip.Popup class="lu-tooltip">Follow the link</Tooltip.Popup>
        </Tooltip.Root>
      </section>
      <section>
        <Menu.Root>
          <Tooltip.Root>
            <Tooltip.Trigger render={(p) => <Menu.Trigger {...p} />} class="lu-button" delay={0}>
              Commands
            </Tooltip.Trigger>
            <Tooltip.Popup class="lu-tooltip">Show commands</Tooltip.Popup>
          </Tooltip.Root>
          <Menu.Popup class="lu-menu">
            <Menu.Item>Print</Menu.Item>
          </Menu.Popup>
        </Menu.Root>
        <Dialog.Root>
          <Tooltip.Root>
            <Tooltip.Trigger render={(p) => <Dialog.Trigger {...p} />} class="lu-button" delay={0}>
              Settings
            </Tooltip.Trigger>
            <Tooltip.Popup class="lu-tooltip">Open settings</Tooltip.Popup>
          </Tooltip.Root>
          <Dialog.Popup class="lu-dialog">
            <Dialog.Title id="settings-title" render={(p) => <h3 {...p} />}>
              Preferences
            </Dialog.Title>
            <Dialog.Close>Dismiss</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Root>
        <Tooltip.Root>
          <Tooltip.Trigger render={(p) => <Toggle {...p} />} class="lu-toggle" delay={0}>
            Bold
          </Tooltip.Trigger>
          <Tooltip.Popup class="lu-tooltip">Make bold</Tooltip.Popup>
        </Tooltip.Root>
      </section>
    </div>
  );
}
