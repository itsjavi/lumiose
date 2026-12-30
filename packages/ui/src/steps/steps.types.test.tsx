// Steps' prop types (TASK-650). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Steps } from "./steps.tsx";

export function Typed() {
  const step = signal(0);
  return (
    <>
      <Steps.Root
        bind:step={step}
        count={3}
        linear
        orientation="horizontal"
        lang="en"
        onStepComplete={() => {}}
        class="lu-steps"
      >
        <Steps.List aria-label="Checkout">
          <Steps.Item index={0}>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Account</Steps.Title>
              <Steps.Description>Profile info</Steps.Description>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Link href="/shipping" disabled={false}>
              <Steps.Indicator>2</Steps.Indicator>
              <Steps.Title>Shipping</Steps.Title>
            </Steps.Link>
          </Steps.Item>
        </Steps.List>
        <Steps.Content index={0}>Step 1</Steps.Content>
        <Steps.Content>Step 2</Steps.Content>
        <Steps.CompletedContent>Done</Steps.CompletedContent>
        <Steps.PrevTrigger>Back</Steps.PrevTrigger>
        <Steps.NextTrigger>Next</Steps.NextTrigger>
      </Steps.Root>

      <Steps.Root
        defaultStep={1}
        orientation="vertical"
        onStepChange={(next) => {
          const n: number = next;
          return n;
        }}
      >
        <Steps.List>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Nested</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
            <Steps.Content>Nested content</Steps.Content>
          </Steps.Item>
        </Steps.List>
      </Steps.Root>

      {/* @ts-expect-error: bind:step expects a number signal */}
      <Steps.Root bind:step={signal("0")} />
      {/* @ts-expect-error: invalid orientation */}
      <Steps.Root orientation="diagonal" />
      {/* @ts-expect-error: index expects a number */}
      <Steps.Item index="0" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
