// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function DeploymentCard() {
  return (
    <article class="lu-card" style={{ "inline-size": "min(20rem, 100%)" }}>
      <header>
        <h4>Production</h4>
        <p>Deployed 2 minutes ago</p>
      </header>
      <div>
        <p>All health checks are passing in three regions.</p>
      </div>
      <footer role="none">
        <button type="button" class="lu-button">
          Logs
        </button>
        <button type="button" class="lu-button" data-variant="primary">
          Promote
        </button>
      </footer>
    </article>
  );
}
