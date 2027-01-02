// Progress (decision-62, decision-92, TASK-373, TASK-643): a native `<progress>`, after Base UI's
// Progress, extended with circular SVG ring parts (`Circle`, `CircleTrack`, `CircleRange`). The
// `<progress>` element is the progress bar for assistive technology (`role="progressbar"`, its
// value and maximum, and `aria-valuetext` with the formatted value), indeterminate when it has no
// value (`:indeterminate`); the Root around it holds the label and the value text, and sets
// `--lu-value`. Inside `Progress.Circle`, a visually-hidden native `<progress>` preserves `<label
// for>` and screen-reader semantics, while any nested `Progress.Value` gets `aria-hidden="true"` so
// assistive technology does not announce the value twice. No script: a progress only changes when
// the component renders it again.
import { Box, Inline, type PartProps } from "../render.tsx";
import { createContext, useContext, useId } from "lumiose";
import { withStyle } from "../placement/placement.ts";
import { formatValue, percent } from "./value.ts";
import { notInside } from "../not-inside.ts";
import type { Without } from "../without.ts";

interface ProgressContextValue {
  id: string;
  value: () => number | null;
  min: () => number;
  max: () => number;
  /** The clamped percentage in `[0, 100]`, or `null` while indeterminate. */
  percent: () => number | null;
  text: () => string | undefined;
  /** What assistive technology reads: `getAriaValueText`'s, else the formatted value. */
  valueText: () => string | undefined;
}

const ProgressContext = createContext<ProgressContextValue>();
const CircleContext = createContext<true>();

/** `Progress.Root` renders a `<div>` around the parts, with `--lu-value` (0% to 100%). */
export type ProgressRootProps = PartProps<"Box", "div"> & {
  /** The progress so far, from `min` to `max`; `null` while it is unknown (indeterminate). */
  value: number | null;
  /** The value at the start. Default `0`. */
  min?: number;
  /** The value when done. Default `100`. */
  max?: number;
  /** How the value is written: `Intl.NumberFormat` options. Default: a percentage of the range. */
  format?: Intl.NumberFormatOptions;
  /** The locale of the formatted value. Default: the browser's (the server's in server HTML). */
  locale?: Intl.LocalesArgument;
  /** The text assistive technology reads for the value. Default: the formatted value. */
  getAriaValueText?: (formattedValue: string, value: number | null) => string;
};

/** The `<label>` of the progress bar. */
export type ProgressLabelProps = JSX.IntrinsicElements["label"];

/**
 * The progress bar: a native `<progress>`, styled with `appearance: none` and its
 * `::-webkit-progress-value` and `::-moz-progress-bar` pseudo-elements, or `--lu-value`.
 */
export type ProgressTrackProps = Without<JSX.IntrinsicElements["progress"], "id" | "value" | "max">;

/**
 * The circular progress container (`<div data-circle="">`): holds the SVG ring parts, an optional
 * centered `Progress.Value`, and a visually-hidden native `<progress>` for assistive technology
 * and `<Progress.Label for>`. `aria-label`, `aria-labelledby` and `aria-describedby` forward to the
 * internal `<progress>`.
 */
export type ProgressCircleProps = JSX.IntrinsicElements["div"];

/**
 * The background ring of a circular progress: an SVG `<circle data-circle-track="">` inside a
 * decorative `<svg aria-hidden="true">`. Style its stroke via CSS or SVG presentation attributes.
 */
export type ProgressCircleTrackProps = JSX.IntrinsicElements["circle"];

/**
 * The indicator arc of a circular progress: an SVG `<circle data-circle-range="">` inside a
 * decorative `<svg aria-hidden="true">`, sized to `--lu-size` and `--lu-thickness` and driven by
 * the root's progress value.
 */
export type ProgressCircleRangeProps = JSX.IntrinsicElements["circle"];

/** A `<span>` with the formatted value. */
export type ProgressValueProps = Without<PartProps<"Inline", "span">, "children"> & {
  /** Renders the value your way, from the formatted value and the number. */
  children?: (formattedValue: string, value: number | null) => JSX.Element;
};

function useProgress(part: string): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw notInside(`Progress.${part}`, "<Progress.Root>");
  return context;
}

function useCircle(part: string): true {
  const inside = useContext(CircleContext);
  if (!inside) throw notInside(`Progress.${part}`, "<Progress.Circle>");
  return inside;
}

