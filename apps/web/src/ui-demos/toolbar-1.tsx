// Generated from packages/ui/docs/toolbar.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Toolbar } from "../../../../packages/ui/themed/toolbar.tsx";
import { Toggle } from "../../../../packages/ui/themed/toggle.tsx";
import { ToggleGroup } from "../../../../packages/ui/themed/toggle-group.tsx";

export function FormattingToolbar() {
  return (
    <Toolbar.Root aria-label="Formatting">
      <ToggleGroup aria-label="Text style" multiple>
        <Toggle value="bold">Bold</Toggle>
        <Toggle value="italic">Italic</Toggle>
      </ToggleGroup>
      <Toolbar.Separator />
      <Toolbar.Button>Undo</Toolbar.Button>
      <Toolbar.Button disabled>Redo</Toolbar.Button>
      <Toolbar.Link href="/help">Help</Toolbar.Link>
    </Toolbar.Root>
  );
}
