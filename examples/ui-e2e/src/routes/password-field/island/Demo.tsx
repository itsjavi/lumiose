import { PasswordField } from "@lumiose/ui";
import { signal } from "lumiose";

export function PasswordFieldDemo() {
  const password = signal("s3cr3t-value");
  const visible = signal(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <PasswordField.Root bind:visible={visible} class="lu-password-field">
        <PasswordField.Input aria-label="Account password" bind:value={password} />
        <PasswordField.Toggle />
      </PasswordField.Root>
      <button type="button" class="lu-button" onClick={() => visible.set(!visible())}>
        Toggle from outside
      </button>
      <p data-testid="pw-state">
        visible: {String(visible())}, length: {password().length}
      </p>
    </div>
  );
}
