// Prop types for AngleSlider (TASK-647). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. The JSX is never rendered.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { AngleSlider } from "./angle-slider.tsx";

export function TypedAngleSlider() {
  const angle = signal(45);
  const str = signal("45");
  return (
    <>
      <AngleSlider.Root
        bind:value={angle}
        onValueCommitted={(next: number) => next}
        step={5}
        largeStep={30}
        disabled={false}
        readOnly={false}
        required
        name="rotation"
        form="settings"
        id="rotation-angle"
        format={{ style: "unit", unit: "degree", unitDisplay: "narrow" }}
        locale="en-US"
        class="lu-angle-slider"
      >
        <AngleSlider.Label>Rotation</AngleSlider.Label>
        <AngleSlider.Value>{(text, val) => `${text} (${val})`}</AngleSlider.Value>
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.MarkerGroup>
            <AngleSlider.Marker value={0} />
            <AngleSlider.Marker value={90} />
          </AngleSlider.MarkerGroup>
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>

      {/* @ts-expect-error: bind:value takes a numeric Signal */}
      <AngleSlider.Root bind:value={str} />

      {/* @ts-expect-error: value must be a number */}
      <AngleSlider.Root value="90" />

      {/* @ts-expect-error: Marker requires numeric value */}
      <AngleSlider.Marker />

      {/* @ts-expect-error: Input type is owned by AngleSlider.Input */}
      <AngleSlider.Input type="range" />

      {/* @ts-expect-error: Thumb role is owned by AngleSlider.Thumb */}
      <AngleSlider.Thumb role="button" />
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(TypedAngleSlider).toBeTypeOf("function");
});
