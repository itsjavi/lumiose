// Generated from packages/ui/docs/inline-autocomplete.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { InlineAutocomplete } from "@lumiose/ui";
import { signal } from "lumiose";

const PEOPLE = [
  { value: "@ada", label: "Ada Lovelace" },
  { value: "@grace", label: "Grace Hopper" },
  { value: "@linus", label: "Linus Torvalds" },
];

export function AsyncInlineComposer() {
  const draft = signal("");
  const query = signal("");
  const trigger = signal<string | null>(null);
  const lastAction = signal("none");
  const matches = () => {
    const q = query().toLowerCase();
    if (trigger() === "/") {
      return [{ value: "/clear", label: "Clear draft" }].filter((i) =>
        i.label.toLowerCase().includes(q),
      );
    }
    return PEOPLE.filter((p) => p.label.toLowerCase().includes(q));
  };

  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <InlineAutocomplete.Root
        triggers={["@", "/"]}
        filter="none"
        class="lu-inline-autocomplete"
        onTriggerChange={(next) => trigger.set(next)}
        onQueryChange={(next) => query.set(next)}
        onItemSelect={(event) => {
          if (event.detail.value === "/clear") {
            event.preventDefault();
            draft.set("");
            lastAction.set("Cleared draft");
          }
        }}
      >
        <InlineAutocomplete.Input
          aria-label="Prompt"
          placeholder="Type @ or /"
          bind:value={draft}
          class="lu-input"
          style={{ "inline-size": "100%" }}
        />
        <InlineAutocomplete.Popup>
          <InlineAutocomplete.List>
            {matches().map((item) => (
              <InlineAutocomplete.Item value={item.value}>{item.label}</InlineAutocomplete.Item>
            ))}
          </InlineAutocomplete.List>
          <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
      <p style={{ "margin-block": "0.5rem 0", "font-size": "0.8125rem" }}>
        Last action: {lastAction()}
      </p>
    </div>
  );
}
