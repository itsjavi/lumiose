import { Button as Base, type ButtonProps as BaseProps } from "@lumiose/ui/button";

// @lumiose/ui's Button with the default theme (themed/button.css), copied into the app by
// `lumiose ui add button`. It is yours to edit.

/** The looks of a themed Button. Omit `variant` for the plain button. */
export type ButtonVariant = "primary" | "secondary" | "destructive";

export type ButtonProps = BaseProps & {
  /** The look: `"primary"`, `"secondary"` or `"destructive"`. Omit it for the plain button. */
  variant?: ButtonVariant;
};

/**
 * A native button with the default theme: `lu-button`, then your `class`.
 *
 * @example
 * <Button variant="primary" type="submit">Save</Button>
 */
export function Button({ variant, class: className, ...rest }: ButtonProps) {
  return <Base {...rest} class={["lu-button", className]} data-variant={variant} />;
}
