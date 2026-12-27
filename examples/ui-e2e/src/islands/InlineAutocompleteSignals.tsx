import { Field, InlineAutocomplete } from "@lumiose/ui";
import { signal } from "lumiose";

const PEOPLE = [
  { value: "@ada", label: "Ada Lovelace" },
  { value: "@grace", label: "Grace Hopper" },
  { value: "@linus", label: "Linus Torvalds" },
];

const COMMANDS = [
  { value: "/clear", label: "Clear draft" },
  { value: "/shrug", label: "Insert shrug" },
];

/**
 * Island fixture for InlineAutocomplete (TASK-636): `filter="none"` driven by `onTriggerChange`
 * and `onQueryChange`, cancelable `onItemSelect` for `/clear`, and `bind:value` + `bind:open`.
 */
export function InlineAutocompleteSignals() {
  const draft = signal("");
  const trigger = signal<string | null>(null);
  const query = signal("");
  const open = signal(false);
  const action = signal("none");

  const items = () => {
    const q = query().toLowerCase();
    const list = trigger() === "/" ? COMMANDS : PEOPLE;
    return list.filter(
      (item) => item.label.toLowerCase().includes(q) || item.value.toLowerCase().includes(q),
    );
  };

  return (
    <section style={{ "max-inline-size": "28rem", display: "grid", gap: "0.75rem" }}>
      <Field.Root name="prompt" class="lu-field">
        <Field.Label>Prompt</Field.Label>
        <InlineAutocomplete.Root
          triggers={["@", "/"]}
          filter="none"
          bind:open={open}
          onTriggerChange={(next) => trigger.set(next)}
          onQueryChange={(next) => query.set(next)}
          onItemSelect={(event) => {
            if (event.detail.value === "/clear") {
              event.preventDefault();
              draft.set("");
              action.set("cleared");
            } else {
              action.set(`selected:${event.detail.value}`);
            }
          }}
          class="lu-inline-autocomplete"
        >
          <InlineAutocomplete.Textarea
            bind:value={draft}
            rows={3}
            placeholder="Type @ or /…"
            class="lu-textarea"
          />
          <InlineAutocomplete.Popup>
            <InlineAutocomplete.List>
              {items().map((item) => (
                <InlineAutocomplete.Item value={item.value}>{item.label}</InlineAutocomplete.Item>
              ))}
            </InlineAutocomplete.List>
            <InlineAutocomplete.Empty>No results.</InlineAutocomplete.Empty>
          </InlineAutocomplete.Popup>
        </InlineAutocomplete.Root>
      </Field.Root>
      <output data-testid="iac-state">
        open: {String(open())} | trigger: {trigger() ?? "none"} | query: {query() || "none"} |
        action: {action()} | value: {draft().replaceAll("\n", "\\n") || "empty"}
      </output>
    </section>
  );
}
