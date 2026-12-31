// Generated from packages/ui/docs/form.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Field, Form } from "@lumiose/ui";
import { actionData, fail, type ActionContext } from "lumiose";

export const actions = {
  async signup(ctx: ActionContext) {
    const form = await ctx.formData();
    const username = String(form.get("username") ?? "");
    if (username === "admin") {
      return fail(400, {
        errors: { username: "That username is taken." },
        values: { username },
      });
    }
    return { welcome: username };
  },
};

export function SignupForm() {
  const result = actionData<typeof actions>();
  const failed = result && "errors" in result ? result : undefined;
  return (
    <Form
      method="post"
      action="?/signup"
      errors={failed?.errors}
      values={failed?.values}
      style={{ display: "grid", gap: "0.75rem" }}
    >
      <Field.Root name="username" style={{ display: "grid", gap: "0.5rem" }}>
        <Field.Label>Username</Field.Label>
        <Field.Control required minlength={3} autocomplete="username" />
        <Field.Error />
      </Field.Root>
      <button type="submit">Sign up</button>
    </Form>
  );
}
