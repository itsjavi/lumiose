// Generated from packages/ui/docs/angle-slider.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { AngleSlider } from "../../../../packages/ui/themed/angle-slider.tsx";

export function HuePicker() {
  return (
    <AngleSlider.Root variant="ring" aria-label="Hue" defaultValue={285}>
      <AngleSlider.Control>
        <AngleSlider.Thumb />
        <span>Hue</span>
        <AngleSlider.Value />
      </AngleSlider.Control>
    </AngleSlider.Root>
  );
}
