// Date Field's prop types (TASK-646). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { DateField } from "./date-field.tsx";

export function Typed() {
  const value = signal("2026-05-01");
  return (
    <>
      <DateField.Root
        type="datetime-local"
        name="startsAt"
        min="2026-01-01T00:00"
        max="2026-12-31T23:59"
        step={60}
        lang="en"
        required
        readOnly
        class="lu-date-field"
      >
        <DateField.Input bind:value={value} aria-label="Starts at" />
        <DateField.Trigger aria-label="Choose start date and time" />
      </DateField.Root>
      {/* @ts-expect-error: type must be a supported temporal input type */}
      <DateField.Root type="text" />
      {/* @ts-expect-error: input type is managed by DateField.Root */}
      <DateField.Input type="date" />
      {/* @ts-expect-error: bind:value expects a string signal */}
      <DateField.Input bind:value={signal(123)} />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
