// Generated from packages/ui/docs/angle-slider.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { AngleSlider } from "../../../../packages/ui/themed/angle-slider.tsx";

export function RotationAngle() {
  return (
    <AngleSlider.Root aria-label="Rotation" defaultValue={135} step={5}>
      <AngleSlider.Control>
        <AngleSlider.Thumb />
        <AngleSlider.Value />
      </AngleSlider.Control>
    </AngleSlider.Root>
  );
}
