// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Skeleton } from "../../../../packages/ui/themed/skeleton.tsx";

export function LoadingAccount() {
  return (
    <Skeleton.Root
      aria-label="Loading account"
      style={{
        display: "grid",
        "grid-template-columns": "3rem 1fr",
        "align-items": "center",
        gap: "0.875rem",
        "inline-size": "min(19rem, 100%)",
      }}
    >
      <Skeleton.Item shape="circle" style={{ "block-size": "3rem" }} />
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <Skeleton.Item style={{ "inline-size": "65%" }} />
        <Skeleton.Item />
      </div>
    </Skeleton.Root>
  );
}
