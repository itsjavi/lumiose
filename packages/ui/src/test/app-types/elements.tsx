// The opt-in entry (elements.types.test.ts): importing @lumiose/ui/elements types the `lu-*` tags.
import type {} from "@lumiose/ui/elements";
import type { JSX } from "lumiose/jsx-runtime";

/** The `lu-*` tags declared in JSX (autocomplete lists these), not the custom-element signature. */
type LuTags = keyof {
  [K in keyof JSX.IntrinsicElements as K extends `lu-${string}` ? K : never]: true;
};

export const typed: "lu-menu" | "lu-tabs" | "lu-combobox" extends LuTags ? true : false = true;
export const open = <lu-menu open={false} />;
// @ts-expect-error: `open` is a boolean property
export const wrong = <lu-menu open="yes" />;
