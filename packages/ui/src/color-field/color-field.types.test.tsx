// Color Field's prop types (TASK-645). Type-level: `pnpm typecheck` checks the JSX below and
// its `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { ColorField } from "./color-field.tsx";

export function Typed() {
  const color = signal("#2563eb");
  return (
    <>
      <ColorField.Root
        name="accent"
        bind:value={color}
        onValueCommitted={(next: string) => void next}
        presets={["#000000", "#2563eb"]}
        alpha
        colorspace="display-p3"
        lang="en"
        required
        class="lu-color-field"
      >
        <ColorField.Trigger>
          <ColorField.Swatch />
          <ColorField.Value />
        </ColorField.Trigger>
      </ColorField.Root>
      <ColorField.Root defaultValue="#f5a300">
        <ColorField.Trigger />
        <ColorField.Value>{(value) => value.toUpperCase()}</ColorField.Value>
      </ColorField.Root>
      {/* @ts-expect-error: bind:value expects a string signal */}
      <ColorField.Root bind:value={signal(42)} />
      {/* @ts-expect-error: colorspace only accepts limited-srgb or display-p3 */}
      <ColorField.Root colorspace="srgb" />
      {/* @ts-expect-error: Swatch accepts no children */}
      <ColorField.Swatch>invalid</ColorField.Swatch>
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
