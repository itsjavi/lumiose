// Generated from packages/ui/docs/angle-slider.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { AngleSlider, Field } from "@lumiose/ui";

export function GradientAnglePicker() {
  return (
    <div style={{ "inline-size": "12rem", "max-inline-size": "100%" }}>
      <Field.Root name="gradientAngle" class="lu-field">
        <Field.Label>Gradient angle</Field.Label>
        <AngleSlider.Root defaultValue={135} step={15} largeStep={45} class="lu-angle-slider">
          <AngleSlider.Value />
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
    </div>
  );
}
