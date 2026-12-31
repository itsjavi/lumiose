// Generated from packages/ui/docs/textarea.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Form } from "@lumiose/ui";
import { Textarea } from "../../../../packages/ui/themed/textarea.tsx";

export function FeedbackField() {
  return (
    <Form method="post" style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="feedback">
        <Field.Label>Feedback</Field.Label>
        <Textarea required minlength={10} rows={3} placeholder="Tell us what worked well…" />
        <Field.Description>At least 10 characters.</Field.Description>
        <Field.Error />
      </Field.Root>
    </Form>
  );
}
