// Editable's prop types (TASK-648). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Editable } from "./editable.tsx";

export function Typed() {
  const value = signal("Project roadmap");
  const editing = signal(false);
  return (
    <>
      <Editable.Root
        id="title"
        name="title"
        bind:value={value}
        bind:editing={editing}
        activationMode="click"
        submitMode="both"
        selectOnFocus
        autoResize
        placeholder="Untitled"
        maxLength={120}
        required
        lang="en"
        onValueCommitted={(next) => {
          const text: string = next;
          return text;
        }}
        onValueRevert={(prev) => {
          const text: string = prev;
          return text;
        }}
        class="lu-editable"
      >
        <Editable.Label>Title</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input autocomplete="off" />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>

      <Editable.Root
        defaultValue="Notes"
        defaultEditing
        onEditingChange={(next) => editing.set(next)}
        activationMode="dblclick"
        submitMode="enter"
      >
        <Editable.Area>
          <Editable.Preview />
          <Editable.Textarea rows={3} />
        </Editable.Area>
      </Editable.Root>

      {/* @ts-expect-error: Editable.Root uses onEditingChange */}
      <Editable.Root onEditChange={() => {}} />
      {/* @ts-expect-error: Editable.Root uses onValueCommitted */}
      <Editable.Root onValueCommit={() => {}} />
      {/* @ts-expect-error: bind:value expects a string signal */}
      <Editable.Root bind:value={signal(123)} />
      {/* @ts-expect-error: bind:editing expects a boolean signal */}
      <Editable.Root bind:editing={signal("yes")} />
      {/* @ts-expect-error: invalid activationMode */}
      <Editable.Root activationMode="hover" />
      {/* @ts-expect-error: invalid submitMode */}
      <Editable.Root submitMode="click" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
