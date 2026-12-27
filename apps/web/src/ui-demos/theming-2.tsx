// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function StatusBadges() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
      <span class="lu-badge">Published</span>
      <span class="lu-badge" data-variant="secondary">
        Draft
      </span>
      <span class="lu-badge" data-variant="outline">
        Scheduled
      </span>
      <span class="lu-badge" data-variant="destructive">
        Deprecated
      </span>
    </div>
  );
}
