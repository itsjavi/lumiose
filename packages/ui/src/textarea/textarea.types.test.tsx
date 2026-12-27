// Type-level tests for Textarea (TASK-629): `pnpm typecheck` verifies the JSX and its
// `@ts-expect-error` lines; the runtime test keeps Vitest happy.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Textarea } from "./textarea.tsx";

export function Typed() {
  const bio = signal("");
  const count = signal(0);
  return (
    <>
      <Field.Root name="bio">
        <Field.Label>Bio</Field.Label>
        <Textarea
          autoResize
          bind:value={bio}
          rows={3}
          cols={40}
          required
          minlength={2}
          maxlength={200}
          placeholder="Write something"
          wrap="soft"
          class="lu-textarea"
        />
      </Field.Root>
      <Textarea
        value={bio()}
        onValueChange={(next: string) => bio.set(next)}
        defaultValue="Initial"
      />
      {/* @ts-expect-error: bind:value takes a string signal */}
      <Textarea bind:value={count} />
      {/* @ts-expect-error: autoResize is a boolean */}
      <Textarea autoResize="yes" />
      {/* @ts-expect-error: value is a string, not a number */}
      <Textarea value={42} />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
