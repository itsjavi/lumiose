// Spinner's prop types (TASK-632). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. Never rendered.
import { expect, it } from "vitest";
import { Spinner } from "./spinner.tsx";

export function Typed() {
  return (
    <>
      <Spinner />
      <Spinner label="Loading results" class="lu-spinner" data-size="lg" lang="es" />
      <Spinner label="" aria-hidden="true" />
      {/* @ts-expect-error: Spinner takes no children */}
      <Spinner>Loading</Spinner>
      {/* @ts-expect-error: label must be a string */}
      <Spinner label={42} />
    </>
  );
}

it("is checked by the type checker", () => {
  expect(typeof Typed).toBe("function");
});
