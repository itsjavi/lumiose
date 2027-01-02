// AngleSlider (decision-62, decision-92, decision-107, TASK-647, TASK-695): a rotary angle dial
// primitive (`0`–`359` degrees, `0°` at 12 o'clock increasing clockwise, modulo-360 wrap-around).
// The server draws the dial at its value, and `AngleSlider.Input`, a native
// `<input type="number" min="0" max="359">`, is its readout and editor with and without
// JavaScript, so forms stay editable and submittable and the upgrade swaps nothing. Until
// `<lu-angle-slider>` is defined, the core CSS keeps `AngleSlider.Thumb` out of focus and the
// accessibility tree. Once it upgrades (`:defined`), the dial handles single-pointer clicks and
// pointer-captured drags, full APG slider keyboard navigation on `AngleSlider.Thumb`, live
// `--lu-angle`, marker `data-state`, and `AngleSlider.Value` updates, while keeping the input
// synced for native form submission and reset.
import { Box, type PartProps } from "../render.tsx";
import { createContext, effect, ref, signal, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import {
  controlLabel,
  useInputId,
  describedBy,
  labelledBy,
  useField,
  useFormValues,
} from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { notInside } from "../not-inside.ts";
import { withStyle } from "../placement/placement.ts";
import type { AngleSliderElement } from "./angle-slider.script.ts";
import angleSliderScript from "./angle-slider.script.ts?client";
import { formatAngle, lastStep, markerState, normalizeAngle, normalizeStep } from "./format.ts";
import type { Without } from "../without.ts";

/**
 * The element props Root passes to `<lu-angle-slider>`, without the brand of intrinsic elements'
 * props, so that `bind:value` applies to Root.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<AngleSliderElement> as K extends string ? K : never
  ]: JSX.HTMLProps<AngleSliderElement>[K];
};

/**
 * `AngleSlider.Root` renders `<lu-angle-slider>` around the label, dial control, markers, value
 * output, and native numeric input. `bind:value={signal}` stands in for `value` and
 * `onValueChange`.
 */
export interface AngleSliderRootProps extends Omit<
  ElementProps,
  "children" | "onChange" | "onInput" | "id"
> {
  /** Sets the angle in degrees (normalized modulo 360) when it changes. Pair with `onValueChange`. */
  value?: number;
  /** The initial angle in degrees when uncontrolled; restored on form reset. Default `0`. */
  defaultValue?: number;
  /** Called live on pointer move, click, key press, or form reset with the new angle in `[0, 360)`. */
  onValueChange?: (value: number) => void;
  /** Called when an angle change commits: on pointer release or key press. */
  onValueCommitted?: (value: number) => void;
  /** Step increment in degrees for pointer snapping and arrow keys. Default `1`. */
  step?: number;
  /** Step increment for `PageUp`, `PageDown`, and `Shift` with an arrow key. Default `15`. */
  largeStep?: number;
  /** Disables interaction, removes the thumb from the tab order, and sets `data-disabled`. */
  disabled?: boolean;
  /** Prevents changes while keeping the thumb focusable, and sets `data-readonly`. */
  readOnly?: boolean;
  /** Marks the native input required for form validation. */
  required?: boolean;
  /** The field name submitted with the form. Overrides a surrounding `Field.Root`. */
  name?: string;
  /** The id of an external `<form>` the input belongs to. */
  form?: string;
  /** The native `<input>` id, for `<label for>`. Default: generated, or the Field's. */
  id?: string;
  /**
   * `Intl.NumberFormat` options for `AngleSlider.Value` and `aria-valuetext`.
   * Default formats narrow degrees (`45°`).
   */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for formatted degree values. Default: the runtime's locale. */
  locale?: string;
  /** The parts: `Label`, `Value`, `Control` (`Thumb`, `MarkerGroup`/`Marker`), and `Input`. */
  children?: JSX.Element;
}

/** The `<label>` of the angle slider; clicking it focuses `AngleSlider.Thumb` once upgraded. */
export type AngleSliderLabelProps = JSX.IntrinsicElements["label"];

/** The interactive dial surface (`<div data-control="">`) capturing pointer clicks and drags. */
export type AngleSliderControlProps = PartProps<"Box", "div">;

/**
 * The focusable `role="slider"` thumb indicator (`<div data-thumb="">`) rotated by `--lu-angle`.
 */
export type AngleSliderThumbProps = Omit<
  PartProps<"Box", "div">,
  "role" | "aria-valuemin" | "aria-valuemax" | "aria-valuenow"
>;

/** A decorative container (`<div aria-hidden="true" data-marker-group="">`) for angle tick marks. */
export type AngleSliderMarkerGroupProps = PartProps<"Box", "div">;

/** A single tick mark at `value` degrees, exposing `--lu-marker-value` and `data-state`. */
export type AngleSliderMarkerProps = PartProps<"Box", "div"> & {
  /** The angle in degrees where this marker sits on the dial. */
  value: number;
};

/**
 * An `<output aria-live="off" data-value="">` displaying the formatted angle (not a live region:
 * the `role="slider"` thumb announces its value). Kept live by the client script on server pages.
 */
export type AngleSliderValueProps = Without<JSX.IntrinsicElements["output"], "children"> & {
  /** Renders the angle your way, from the formatted text and the numeric degree value. */
  children?: (formattedValue: string, value: number) => JSX.Element;
};

/**
 * The native `<input type="number" min={0} max={359}>`: the value's readout and editor, native form
 * submission, `Form.values` refill, and form reset. Once `<lu-angle-slider>` upgrades it stays
 * visible but leaves the tab order and the accessibility tree, where `AngleSlider.Thumb` takes over.
 */
export type AngleSliderInputProps = Omit<
  JSX.IntrinsicElements["input"],
  "type" | "value" | "min" | "max" | "step" | "name" | "form" | "id" | "required"
>;

interface AngleSliderContextValue {
  rootId: string;
  inputId: string;
  labelId: string;
  initial: number;
  controlled: () => number | undefined;
  value: () => number;
  step: () => number;
  max: () => number;
  formatted: () => string;
  disabled: () => boolean;
  readOnly: () => boolean;
  required: () => boolean | undefined;
  invalid: () => boolean;
  name: () => string | undefined;
  form: () => string | undefined;
  rootAriaLabel: () => string | undefined;
  rootAriaLabelledBy: () => string | undefined;
  rootAriaDescribedBy: () => string | number | boolean | undefined;
  fieldLabelId: () => string | undefined;
  describedBy: (own?: string | number | boolean) => string | number | boolean | undefined;
  labels: { count: number };
}

const AngleSliderContext = createContext<AngleSliderContextValue>();
// A readout inside Control belongs to the slider itself, even without a native Input.
const ControlOwner = createContext<string>();

function useAngleSlider(part: string): AngleSliderContextValue {
  const context = useContext(AngleSliderContext);
  if (!context) throw notInside(`AngleSlider.${part}`, "<AngleSlider.Root>");
  return context;
}

function Root({
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  step,
  largeStep,
  disabled,
  readOnly,
  required,
  name,
  form,
  id,
  format,
  locale,
  style,
  children,
  "on:input": nativeInput,
  "on:change": nativeChange,
  ...rest
}: AngleSliderRootProps) {
  // Pointer drag/click, keyboard wrap-around, live markers/value, and form reset (decision-63).
  angleSliderScript();
  const generated = useId();
  const field = useField();
  const element = ref<AngleSliderElement>();
  const resolvedStep = () => normalizeStep(step);
  const sent = useFormValues(
    untrack(() => name ?? field?.name()),
    untrack(() => disabled),
  );
  const echoed = untrack(() => {
    const raw = sent?.[0];
    if (raw === undefined || raw === "") return undefined;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : undefined;
  });
  const initial = untrack(() =>
    normalizeAngle(value ?? echoed ?? defaultValue ?? 0, normalizeStep(step)),
  );
  const current = signal(initial);
  const displayValue = () =>
    value !== undefined ? normalizeAngle(value, resolvedStep()) : current();

  effect(() => {
    const next = value;
    if (next === undefined) return;
    const normalized = normalizeAngle(next, resolvedStep());
    current.set(normalized);
    const host = element();
    if (host?.isConnected && host.value !== normalized) host.value = normalized;
  });

  onFormReset(
    () => element()?.input ?? undefined,
    () => element()?.value ?? untrack(current),
    (next) => {
      current.set(next);
      onValueChange?.(next);
    },
  );

  const inputId = useInputId(
    field,
    untrack(() => id),
    generated,
  );
  const formatJson = () => (format ? JSON.stringify(format) : null);

  const context: AngleSliderContextValue = {
    rootId: generated,
    inputId,
    labelId: `${generated}-label`,
    initial,
    controlled: () => (value !== undefined ? normalizeAngle(value, resolvedStep()) : undefined),
    value: displayValue,
    step: resolvedStep,
    max: () => lastStep(resolvedStep()),
    formatted: () => formatAngle(displayValue(), formatJson(), locale ?? null),
    disabled: () => disabled === true || field?.disabled() === true,
    readOnly: () => readOnly === true,
    required: () => required,
    invalid: () => field?.invalid() === true,
    name: () => name ?? field?.name(),
    form: () => form,
    rootAriaLabel: () => (typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined),
    rootAriaLabelledBy: () =>
      typeof rest["aria-labelledby"] === "string" ? rest["aria-labelledby"] : undefined,
    rootAriaDescribedBy: () => rest["aria-describedby"],
    fieldLabelId: () => labelledBy(field),
    describedBy: (own) => describedBy(field, own),
    labels: { count: 0 },
  };

  const handleInput = chained(
    () => nativeInput,
    (event: Event) => {
      const host = element();
      if (!host) return;
      if (event.target !== host && event.target !== host.input) return;
      const next = host.value;
      current.set(next);
      onValueChange?.(next);
    },
  );
  const handleChange = chained(
    () => nativeChange,
    (event: Event) => {
      const host = element();
      if (!host) return;
      if (event.target !== host && event.target !== host.input) return;
      const next = host.value;
      current.set(next);
      onValueCommitted?.(next);
    },
  );

  return (
    <AngleSliderContext value={context}>
      <lu-angle-slider
        {...rest}
        aria-label={undefined}
        aria-labelledby={undefined}
        aria-describedby={undefined}
        ref={element}
        id={generated}
        step={resolvedStep()}
        large-step={largeStep}
        format={format ? JSON.stringify(format) : undefined}
        locale={locale}
        data-value={String(displayValue())}
        data-disabled={context.disabled() ? "" : undefined}
        data-readonly={context.readOnly() ? "" : undefined}
        data-invalid={context.invalid() ? "" : undefined}
        style={withStyle(style, { "--lu-angle": `${displayValue()}deg` })}
        on:input={handleInput}
        on:change={handleChange}
      >
        {children}
      </lu-angle-slider>
    </AngleSliderContext>
  );
}

function Label({ children, ...rest }: AngleSliderLabelProps) {
  const slider = useAngleSlider("Label");
  if (rest.id) slider.labelId = rest.id;
  slider.labels.count++;
  return (
    <label {...rest} id={slider.labelId} for={slider.inputId} data-label="">
      {children}
    </label>
  );
}

function Control({ children, ...rest }: AngleSliderControlProps) {
  const slider = useAngleSlider("Control");
  return (
    <Box {...rest} data-control="">
      <ControlOwner value={slider.rootId}>{children}</ControlOwner>
    </Box>
  );
}

function Thumb({ children, ...rest }: AngleSliderThumbProps) {
  const slider = useAngleSlider("Thumb");
  const explicitAriaLabel = () =>
    typeof rest["aria-label"] === "string" ? rest["aria-label"] : slider.rootAriaLabel();
  const resolvedLabelledBy = () => {
    if (typeof rest["aria-labelledby"] === "string") return rest["aria-labelledby"];
    if (explicitAriaLabel() !== undefined) return undefined;
    if (slider.labels.count > 0) return slider.labelId;
    return slider.fieldLabelId() ?? slider.rootAriaLabelledBy();
  };
  const resolvedDescribedBy = () =>
    slider.describedBy(rest["aria-describedby"] ?? slider.rootAriaDescribedBy());

  return (
    <Box
      {...rest}
      data-thumb=""
      role="slider"
      tabindex={slider.disabled() ? -1 : 0}
      aria-valuemin={0}
      aria-valuemax={slider.max()}
      aria-valuenow={slider.value()}
      aria-valuetext={rest["aria-valuetext"] ?? slider.formatted()}
      aria-disabled={slider.disabled() ? "true" : undefined}
      aria-readonly={slider.readOnly() ? "true" : undefined}
      aria-invalid={rest["aria-invalid"] ?? (slider.invalid() ? "true" : undefined)}
      aria-label={explicitAriaLabel()}
      aria-labelledby={resolvedLabelledBy()}
      aria-describedby={resolvedDescribedBy()}
    >
      {children}
    </Box>
  );
}

function MarkerGroup({ children, ...rest }: AngleSliderMarkerGroupProps) {
  useAngleSlider("MarkerGroup");
  return (
    <Box {...rest} aria-hidden="true" data-marker-group="">
      {children}
    </Box>
  );
}

function Marker({ value, style, children, ...rest }: AngleSliderMarkerProps) {
  const slider = useAngleSlider("Marker");
  return (
    <Box
      {...rest}
      data-marker=""
      data-value={String(value)}
      data-state={markerState(value, slider.value())}
      style={withStyle(style, { "--lu-marker-value": `${value}deg` })}
    >
      {children}
    </Box>
  );
}

function Value({ children, ...rest }: AngleSliderValueProps) {
  const slider = useAngleSlider("Value");
  const owner = useContext(ControlOwner) ?? slider.inputId;
  return (
    // Not a live region: `AngleSlider.Thumb` announces its value (doc-9 §18).
    <output aria-live="off" {...rest} data-value="" for={children ? undefined : owner}>
      {children ? children(slider.formatted(), slider.value()) : slider.formatted()}
    </output>
  );
}

function Input(props: AngleSliderInputProps) {
  const slider = useAngleSlider("Input");
  const owner = useField();
  const hasExplicitLabel = () => slider.labels.count > 0 || slider.fieldLabelId() !== undefined;
  const resolvedAriaLabel = () =>
    typeof props["aria-label"] === "string"
      ? props["aria-label"]
      : !hasExplicitLabel()
        ? slider.rootAriaLabel()
        : undefined;
  const resolvedLabelledBy = () =>
    typeof props["aria-labelledby"] === "string"
      ? props["aria-labelledby"]
      : !hasExplicitLabel()
        ? slider.rootAriaLabelledBy()
        : slider.labels.count > 0
          ? undefined
          : controlLabel(owner, slider.inputId, props);
  const resolvedDescribedBy = () =>
    slider.describedBy(props["aria-describedby"] ?? slider.rootAriaDescribedBy());

  return (
    <input
      {...props}
      data-input=""
      type="number"
      id={slider.inputId}
      name={slider.name()}
      form={slider.form()}
      min={0}
      max={slider.max()}
      step={slider.step()}
      value={slider.controlled() !== undefined ? slider.controlled() : slider.initial}
      required={slider.required()}
      disabled={props.disabled || slider.disabled() || undefined}
      readonly={props.readonly || slider.readOnly() || undefined}
      aria-label={resolvedAriaLabel()}
      aria-labelledby={resolvedLabelledBy()}
      aria-describedby={resolvedDescribedBy()}
      aria-invalid={props["aria-invalid"] ?? (slider.invalid() ? "true" : undefined)}
    />
  );
}

/**
 * A rotary angle dial (`0`–`359` degrees, `0°` at 12 o'clock clockwise, modulo-360 wrap-around).
 * The server draws the dial at its value and `AngleSlider.Input`, a native `<input type="number">`,
 * edits it and submits it with and without JavaScript; once `<lu-angle-slider>` upgrades, the dial
 * supports pointer clicks, drags, and full keyboard navigation and follows the input.
 *
 * @example
 * <AngleSlider.Root name="rotation" defaultValue={45} class="lu-angle-slider">
 *   <AngleSlider.Label>Rotation</AngleSlider.Label>
 *   <AngleSlider.Value />
 *   <AngleSlider.Control>
 *     <AngleSlider.Thumb />
 *     <AngleSlider.MarkerGroup>
 *       <AngleSlider.Marker value={0} />
 *       <AngleSlider.Marker value={90} />
 *       <AngleSlider.Marker value={180} />
 *       <AngleSlider.Marker value={270} />
 *     </AngleSlider.MarkerGroup>
 *   </AngleSlider.Control>
 *   <AngleSlider.Input />
 * </AngleSlider.Root>
 */
export const AngleSlider = {
  Root,
  Label,
  Control,
  Thumb,
  MarkerGroup,
  Marker,
  Value,
  Input,
};
