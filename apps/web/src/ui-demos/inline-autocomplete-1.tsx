// Generated from packages/ui/docs/inline-autocomplete.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { InlineAutocomplete } from "@lumiose/ui";

export function InlineMentionComposer() {
  return (
    <div style={{ "inline-size": "min(20rem, 100%)" }}>
      <label for="inline-msg" class="lu-label">
        Message
      </label>
      <InlineAutocomplete.Root triggers={["@", "/", "$"]} class="lu-inline-autocomplete">
        <InlineAutocomplete.Textarea
          id="inline-msg"
          rows={3}
          placeholder="Type @ to mention, / for commands, or $ for variables"
          class="lu-textarea"
          style={{ "margin-block-start": "0.375rem" }}
        />
        <InlineAutocomplete.Popup>
          <InlineAutocomplete.List>
            <InlineAutocomplete.Group trigger="@">
              <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="@ada">Ada Lovelace</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="@grace">Grace Hopper</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
            <InlineAutocomplete.Group trigger="/">
              <InlineAutocomplete.GroupLabel>Commands</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="/summarize">Summarize thread</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="/translate">Translate</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
            <InlineAutocomplete.Group trigger="$">
              <InlineAutocomplete.GroupLabel>Variables</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="$USER">USER</InlineAutocomplete.Item>
              <InlineAutocomplete.Item value="$PROJECT">PROJECT</InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
          </InlineAutocomplete.List>
          <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
    </div>
  );
}
