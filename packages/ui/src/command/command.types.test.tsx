import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Command, type CommandFilterItem } from "./command.tsx";

const filter = (item: CommandFilterItem, q: string) => item.label.includes(q);

export function Typed() {
  const query = signal("");
  const open = signal(false);
  return (
    <>
      <Command.Root bind:value={query} bind:open={open} filter={filter} loopFocus={false}>
        <Command.Trigger>Actions</Command.Trigger>
        <Command.Popup side="bottom" align="start" sideOffset={4}>
          <Command.Input placeholder="Search…" />
          <Command.List>
            <Command.Group>
              <Command.GroupLabel>General</Command.GroupLabel>
              <Command.Item value="new" keywords={["create"]} closeOnClick={false}>
                New<Command.Shortcut>⌘N</Command.Shortcut>
              </Command.Item>
              <Command.LinkItem href="/docs" closeOnClick={false}>
                Docs
              </Command.LinkItem>
            </Command.Group>
            <Command.Separator />
            <Command.Status>2 items</Command.Status>
          </Command.List>
          <Command.Empty>No results.</Command.Empty>
        </Command.Popup>
      </Command.Root>
      {/* @ts-expect-error: Command.Root uses loopFocus */}
      <Command.Root loop={false} />
      {/* @ts-expect-error: Command.Item uses closeOnClick */}
      <Command.Item value="stay" closeOnSelect={false} />
      {/* @ts-expect-error: Command.LinkItem uses closeOnClick */}
      <Command.LinkItem href="/docs" closeOnSelect={false} />
      {/* @ts-expect-error: Command.Item requires value */}
      <Command.Item>Missing value</Command.Item>
      {/* @ts-expect-error: bind:value takes a string signal */}
      <Command.Root bind:value={open} />
      {/* @ts-expect-error: bind:open takes a boolean signal */}
      <Command.Root bind:open={query} />
      {/* @ts-expect-error: input type is fixed to text */}
      <Command.Input type="search" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