function Root({
  value,
  min,
  max,
  format,
  locale,
  getAriaValueText,
  children,
  style,
  ...rest
}: ProgressRootProps) {
  const id = useId();
  const low = () => min ?? 0;
  const high = () => max ?? 100;
  const ratio = () => (value === null ? null : percent(value, low(), high()));
  const text = () => {
    const current = value;
    if (current === null) return undefined;
    return formatValue(current, low(), high(), format, locale);
  };
  const valueText = () => {
    const formatted = text();
    if (!getAriaValueText) return formatted;
    return value === null ? undefined : getAriaValueText(formatted ?? "", value);
  };
  const context: ProgressContextValue = {
    id,
    value: () => value,
    min: low,
    max: high,
    percent: ratio,
    text,
    valueText,
  };
  return (
    <ProgressContext value={context}>
      <Box
        {...rest}
        data-indeterminate={value === null ? "" : undefined}
        style={withStyle(style, {
          "--lu-value": ratio() === null ? undefined : `${ratio()}%`,
        })}
      >
        {children}
      </Box>
    </ProgressContext>
  );
}

function Label({ children, ...rest }: ProgressLabelProps) {
  const progress = useProgress("Label");
  return (
    // Nothing points at the label: a caller's `id` names it (TASK-441 M39).
    <label {...rest} id={rest.id ?? `${progress.id}-label`} for={`${progress.id}-track`}>
      {children}
    </label>
  );
}

function Track(props: ProgressTrackProps) {
  const progress = useProgress("Track");
  // The native element counts from 0: the value's distance from `min`.
  const position = () => {
    const value = progress.value();
    return value === null ? undefined : value - progress.min();
  };
  // Without a value (`undefined`), the runtime removes the attribute: the bar is indeterminate.
  return (
    <progress
      {...props}
      value={position()}
      id={`${progress.id}-track`}
      max={progress.max() - progress.min()}
      aria-valuetext={progress.valueText()}
    />
  );
}

function Circle({ children, style, ...rest }: ProgressCircleProps) {
  const progress = useProgress("Circle");
  const position = () => {
    const value = progress.value();
    return value === null ? undefined : value - progress.min();
  };
  const pct = () => progress.percent();
  return (
    <CircleContext value={true}>
      <div
        {...rest}
        aria-label={undefined}
        aria-labelledby={undefined}
        aria-describedby={undefined}
        data-circle=""
        data-indeterminate={pct() === null ? "" : undefined}
        style={withStyle(style, {
          "--lu-percent": pct() === null ? undefined : `${pct()}`,
        })}
      >
        <progress
          id={`${progress.id}-track`}
          value={position()}
          max={progress.max() - progress.min()}
          aria-valuetext={progress.valueText()}
          aria-label={rest["aria-label"]}
          aria-labelledby={rest["aria-labelledby"]}
          aria-describedby={rest["aria-describedby"]}
        />
        {children}
      </div>
    </CircleContext>
  );
}

function CircleTrack(props: ProgressCircleTrackProps) {
  useProgress("CircleTrack");
  useCircle("CircleTrack");
  return (
    <svg aria-hidden="true" data-circle-svg="">
      <circle {...props} data-circle-track="" />
    </svg>
  );
}

function CircleRange(props: ProgressCircleRangeProps) {
  const progress = useProgress("CircleRange");
  useCircle("CircleRange");
  return (
    <svg aria-hidden="true" data-circle-svg="">
      <circle
        pathLength={100}
        {...props}
        data-circle-range=""
        data-empty={progress.percent() === 0 ? "" : undefined}
      />
    </svg>
  );
}

function Value({ children, ...rest }: ProgressValueProps) {
  const progress = useProgress("Value");
  const inCircle = useContext(CircleContext);
  return (
    <Inline aria-hidden={inCircle ? "true" : undefined} {...rest} data-value="">
      {children ? children(progress.text() ?? "", progress.value()) : progress.text()}
    </Inline>
  );
}

/**
 * A progress indicator: a task's progress, or an indeterminate one while it is unknown. Renders a
 * native `<progress>` linearly (`Progress.Track`) or as an SVG ring (`Progress.Circle`,
 * `Progress.CircleTrack`, `Progress.CircleRange`) backed by a visually-hidden native `<progress>`.
 * Unstyled: style it through `class`, `:indeterminate`, `[data-indeterminate]`, `--lu-value`,
 * `--lu-size` and `--lu-thickness`.
 *
 * @example
 * <Progress.Root value={uploaded()}>
 *   <Progress.Label>Uploading</Progress.Label>
 *   <Progress.Value />
 *   <Progress.Track />
 * </Progress.Root>
 */
export const Progress = { Root, Label, Track, Circle, CircleTrack, CircleRange, Value };
