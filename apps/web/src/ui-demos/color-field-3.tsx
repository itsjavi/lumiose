// Generated from packages/ui/docs/color-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ColorField, Input, InputGroup } from "@lumiose/ui";
import { signal } from "lumiose";

const HEX = /^#[0-9a-f]{6}$/i;

export function HexColorInputGroup() {
  const color = signal("#2563eb");
  const draft = signal("#2563eb");

  const onPick = (next: string) => {
    color.set(next);
    draft.set(next);
  };
  const onType = (next: string) => {
    draft.set(next);
    if (HEX.test(next)) color.set(next.toLowerCase());
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "0.375rem",
        "inline-size": "14rem",
        "max-inline-size": "100%",
      }}
    >
      <label class="lu-label" for="brand-color-hex">
        Brand color
      </label>
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon align="inline-start">
          <ColorField.Root
            value={color()}
            onValueChange={onPick}
            aria-label="Pick brand color"
            class="lu-color-field"
          >
            <ColorField.Trigger />
          </ColorField.Root>
        </InputGroup.Addon>
        <Input
          id="brand-color-hex"
          name="brandColor"
          value={draft()}
          onValueChange={onType}
          placeholder="#2563eb"
          spellcheck={false}
        />
      </InputGroup.Root>
    </div>
  );
}
