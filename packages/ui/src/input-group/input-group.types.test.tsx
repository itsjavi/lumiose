// Input Group's prop types (TASK-630). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { expect, it } from "vitest";
import { Button } from "../button/button.tsx";
import { Input } from "../input/input.tsx";
import { InputGroup, type InputGroupAddonAlign } from "./input-group.tsx";

export function Typed() {
  const align: InputGroupAddonAlign = "block-end";
  return (
    <>
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon align="inline-start">$</InputGroup.Addon>
        <Input aria-label="Price" />
        <InputGroup.Addon align="inline-end">USD</InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        <InputGroup.Addon align="block-start">Header</InputGroup.Addon>
        <textarea aria-label="Message" />
        <InputGroup.Addon align={align}>
          <Button>Send</Button>
        </InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        {/* @ts-expect-error: align must be one of the four logical edges */}
        <InputGroup.Addon align="left">$</InputGroup.Addon>
      </InputGroup.Root>
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
