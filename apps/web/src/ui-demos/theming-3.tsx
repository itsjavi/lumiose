// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function ShortcutHints() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "center",
        gap: "1rem",
      }}
    >
      <kbd class="lu-kbd">Esc</kbd>
      <span class="lu-kbd-group">
        <kbd class="lu-kbd">⌘</kbd>
        <kbd class="lu-kbd">K</kbd>
      </span>
      <span class="lu-kbd-group">
        <kbd>Ctrl</kbd>
        <span aria-hidden="true">+</span>
        <kbd>Shift</kbd>
        <span aria-hidden="true">+</span>
        <kbd>P</kbd>
      </span>
    </div>
  );
}
