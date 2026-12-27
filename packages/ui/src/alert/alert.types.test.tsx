// Alert's prop types (TASK-632). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. Never rendered.
import { expect, it } from "vitest";
import { Alert } from "./alert.tsx";

export function Typed() {
  return (
    <>
      <Alert.Root>
        <Alert.Title>Heads up</Alert.Title>
        <Alert.Description>Details.</Alert.Description>
      </Alert.Root>
      <Alert.Root live="polite" class="lu-alert" id="a1" />
      <Alert.Root live="assertive" data-variant="destructive" />
      <Alert.Root live="off" />
      {/* @ts-expect-error: live must be polite, assertive or off */}
      <Alert.Root live="loud" />
    </>
  );
}

it("is checked by the type checker", () => {
  expect(typeof Typed).toBe("function");
});
