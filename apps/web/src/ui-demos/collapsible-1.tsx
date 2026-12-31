// Generated from packages/ui/docs/collapsible.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Collapsible } from "../../../../packages/ui/themed/collapsible.tsx";

export function RecoveryKeys() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>Recovery keys</Collapsible.Trigger>
      <Collapsible.Panel>
        <p>Store these keys somewhere safe. Each one lets you back in once.</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
