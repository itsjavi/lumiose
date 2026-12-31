/** A single key in a keyboard shortcut. */
export function Kbd({ class: className, children, ...rest }: JSX.IntrinsicElements["kbd"]) {
  return (
    <kbd {...rest} class={["lu-kbd", className]}>
      {children}
    </kbd>
  );
}

/** A sequence of key hints and their separators. */
export function KbdGroup({ class: className, children, ...rest }: JSX.IntrinsicElements["span"]) {
  return (
    <span {...rest} class={["lu-kbd-group", className]}>
      {children}
    </span>
  );
}
