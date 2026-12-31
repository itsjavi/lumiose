// Generated from packages/ui/docs/separator.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Separator } from "../../../../packages/ui/themed/separator.tsx";

export function FooterLinks() {
  return (
    <nav
      aria-label="Footer"
      style={{ display: "flex", "flex-wrap": "wrap", gap: "0.75rem", "align-items": "center" }}
    >
      <a href="#docs">Docs</a>
      <a href="#blog">Blog</a>
      <Separator orientation="vertical" />
      <a href="#privacy">Privacy</a>
      <a href="#terms">Terms</a>
    </nav>
  );
}
