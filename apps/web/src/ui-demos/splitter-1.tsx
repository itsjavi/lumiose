// Generated from packages/ui/docs/splitter.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Splitter } from "../../../../packages/ui/themed/splitter.tsx";

export function WorkspaceSplitter() {
  return (
    <Splitter.Root defaultSizes={[32, 68]} style="min-block-size: 10rem;">
      <Splitter.Panel id="workspace-sidebar" minSize={18} maxSize={50} collapsible>
        <p>Sidebar</p>
      </Splitter.Panel>
      <Splitter.ResizeTrigger aria-label="Resize sidebar" />
      <Splitter.Panel id="workspace-main" minSize={30}>
        <Splitter.CollapseTrigger panel="workspace-sidebar" aria-label="Toggle sidebar" />
        <p>Main content</p>
      </Splitter.Panel>
    </Splitter.Root>
  );
}
