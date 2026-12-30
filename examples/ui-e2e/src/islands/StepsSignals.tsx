import { Steps } from "@lumiose/ui";
import { signal } from "lumiose";

/** Steps bound to a signal with `bind:step`, `onStepChange`, and `onStepComplete` (TASK-650). */
export function StepsSignals() {
  const step = signal(0);
  const completedCount = signal(0);
  const lastChanged = signal(-1);

  return (
    <section style={{ display: "grid", gap: "1rem", "max-inline-size": "32rem" }}>
      <Steps.Root
        bind:step={step}
        onStepComplete={() => completedCount.update((n) => n + 1)}
        class="lu-steps"
        data-testid="island-steps"
      >
        <Steps.List aria-label="Release workflow">
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Build</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Test</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Publish</Steps.Title>
            </Steps.Trigger>
          </Steps.Item>
        </Steps.List>

        <Steps.Content>Compile packages and generate bundles.</Steps.Content>
        <Steps.Content>Run unit and end-to-end verification.</Steps.Content>
        <Steps.Content>Publish release artifacts.</Steps.Content>
        <Steps.CompletedContent>Release published successfully.</Steps.CompletedContent>

        <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
          <Steps.PrevTrigger>Back</Steps.PrevTrigger>
          <Steps.NextTrigger>Next</Steps.NextTrigger>
        </div>
      </Steps.Root>

      <Steps.Root
        step={step()}
        onStepChange={(next) => {
          lastChanged.set(next);
          step.set(next);
        }}
        class="lu-steps"
        data-testid="controlled-steps"
      >
        <Steps.List aria-label="Synced summary">
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Build</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Test</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Publish</Steps.Title>
            </Steps.Trigger>
          </Steps.Item>
        </Steps.List>
      </Steps.Root>

      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <button
          type="button"
          class="lu-button"
          data-testid="jump-step-2"
          onClick={() => step.set(2)}
        >
          Jump to Publish
        </button>
        <button
          type="button"
          class="lu-button"
          data-testid="reset-steps"
          onClick={() => step.set(0)}
        >
          Reset
        </button>
      </div>

      <output data-testid="step-state">step: {step()}</output>
      <output data-testid="completed-count">completed: {completedCount()}</output>
      <output data-testid="last-changed">lastChanged: {lastChanged()}</output>
    </section>
  );
}
