// Generated from packages/ui/docs/otp-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { OTPField } from "../../../../packages/ui/themed/otp-field.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { signal } from "lumiose";

export function VerifyCode() {
  const code = signal("");
  return (
    <form method="post" style={{ display: "grid", gap: "0.75rem" }}>
      <label for="code">Verification code</label>
      <OTPField.Root id="code" name="code" length={6} required bind:value={code}>
        <OTPField.Input />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Separator />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Slot />
      </OTPField.Root>
      <Button type="submit" variant="primary" disabled={code().length < 6}>
        Verify
      </Button>
    </form>
  );
}
