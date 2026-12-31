// Generated from packages/ui/docs/fieldset.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Fieldset } from "../../../../packages/ui/themed/fieldset.tsx";

export function AddressFields() {
  return (
    <Fieldset.Root>
      <Fieldset.Legend>Shipping address</Fieldset.Legend>
      <Field.Root name="street">
        <Field.Label>Street</Field.Label>
        <Field.Control autocomplete="street-address" />
      </Field.Root>
      <Field.Root name="city">
        <Field.Label>City</Field.Label>
        <Field.Control autocomplete="address-level2" />
      </Field.Root>
    </Fieldset.Root>
  );
}
