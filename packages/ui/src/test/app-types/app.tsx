// An app's program (elements.types.test.ts): importing @lumiose/ui type-checks the components'
// sources and adds no `lu-*` tag to JSX, so none shows in autocomplete (decision-94, TASK-664).
import { Menu } from "@lumiose/ui";
import type { JSX } from "lumiose/jsx-runtime";

/** The `lu-*` tags declared in JSX (autocomplete lists these), not the custom-element signature. */
type LuTags = keyof {
  [K in keyof JSX.IntrinsicElements as K extends `lu-${string}` ? K : never]: true;
};

export const noLuTags: [LuTags] extends [never] ? true : false = true;
export const menu = Menu.Root;
