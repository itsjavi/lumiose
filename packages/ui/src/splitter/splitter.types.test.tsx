// Type-level checks for Splitter props and bindings (TASK-637).
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Splitter } from "./splitter.tsx";

export function TypedSplitter() {
  const sizes = signal([30, 70]);
  const collapsed = signal(false);
  return (
    <Splitter.Root
      orientation="horizontal"
      bind:sizes={sizes}
      step={5}
      largeStep={15}
      onSizesChange={(next: number[]) => next}
    >
      <Splitter.Panel
        id="sidebar"
        minSize={15}
        maxSize={50}
        collapsible
        collapsedSize={0}
        bind:collapsed={collapsed}
        onCollapsedChange={(state: boolean) => state}
      >
        Sidebar
      </Splitter.Panel>
      <Splitter.ResizeTrigger aria-label="Resize sidebar" />
      <Splitter.Panel id="main" minSize={30}>
        <Splitter.CollapseTrigger panel="sidebar">Toggle</Splitter.CollapseTrigger>
        Main
      </Splitter.Panel>
      {/* @ts-expect-error: orientation must be horizontal or vertical */}
      <Splitter.Root orientation="diagonal" />
      {/* @ts-expect-error: CollapseTrigger requires panel prop */}
      <Splitter.CollapseTrigger />
      {/* @ts-expect-error: bind:collapsed requires a boolean signal */}
      <Splitter.Panel bind:collapsed={sizes} />
      {/* @ts-expect-error: role is managed by ResizeTrigger */}
      <Splitter.ResizeTrigger role="button" />
    </Splitter.Root>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(TypedSplitter).toBeTypeOf("function");
});
