// Generated from packages/ui/docs/input-group.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Input } from "../../../../packages/ui/themed/input.tsx";
import { InputGroup } from "../../../../packages/ui/themed/input-group.tsx";
import { signal } from "lumiose";

export function DocsSearchField() {
  const query = signal("");
  return (
    <search style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
        </InputGroup.Addon>
        <Input
          type="search"
          placeholder="Search the docs"
          aria-label="Search the docs"
          bind:value={query}
        />
        <InputGroup.Addon align="inline-end">
          <kbd aria-hidden="true">/</kbd>
        </InputGroup.Addon>
      </InputGroup.Root>
    </search>
  );
}
