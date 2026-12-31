// Generated from packages/ui/docs/steps.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Steps } from "../../../../packages/ui/themed/steps.tsx";

export function VerticalDeploymentSteps() {
  return (
    <Steps.Root defaultStep={1} orientation="vertical">
      <Steps.List aria-label="Deployment checklist">
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Connect repo</Steps.Title>
            <Steps.Description>GitHub repository linked</Steps.Description>
          </Steps.Trigger>
          <Steps.Separator />
          <Steps.Content>Repository webhook and branch protection are active.</Steps.Content>
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Configure env</Steps.Title>
            <Steps.Description>Runtime secrets and URLs</Steps.Description>
          </Steps.Trigger>
          <Steps.Separator />
          <Steps.Content>Add your database URL and session secret before deploying.</Steps.Content>
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Deploy</Steps.Title>
            <Steps.Description>Promote to production</Steps.Description>
          </Steps.Trigger>
          <Steps.Content>
            Trigger the first production build and verify health checks.
          </Steps.Content>
        </Steps.Item>
      </Steps.List>
    </Steps.Root>
  );
}
