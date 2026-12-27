// Generated from packages/ui/docs/textarea.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field, Form, Textarea } from "@lumiose/ui";

export function FeedbackField() {
  return (
    <Form method="post" style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="feedback" class="lu-field">
        <Field.Label>Feedback</Field.Label>
        <Textarea
          required
          minlength={10}
          rows={3}
          placeholder="Tell us what worked well…"
          class="lu-textarea"
        />
        <Field.Description>At least 10 characters.</Field.Description>
        <Field.Error />
      </Field.Root>
    </Form>
  );
}
