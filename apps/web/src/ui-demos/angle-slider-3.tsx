// Generated from packages/ui/docs/angle-slider.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { AngleSlider } from "../../../../packages/ui/themed/angle-slider.tsx";
import { Field } from "../../../../packages/ui/themed/field.tsx";

export function GradientAnglePicker() {
  return (
    <Field.Root name="gradientAngle">
      <Field.Label>Gradient angle</Field.Label>
      <AngleSlider.Root
        variant="dial"
        defaultValue={135}
        step={15}
        largeStep={45}
        style={{ "justify-self": "center" }}
      >
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.MarkerGroup>
            {[0, 90, 180, 270].map((deg) => (
              <AngleSlider.Marker value={deg} />
            ))}
          </AngleSlider.MarkerGroup>
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>
    </Field.Root>
  );
}
