// Spinner (decision-62, decision-91, TASK-632): an accessible inline loading indicator, distinct
// from determinate Progress bars. Renders phrasing content (`<span>`), so it works standalone or
// inside `<button>` and `<label>`. Announces a localized default label ("Loading", or matched from
// `lang`) via `role="status"` and a visually-hidden text node; pass `label="..."` to override or
// `label=""` when visible loading text sits beside it. No script.
import { Inline, type PartProps } from "../render.tsx";
import { labelLanguage } from "../locale/language.ts";
import { loadingLabel } from "../locale/labels.ts";
import type { Without } from "../without.ts";

/**
 * A `<span>` loading indicator (`role="status"`), with every native `<span>` prop (`class`,
 * `style`, `id`, `lang`, `aria-*`, `data-*`, …).
 */
export type SpinnerProps = Without<PartProps<"Inline", "span">, "children"> & {
  /**
   * Accessible text announced by assistive technology. Defaults to a localized loading label
   * in the page's language (`"Loading"` in English). Set `lang` to override it.
   * Pass `""` to mark the spinner decorative when visible loading text sits beside it,
   * for example inside a button.
   */
  label?: string;
  /** `Spinner` renders no children; pass accessible text through `label`. */
  children?: never;
};

/**
 * An inline loading indicator (`<span role="status">`) with a localized default label, reduced-
 * motion fallback and forced-colours visibility. No script. Unstyled: import
 * `@lumiose/ui/spinner.css` to keep the accessible label visually hidden, and style the indicator
 * through `class` (or `.lu-spinner` from the default theme).
 *
 * @example
 * <Spinner class="lu-spinner" label="Saving changes" />
 */
export function Spinner({ label, ...rest }: SpinnerProps) {
  const hidden = () =>
    rest["aria-hidden"] === true ||
    rest["aria-hidden"] === "true" ||
    (label === "" && rest["aria-label"] === undefined && rest["aria-labelledby"] === undefined);

  const text = () => {
    if (hidden()) return undefined;
    if (label !== undefined) return label || undefined;
    if (rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined) {
      return undefined;
    }
    return loadingLabel(labelLanguage(rest.lang));
  };

  return (
    <Inline
      role={hidden() ? undefined : "status"}
      {...rest}
      aria-hidden={hidden() ? "true" : rest["aria-hidden"]}
      data-spinner=""
    >
      {text() !== undefined ? <span data-label="">{text()}</span> : null}
    </Inline>
  );
}
