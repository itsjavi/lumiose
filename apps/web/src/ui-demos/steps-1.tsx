// Generated from packages/ui/docs/steps.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Steps } from "../../../../packages/ui/themed/steps.tsx";

export function AccountSetupSteps() {
  return (
    <Steps.Root defaultStep={0}>
      <Steps.List aria-label="Account setup">
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Account</Steps.Title>
          </Steps.Trigger>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Workspace</Steps.Title>
          </Steps.Trigger>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Confirm</Steps.Title>
          </Steps.Trigger>
        </Steps.Item>
      </Steps.List>

      <Steps.Content>Choose an email and password for your account.</Steps.Content>
      <Steps.Content>Name your workspace and pick a default region.</Steps.Content>
      <Steps.Content>Review your details before creating the project.</Steps.Content>
      <Steps.CompletedContent>
        Account setup complete. Your workspace is ready.
      </Steps.CompletedContent>

      <div style={{ display: "flex", gap: "0.5rem" }}>
        <Steps.PrevTrigger>Back</Steps.PrevTrigger>
        <Steps.NextTrigger>Continue</Steps.NextTrigger>
      </div>
    </Steps.Root>
  );
}
