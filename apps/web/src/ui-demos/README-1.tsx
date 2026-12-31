// Generated from packages/ui/docs/README.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Spinner } from "@lumiose/ui";

export function Loading() {
  return (
    <>
      <Spinner />
      <Spinner lang="fr" />
      <Spinner label="Buscando…" />
    </>
  );
}
