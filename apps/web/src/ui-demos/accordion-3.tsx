// Generated from packages/ui/docs/accordion.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Accordion } from "../../../../packages/ui/themed/accordion.tsx";

export function DeliveryHeading() {
  return (
    <Accordion.Root defaultValue={["delivery"]}>
      <Accordion.Item value="delivery">
        <Accordion.Header render="h2">
          <Accordion.Trigger>Delivery options</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>Choose pickup or home delivery at checkout.</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  );
}
