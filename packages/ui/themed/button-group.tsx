type Labelled =
  | {
      /** Accessible name. Required unless aria-labelledby points to a visible label. */
      "aria-label": string;
      "aria-labelledby"?: string;
    }
  | {
      "aria-label"?: string;
      /** ID of the visible label. Required unless aria-label supplies the name. */
      "aria-labelledby": string;
    };

type ButtonGroupProps = JSX.IntrinsicElements["div"] &
  Labelled & {
    /** Join the buttons in a row (the default) or a column. */
    orientation?: "horizontal" | "vertical";
  };

/** A labelled group of adjacent buttons. Each button keeps its own tab stop. */
export function ButtonGroup({
  orientation,
  class: className,
  children,
  ...rest
}: ButtonGroupProps) {
  return (
    <div
      {...rest}
      role="group"
      class={["lu-button-group", className]}
      data-orientation={orientation === "vertical" ? orientation : undefined}
    >
      {children}
    </div>
  );
}
