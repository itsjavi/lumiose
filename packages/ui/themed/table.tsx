import { Box, type PartProps } from "@lumiose/ui/internal/themed";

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
type RootProps = PartProps<"Box", "div"> & Labelled;

type RowProps = JSX.IntrinsicElements["tr"] & {
  /** Highlight the row in the table body. */
  selected?: boolean;
};

type Alignment = {
  /** Align the cell contents relative to the writing direction. */
  align?: "start" | "center" | "end";
};

/** A labelled scroll region around a native table. Pass the caption and row groups as children. */
function Root({ class: className, children, ...rest }: RootProps) {
  return (
    <Box {...rest} class={["lu-table", className]} role="region" tabindex={0}>
      <table>{children}</table>
    </Box>
  );
}

function Row({ selected, children, ...rest }: RowProps) {
  return (
    <tr {...rest} data-selected={selected ? "" : undefined}>
      {children}
    </tr>
  );
}

/** A header cell. Use scope="col" or scope="row" to identify what it labels. */
function Head({ align, children, ...rest }: JSX.IntrinsicElements["th"] & Alignment) {
  return (
    <th {...rest} data-align={align === "start" ? undefined : align}>
      {children}
    </th>
  );
}

function Cell({ align, children, ...rest }: JSX.IntrinsicElements["td"] & Alignment) {
  return (
    <td {...rest} data-align={align === "start" ? undefined : align}>
      {children}
    </td>
  );
}

export const Table = { Root, Row, Head, Cell };
