// Clipboard's prop types (TASK-644). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { Clipboard } from "./clipboard.tsx";

export function Typed() {
  const value = signal("npm install lumiose");
  return (
    <>
      <Clipboard.Root
        id="install"
        bind:value={value}
        timeout={2500}
        lang="en"
        onStatusChange={(details) => {
          const ok: boolean = details.copied;
          const err: boolean = details.failed;
          return ok || err;
        }}
        class="lu-clipboard"
      >
        <Clipboard.Label>Install</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Input placeholder="Command" />
          <Clipboard.Trigger />
        </Clipboard.Control>
        <Clipboard.Value>{(text) => text.toUpperCase()}</Clipboard.Value>
        <Clipboard.Status />
      </Clipboard.Root>

      <Clipboard.Root target="snippet-1">
        <Clipboard.Trigger>
          <Clipboard.Indicator copied="Copied" failed="Failed">
            Copy
          </Clipboard.Indicator>
        </Clipboard.Trigger>
      </Clipboard.Root>

      {/* @ts-expect-error: bind:value expects a string signal */}
      <Clipboard.Root bind:value={signal(123)} />
      {/* @ts-expect-error: input type is managed by Clipboard */}
      <Clipboard.Input type="password" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
