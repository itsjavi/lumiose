// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading profile"
      style={{
        display: "grid",
        "grid-template-columns": "auto 1fr",
        "align-items": "center",
        gap: "0.75rem",
        "inline-size": "min(16rem, 100%)",
      }}
    >
      <div
        class="lu-skeleton"
        data-shape="circle"
        aria-hidden="true"
        style={{ "inline-size": "2.5rem", "block-size": "2.5rem" }}
      />
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <div
          class="lu-skeleton"
          aria-hidden="true"
          style={{ "inline-size": "65%", "block-size": "0.875rem" }}
        />
        <div class="lu-skeleton" aria-hidden="true" style={{ "block-size": "0.75rem" }} />
      </div>
    </div>
  );
}
