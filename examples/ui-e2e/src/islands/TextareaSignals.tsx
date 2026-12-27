import { Field, Textarea } from "@lumiose/ui";
import { signal } from "lumiose";

/**
 * Textarea in an island (TASK-629): `bind:value` two-way sync, `autoResize` responding to signal
 * updates and toggling, and native form reset syncing signals back via `onFormReset`.
 */
export function TextareaSignals() {
  const bio = signal("First draft");
  const note = signal("Short");
  const auto = signal(true);
  return (
    <form
      class="lu-fieldset"
      style={{ "max-inline-size": "24rem" }}
      onSubmit={(event) => event.preventDefault()}
    >
      <Field.Root name="bio" class="lu-field">
        <Field.Label>Bio</Field.Label>
        <Textarea bind:value={bio} rows={3} class="lu-textarea" />
      </Field.Root>
      <Field.Root name="note" class="lu-field">
        <Field.Label>Auto note</Field.Label>
        <Textarea autoResize={auto()} bind:value={note} class="lu-textarea" />
      </Field.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <button
          type="button"
          class="lu-button"
          data-testid="set-signals"
          onClick={() => {
            bio.set("Updated from signal");
            note.set("Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6");
          }}
        >
          Set signals
        </button>
        <button
          type="button"
          class="lu-button"
          data-testid="toggle-auto"
          onClick={() => auto.set(!auto())}
        >
          Toggle autoResize
        </button>
        <button type="reset" class="lu-button">
          Reset
        </button>
      </div>
      <output data-testid="textarea-state">
        bio: {bio()} | note: {note().replaceAll("\n", "\\n")} | auto: {String(auto())}
      </output>
    </form>
  );
}
