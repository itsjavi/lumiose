// Generated from packages/ui/docs/password-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { PasswordField } from "../../../../packages/ui/themed/password-field.tsx";
import { signal } from "lumiose";

export function ApiSecretField() {
  const secret = signal("sk_live_example");
  const revealed = signal(false);
  return (
    <div
      style={{ display: "grid", gap: "0.5rem", "inline-size": "18rem", "max-inline-size": "100%" }}
    >
      <PasswordField.Root bind:visible={revealed}>
        <PasswordField.Input aria-label="API secret" bind:value={secret} />
        <PasswordField.Toggle>{revealed() ? "Hide" : "Show"}</PasswordField.Toggle>
      </PasswordField.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>
        Status: {revealed() ? "Visible" : "Masked"}
      </p>
    </div>
  );
}
