type LabelProps = JSX.IntrinsicElements["label"] & {
  /** Dim the label. Disable the associated control separately. */
  disabled?: boolean;
};

/** A standalone label for a form control. */
export function Label({ disabled, class: className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} class={["lu-label", className]} data-disabled={disabled ? "" : undefined}>
      {children}
    </label>
  );
}
