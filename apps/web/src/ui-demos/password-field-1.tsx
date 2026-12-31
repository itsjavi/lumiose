// Generated from packages/ui/docs/password-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { PasswordField } from "../../../../packages/ui/themed/password-field.tsx";
import { signal } from "lumiose";

export function SignInPasswordField() {
  const password = signal("");
  return (
    <div style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <Field.Root name="password">
        <Field.Label>Password</Field.Label>
        <PasswordField.Root required>
          <PasswordField.Input
            autocomplete="current-password"
            placeholder="Enter password"
            bind:value={password}
          />
          <PasswordField.Toggle />
        </PasswordField.Root>
        <Field.Error />
      </Field.Root>
    </div>
  );
}
