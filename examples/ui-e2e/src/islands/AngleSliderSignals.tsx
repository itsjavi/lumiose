import { AngleSlider, Button } from "@lumiose/ui";
import { signal } from "lumiose";

const MARKERS = [0, 90, 180, 270];

/**
 * AngleSlider bound to signals with `bind:value` and `onValueCommitted`, inside a form to verify
 * signal sync and native form reset (TASK-647).
 */
export function AngleSliderSignals() {
  const angle = signal(45);
  const committed = signal(45);
  const commits = signal(0);

  return (
    <form class="grid" onSubmit={(event) => event.preventDefault()}>
      <section>
        <output data-testid="angle-state">
          value: {angle()}, committed: {committed()}, commits: {commits()}
        </output>
        <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
          <Button
            type="button"
            class="lu-button"
            data-testid="set-angle"
            onClick={() => angle.set(270)}
          >
            Set 270°
          </Button>
          <Button type="reset" class="lu-button">
            Reset
          </Button>
        </div>
        <AngleSlider.Root
          name="islandAngle"
          bind:value={angle}
          onValueCommitted={(next) => {
            committed.set(next);
            commits.set(commits() + 1);
          }}
          locale="en-US"
          class="lu-angle-slider"
          data-testid="island-dial"
        >
          <AngleSlider.Label>Island rotation</AngleSlider.Label>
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
      </section>
    </form>
  );
}
