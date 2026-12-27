import { Splitter } from "@lumiose/ui";
import { signal } from "lumiose";

export function SplitterSignals() {
  const sizes = signal([30, 70]);
  const collapsed = signal(false);

  return (
    <section>
      <output data-testid="splitter-state">
        sizes:{" "}
        {sizes()
          .map((v) => Math.round(v))
          .join(",")}
        , collapsed: {String(collapsed())}
      </output>
      <button
        type="button"
        class="lu-button"
        data-testid="set-splitter"
        onClick={() => {
          collapsed.set(false);
          sizes.set([45, 55]);
        }}
      >
        Set signals
      </button>
      <Splitter.Root bind:sizes={sizes} class="lu-splitter" style="block-size: 12rem;">
        <Splitter.Panel
          id="i-side"
          minSize={15}
          maxSize={60}
          collapsible
          bind:collapsed={collapsed}
        >
          <p>Island sidebar</p>
        </Splitter.Panel>
        <Splitter.ResizeTrigger aria-label="Resize island sidebar" />
        <Splitter.Panel id="i-main" minSize={30}>
          <Splitter.CollapseTrigger panel="i-side" aria-label="Toggle island sidebar" />
          <p>Island main</p>
        </Splitter.Panel>
      </Splitter.Root>
    </section>
  );
}
