// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function ViewButtonGroup() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "start",
        gap: "1rem",
      }}
    >
      <div class="lu-button-group" role="group" aria-label="Time range">
        <button type="button" class="lu-button">
          Day
        </button>
        <button type="button" class="lu-button">
          Week
        </button>
        <button type="button" class="lu-button">
          Month
        </button>
      </div>
      <div class="lu-button-group" role="group" aria-label="Zoom" data-orientation="vertical">
        <button type="button" class="lu-button">
          Zoom in
        </button>
        <button type="button" class="lu-button">
          Zoom out
        </button>
      </div>
    </div>
  );
}
