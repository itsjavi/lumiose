// Type-level tests for InlineAutocomplete (TASK-636): `pnpm typecheck` verifies JSX and
// `@ts-expect-error` assertions.
import { signal } from "lumiose";
import { expect, it } from "vitest";
import { InlineAutocomplete } from "./inline-autocomplete.tsx";

export function Typed() {
  const draft = signal("");
  const open = signal(false);
  return (
    <>
      <InlineAutocomplete.Root
        triggers={["@", "/", "$"]}
        filter="none"
        insertSpace
        bind:open={open}
        onTriggerChange={(trigger: string | null) => void trigger}
        onQueryChange={(query: string, trigger: string | null) => void [query, trigger]}
        onItemSelect={(event) => {
          if (event.detail.value === "/clear") event.preventDefault();
        }}
      >
        <InlineAutocomplete.Textarea autoResize bind:value={draft} />
        <InlineAutocomplete.Popup side="top" align="start">
          <InlineAutocomplete.List trigger="@">
            <InlineAutocomplete.Group trigger="@">
              <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
              <InlineAutocomplete.Item value="@ada" label="Ada" keywords="dev">
                Ada Lovelace
              </InlineAutocomplete.Item>
            </InlineAutocomplete.Group>
          </InlineAutocomplete.List>
          <InlineAutocomplete.Empty>None</InlineAutocomplete.Empty>
          <InlineAutocomplete.Status>Ready</InlineAutocomplete.Status>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
      {/* @ts-expect-error: bind:open expects a boolean signal */}
      <InlineAutocomplete.Root bind:open={draft} />
      {/* @ts-expect-error: filter is contains | startsWith | none */}
      <InlineAutocomplete.Root filter="fuzzy" />
      {/* @ts-expect-error: Item requires value */}
      <InlineAutocomplete.Item>Missing</InlineAutocomplete.Item>
    </>
  );
}

it("type-checks (see pnpm typecheck)", () => {
  expect(Typed).toBeTypeOf("function");
});
