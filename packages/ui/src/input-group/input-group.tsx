// Input Group (decision-62, decision-91, TASK-630): a single outer frame around an Input, a
// Textarea, or inline Buttons, with leading/trailing or block-start/block-end Addon slots.
// Root renders `<lu-input-group>`, which inherits invalid and disabled state from a surrounding
// `Field.Root` (`data-invalid`, `data-disabled`) and works without JavaScript (`:has(:focus-visible)`
// frames focus in CSS). Its small client script (input-group.script.ts, decision-63) transfers
// pointer clicks on non-interactive addons to the inner text control without stealing clicks from
// interactive addon controls such as buttons, and keeps `data-invalid` / `data-disabled` in sync
// when controls change dynamically.
import { createContext, useContext } from "lumiose";
import { useField } from "../field/context.ts";
import { notInside } from "../not-inside.ts";
import inputGroupScript from "./input-group.script.ts?client";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Input Group's element, rendered by `InputGroup.Root`. Carries `data-invalid` and
       * `data-disabled` when its Field or inner control is invalid or disabled.
       */
      "lu-input-group": JSX.HTMLProps<HTMLElement>;
    }
  }
}

/** Where an `InputGroup.Addon` sits relative to the text control. */
export type InputGroupAddonAlign = "inline-start" | "inline-end" | "block-start" | "block-end";

/**
 * `InputGroup.Root` renders `<lu-input-group>`, a single frame around an `Input`, a `<textarea>`,
 * and any `InputGroup.Addon` parts. Inside a `Field.Root`, it reflects the field's invalid and
 * disabled states (`data-invalid`, `data-disabled`).
 */
export type InputGroupRootProps = JSX.HTMLProps<HTMLElement>;

/**
 * `InputGroup.Addon` renders `<div data-align="…">` for a leading or trailing icon, text prefix
 * or suffix, keyboard hint, or action toolbar. Clicking non-interactive content inside an addon
 * focuses the group's text control without stealing clicks from interactive controls such as
 * buttons.
 */
export type InputGroupAddonProps = JSX.IntrinsicElements["div"] & {
  /**
   * Which edge of the group the addon sits on: `"inline-start"` (default), `"inline-end"`,
   * `"block-start"`, or `"block-end"`.
   */
  align?: InputGroupAddonAlign;
};

const InputGroupContext = createContext<boolean>();

function Root({ children, ...rest }: InputGroupRootProps) {
  // Pointer click focus transfer on non-interactive addons and dynamic state sync (decision-63).
  inputGroupScript();
  const field = useField();
  return (
    <InputGroupContext value={true}>
      <lu-input-group
        data-disabled={field?.disabled() ? "" : undefined}
        data-invalid={field?.invalid() ? "" : undefined}
        {...rest}
      >
        {children}
      </lu-input-group>
    </InputGroupContext>
  );
}

function Addon({ align, children, ...rest }: InputGroupAddonProps) {
  if (!useContext(InputGroupContext)) {
    throw notInside("InputGroup.Addon", "<InputGroup.Root>");
  }
  return (
    <div {...rest} data-align={align ?? "inline-start"}>
      {children}
    </div>
  );
}

/**
 * A single bordered frame around an `Input` or `<textarea>` with leading/trailing or
 * block-start/block-end `Addon` slots (icons, text, keyboard hints, inline buttons). Focus,
 * invalid, and disabled states apply to the outer frame without nested borders or focus rings.
 *
 * @example
 * <InputGroup.Root class="lu-input-group">
 *   <InputGroup.Addon align="inline-start">https://</InputGroup.Addon>
 *   <Input name="url" placeholder="example.com" aria-label="Website" />
 * </InputGroup.Root>
 */
export const InputGroup = { Root, Addon };
