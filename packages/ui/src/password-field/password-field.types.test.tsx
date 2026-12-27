// Password Field's prop types (TASK-633). Type-level: `pnpm typecheck` checks the JSX below and
// its `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { PasswordField } from "./password-field.tsx";

export function Typed() {
  const visible = signal(false);
  const value = signal("");
  return (
    <>
      <PasswordField.Root
        name="password"
        bind:visible={visible}
        lang="en"
        required
        readOnly
        class="lu-password-field"
      >
        <PasswordField.Input bind:value={value} autocomplete="current-password" />
        <PasswordField.Toggle showLabel="Show" hideLabel="Hide" />
      </PasswordField.Root>
      {/* @ts-expect-error: bind:visible expects a boolean signal */}
      <PasswordField.Root bind:visible={signal("yes")} />
      {/* @ts-expect-error: input type is managed by PasswordField */}
      <PasswordField.Input type="text" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
