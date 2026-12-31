// The default theme's Badge (themed/badge.css), copied into the app by `lumiose ui add badge`. It
// has no headless primitive: this file is the whole component, and it is yours to edit.

/** The looks of a Badge. Omit `variant` for the plain, filled badge. */
export type BadgeVariant = "secondary" | "outline" | "destructive";

export type BadgeProps = JSX.IntrinsicElements["span"] & {
  /** The look: `"secondary"`, `"outline"` or `"destructive"`. Omit it for the filled badge. */
  variant?: BadgeVariant;
};

/**
 * An inline status label: a `<span class="lu-badge">`, then your `class`.
 *
 * @example
 * <Badge variant="outline">Draft</Badge>
 */
export function Badge({ variant, class: className, children, ...rest }: BadgeProps) {
  return (
    <span {...rest} class={["lu-badge", className]} data-variant={variant}>
      {children}
    </span>
  );
}
