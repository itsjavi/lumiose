// Generated from packages/ui/docs/field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";

export function EmailField() {
  return (
    <form method="post" style={{ display: "grid", gap: "1rem" }}>
      <Field.Root name="email" validationMode="onBlur">
        <Field.Label>Email</Field.Label>
        <Field.Description>We never share it.</Field.Description>
        <Field.Control type="email" required autocomplete="email" />
        <Field.Error match="valueMissing">Enter your email.</Field.Error>
        <Field.Error match="typeMismatch">Enter an email like ada@example.com.</Field.Error>
      </Field.Root>
      <Button type="submit" variant="primary">
        Subscribe
      </Button>
    </form>
  );
}
