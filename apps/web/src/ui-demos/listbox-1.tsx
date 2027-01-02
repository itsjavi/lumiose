// Generated from packages/ui/docs/listbox.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Listbox } from "../../../../packages/ui/themed/listbox.tsx";

export function ProjectLabels() {
  return (
    <Listbox.Root multiple name="labels" defaultValue={["bug", "docs"]}>
      <Listbox.Label>Project labels</Listbox.Label>
      <Listbox.List>
        <Listbox.Item value="bug">Bug</Listbox.Item>
        <Listbox.Item value="design">Design</Listbox.Item>
        <Listbox.Item value="docs">Documentation</Listbox.Item>
        <Listbox.Item value="feature">Feature</Listbox.Item>
        <Listbox.Item value="support" disabled>
          Support
        </Listbox.Item>
      </Listbox.List>
    </Listbox.Root>
  );
}
