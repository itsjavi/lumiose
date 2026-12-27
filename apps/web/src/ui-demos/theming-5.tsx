// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function StandaloneLabel() {
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "grid", gap: "0.375rem" }}>
        <label class="lu-label" for="theming-api-key">
          API key
        </label>
        <input id="theming-api-key" class="lu-input" type="text" placeholder="lu_live_..." />
      </div>
      <div style={{ display: "grid", gap: "0.375rem" }}>
        <label class="lu-label" for="theming-token" data-disabled>
          Read-only token
        </label>
        <input id="theming-token" class="lu-input" type="text" value="ro_token_..." disabled />
      </div>
    </div>
  );
}
