import {
  Accordion,
  Alert,
  Breadcrumb,
  Button,
  Clipboard,
  Dialog,
  Menu,
  NumberField,
  Pagination,
  Toggle,
  Tooltip,
} from "@lumiose/ui";
import { effect, signal } from "lumiose";

function Link(props: JSX.IntrinsicElements["a"]) {
  return <a {...props} href="/tooltip" />;
}

function DesignButton(props: JSX.IntrinsicElements["button"]) {
  return <button {...props} data-design="" />;
}

export function Composition() {
  const presses = signal(0);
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
      <section>
        <form id="example-form" action="/composition">
          <Button type="submit" name="action" value="save" render={DesignButton}>
            Save
          </Button>
          <Button disabled render={DesignButton}>
            Unavailable
          </Button>
        </form>
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link render={Link}>Router</Breadcrumb.Link>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
        <Dialog.Root>
          <Dialog.Trigger nativeButton={false} render={(p) => <div {...p} />}>
            Open panel
          </Dialog.Trigger>
          <Dialog.Popup class="lu-dialog">
            <Dialog.Title>Panel</Dialog.Title>
            <Dialog.Close render={DesignButton}>Close panel</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Root>
        <Button
          nativeButton={false}
          render={(p) => <a {...p} href="#wrong" />}
          onClick={() => presses.update((n) => n + 1)}
        >
          Count
        </Button>
        <Button
          nativeButton={false}
          disabled
          render={(p) => <div {...p} />}
          onClick={() => presses.set(-1)}
        >
          Blocked
        </Button>
        <Alert.Root render="section">
          <Alert.Title render="h5">Invitation</Alert.Title>
          <Clipboard.Root value="Welcome">
            <Clipboard.Value render="strong" />
            <Clipboard.Trigger aria-label="Copy invitation" render={DesignButton}>
              <Clipboard.Indicator render="i">Copy</Clipboard.Indicator>
            </Clipboard.Trigger>
          </Clipboard.Root>
        </Alert.Root>
        <Pagination.Root>
          <Pagination.Previous render={DesignButton} />
          <Pagination.Ellipsis render="small" />
        </Pagination.Root>
        <output>{presses()}</output>
        <NumberField.Root defaultValue={1} min={0} max={2} class="lu-number-field">
          <NumberField.Group>
            <NumberField.Input aria-label="Quantity" />
            <NumberField.Increment nativeButton={false} render={(p) => <div {...p} />}>
              +
            </NumberField.Increment>
          </NumberField.Group>
        </NumberField.Root>
      </section>
    </div>
  );
}
