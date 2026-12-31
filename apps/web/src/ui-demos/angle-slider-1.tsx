// Generated from packages/ui/docs/angle-slider.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { AngleSlider } from "../../../../packages/ui/themed/angle-slider.tsx";
import { signal } from "lumiose";

const MARKERS = [0, 45, 90, 135, 180, 225, 270, 315];

export function RotationAngleDial() {
  const angle = signal(45);
  return (
    <div style={{ "inline-size": "12rem", "max-inline-size": "100%" }}>
      <AngleSlider.Root name="rotation" bind:value={angle} step={5}>
        <AngleSlider.Label>Rotation</AngleSlider.Label>
        <AngleSlider.Value />
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.MarkerGroup>
            {MARKERS.map((deg) => (
              <AngleSlider.Marker value={deg} />
            ))}
          </AngleSlider.MarkerGroup>
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>
    </div>
  );
}
