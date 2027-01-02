// Alert (decision-62, decision-91, TASK-632): a persistent inline status banner or callout,
// distinct from ephemeral Toasts. `live` picks the ARIA role: `"polite"` (`role="status"`, the
// default), `"assertive"` (`role="alert"`, for urgent errors that need immediate attention), or
// `"off"` (`role="note"`, for static callouts that should not interrupt assistive technology).
// No script, no core CSS: style it through `class`, `[role]` and `data-variant`.
import { BlockTitle, Box, TextPart, type PartProps } from "../render.tsx";
import { createContext, useContext } from "lumiose";
import { notInside } from "../not-inside.ts";

/** How assistive technology announces an `Alert.Root`. */
export type AlertLive = "polite" | "assertive" | "off";

/**
 * `Alert.Root` renders a `<div>` with `role="status"` (`"polite"`), `role="alert"` (`"assertive"`),
 * or `role="note"` (`"off"`).
 */
export type AlertRootProps = PartProps<"Box", "div"> & {
  /**
   * Live-region politeness: `"polite"` (`role="status"`, announced when idle), `"assertive"`
   * (`role="alert"`, announced immediately), or `"off"` (`role="note"`, static callout without
   * live announcements). Default `"polite"`.
   */
  live?: AlertLive;
};

/** The `<div>` holding the alert's heading text (without altering the page's heading outline). */
export type AlertTitleProps = PartProps<"Title", "div">;

/** The `<p>` holding the alert's body text. */
export type AlertDescriptionProps = PartProps<"Text", "p">;

const AlertContext = createContext<true>();

function useAlert(part: string): void {
  if (!useContext(AlertContext)) throw notInside(`Alert.${part}`, "<Alert.Root>");
}

function Root({ live, children, ...rest }: AlertRootProps) {
  const role = () => {
    if (live === "assertive") return "alert";
    if (live === "off") return "note";
    return "status";
  };
  return (
    <AlertContext value={true}>
      <Box role={role()} aria-atomic={live === "off" ? undefined : "true"} {...rest}>
        {children}
      </Box>
    </AlertContext>
  );
}

function Title({ children, ...rest }: AlertTitleProps) {
  useAlert("Title");
  return (
    <BlockTitle {...rest} data-title="">
      {children}
    </BlockTitle>
  );
}

function Description({ children, ...rest }: AlertDescriptionProps) {
  useAlert("Description");
  return (
    <TextPart {...rest} data-description="">
      {children}
    </TextPart>
  );
}

/**
 * A persistent inline status banner or callout: `role="status"` (`live="polite"`, default),
 * `role="alert"` (`live="assertive"`), or `role="note"` (`live="off"`). No script. Unstyled:
 * style the parts through `class`, `[role]` and `data-variant`.
 *
 * @example
 * <Alert.Root class="lu-alert" data-variant="warning">
 *   <Alert.Title>Storage nearly full</Alert.Title>
 *   <Alert.Description>Archive old builds to free space.</Alert.Description>
 * </Alert.Root>
 */
export const Alert = { Root, Title, Description };
