// Generated from packages/ui/docs/splitter.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Splitter } from "@lumiose/ui";
import { signal } from "lumiose";

export function ResizeSidebar() {
  const sizes = signal([40, 60]);
  const width = () => sizes()[0]!;
  function resize(by: number) {
    const next = Math.max(25, Math.min(60, width() + by));
    sizes.set([next, 100 - next]);
  }

  return (
    <>
      <Splitter.Root bind:sizes={sizes} class="lu-splitter">
        <Splitter.Panel role="group" aria-label="Sidebar" minSize={25} maxSize={60}>
          Sidebar
        </Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel>Main content</Splitter.Panel>
      </Splitter.Root>
      <button type="button" class="lu-button" disabled={width() <= 25} onClick={() => resize(-1)}>
        Narrow sidebar
      </button>
      <button type="button" class="lu-button" disabled={width() >= 60} onClick={() => resize(1)}>
        Widen sidebar
      </button>
    </>
  );
}
