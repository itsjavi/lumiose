import {
  Box,
  labelLanguage,
  loadingLabel,
  type PartProps,
  type Without,
} from "@lumiose/ui/internal/themed";

/** One busy status for the whole layout. Give it a specific name or use the localized default. */
function Root({ children, ...rest }: PartProps<"Box", "div">) {
  return (
    <Box
      {...rest}
      role="status"
      aria-busy="true"
      aria-label={
        rest["aria-label"] ??
        (rest["aria-labelledby"] ? undefined : loadingLabel(labelLanguage(rest.lang)))
      }
    >
      {children}
    </Box>
  );
}

type ItemProps = Without<PartProps<"Box", "div">, "children"> & {
  /** Round a square placeholder into a circle. Omit for a rectangle. */
  shape?: "circle";
  /** Placeholders are decorative and empty. */
  children?: never;
};

/** A decorative placeholder inside Skeleton.Root. Set its dimensions with CSS. */
function Item({ shape, class: className, ...rest }: ItemProps) {
  return <Box {...rest} class={["lu-skeleton", className]} data-shape={shape} aria-hidden="true" />;
}

export const Skeleton = { Root, Item };
