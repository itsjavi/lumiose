// Color Field (decision-62, decision-92, TASK-645): a cross-browser native `<input type="color">`
// swatch trigger primitive. Unlike `<input type="date">`, `<input type="color">` is a single tab
// stop with no shadow-DOM sub-segments, so once `<lu-color-field>` is defined, the real native
// color input stretches transparently (`opacity: 0`) over `ColorField.Trigger`. Clicking or
// tapping hits `<input type="color">` directly across Chrome, Firefox, macOS Safari, and iOS
// Safari without `showPicker()`, anchors the OS color popover on the swatch, preserves native
// keyboard activation and screen-reader semantics, and keeps exactly one tab stop. Without
// JavaScript, the real `<input type="color">` stays visible (`opacity: 1`) and the decorative
// swatch stays hidden.
import { labelLanguage } from "../locale/language.ts";
import { createContext, effect, isServer, ref, signal, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import {
  controlLabel,
  useInputId,
  describedBy,
  useField,
  useFormValues,
} from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { colorFieldLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import { withStyle } from "../placement/placement.ts";
import type { ColorFieldElement } from "./color-field.script.ts";
import colorFieldScript from "./color-field.script.ts?client";
import type { Without } from "../without.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Color Field's element, rendered by `ColorField.Root`. Property `value`, CSS custom
       * property `--lu-color`, and state attributes `data-disabled`, `data-invalid`, and
       * `data-alpha`.
       */
      "lu-color-field": JSX.HTMLProps<ColorFieldElement>;
    }
  }
}

/** Forward-compatible WHATWG `<input type="color">` color space. */
export type ColorFieldColorspace = "limited-srgb" | "display-p3";

/**
 * The element props Root passes to `<lu-color-field>`, without the brand of intrinsic elements'
 * props, so that `bind:value` applies to Root.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<ColorFieldElement> as K extends string ? K : never
  ]: JSX.HTMLProps<ColorFieldElement>[K];
};

/**
 * `ColorField.Root` renders `<lu-color-field>` around `ColorField.Trigger` (and optional
 * `ColorField.Value`). `bind:value={signal}` stands in for `value` and `onValueChange`.
 */
export interface ColorFieldRootProps extends Omit<
  ElementProps,
  "children" | "onChange" | "onInput" | "id"
> {
  /** Sets the current color when it changes. Pair it with `onValueChange` (or `bind:value`). */
  value?: string;
  /** The initial color when `value` is omitted; restored on form reset. Default `"#000000"`. */
  defaultValue?: string;
  /** Called live on `input` (and on form reset if changed) with the new color string. */
  onValueChange?: (value: string) => void;
  /** Called on `change` when the user commits a color selection. */
  onValueCommitted?: (value: string) => void;
  /** The name the color is submitted under. Overrides a surrounding `Field.Root`. */
  name?: string;
  /** The id of a form the color field belongs to, when rendered outside it. */
  form?: string;
  /** The `<input type="color">` id, for a `<label for>`. Default: generated, or the Field's. */
  id?: string;
  /** Passes through to the input. A color always has a value, so this cannot require a choice. */
  required?: boolean;
  /** Disables the color input and marks the field `data-disabled`. */
  disabled?: boolean;
  /** The id of an external `<datalist>` offering preset color swatches. */
  list?: string;
  /**
   * Preset colors rendered as a `<datalist id="${id}-presets">` linked via `list` when no
   * explicit `list` prop is passed.
   */
  presets?: readonly string[];
  /** Forward-compatible WHATWG `<input type="color" alpha>` attribute for alpha-channel picking. */
  alpha?: boolean;
  /** Forward-compatible WHATWG `<input type="color" colorspace="…">` attribute. */
  colorspace?: ColorFieldColorspace;
  /**
   * BCP 47 language tag used for the fallback `aria-label` when no `Field.Label`, `aria-label`,
   * or `aria-labelledby` is provided. Defaults to the page's language.
   */
  lang?: string;
  /** `ColorField.Trigger` and optional `ColorField.Value`. */
  children?: JSX.Element;
}

/**
 * Positioning container (`<span data-trigger="">`) holding the real `<input type="color">` and
 * its visual swatch (`children`, or a default `ColorField.Swatch` when empty). Never wraps a
 * `<button>` around `<input type="color">`. `aria-label`, `aria-labelledby`, and
 * `aria-describedby` forward directly to the `<input type="color">`.
 */
export type ColorFieldTriggerProps = JSX.IntrinsicElements["span"];

/**
 * Decorative `<span aria-hidden="true" data-swatch="" />` painted with `var(--lu-color)` (and an
 * optional subtle checkerboard underneath when `alpha` is enabled).
 */
export type ColorFieldSwatchProps = Without<JSX.IntrinsicElements["span"], "children"> & {
  /** Swatch is decorative and accepts no children. */
  children?: never;
};

/**
 * An `<output aria-live="off" data-value="">` displaying the current color string (not a live
 * region: `<input type="color">` already announces its value). Kept updated by the client script
 * on server pages too.
 */
export type ColorFieldValueProps = Without<JSX.IntrinsicElements["output"], "children"> & {
  /** Renders the current color string your way. */
  children?: (value: string) => JSX.Element;
};

interface ColorFieldContextValue {
  inputId: string;
  initial: string;
  controlled: () => string | undefined;
  value: () => string;
  name: () => string | undefined;
  form: () => string | undefined;
  required: () => boolean | undefined;
  disabled: () => boolean;
  list: () => string | undefined;
  alpha: () => boolean;
  colorspace: () => ColorFieldColorspace | undefined;
  lang: () => string | undefined;
  invalid: () => boolean;
  rootAriaLabel: () => string | undefined;
  rootAriaLabelledBy: () => string | undefined;
  rootAriaDescribedBy: () => string | number | boolean | undefined;
  hasFieldLabel: () => boolean;
  describedBy: (own?: string | number | boolean) => string | number | boolean | undefined;
}

const ColorFieldContext = createContext<ColorFieldContextValue>();

function useColorField(part: string): ColorFieldContextValue {
  const context = useContext(ColorFieldContext);
  if (!context) throw notInside(`ColorField.${part}`, "<ColorField.Root>");
  return context;
}

function Root({
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  name,
  form,
  id,
  required,
  disabled,
  list,
  presets,
  alpha,
  colorspace,
  lang,
  style,
  children,
  ...rest
}: ColorFieldRootProps) {
  // Keeps `--lu-color`, `ColorField.Value`, `data-disabled`/`data-invalid`, and form reset synced
  // on server pages and in islands (decision-63).
  colorFieldScript();
  const generated = useId();
  const field = useField();
  const element = ref<ColorFieldElement>();
  const sent = useFormValues(
    untrack(() => name ?? field?.name()),
    untrack(() => disabled),
  );
  const initial = untrack(() => value ?? sent?.[0] ?? defaultValue ?? "#000000");
  const current = signal(initial);
  const displayValue = () => value ?? current();

  effect(() => {
    const next = value;
    if (next === undefined) return;
    current.set(next);
    const host = element();
    if (host?.isConnected && host.value !== next) host.value = next;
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
  const datalistId = `${inputId}-presets`;
  const hasPresets = () => !list && presets !== undefined && presets.length > 0;

  const context: ColorFieldContextValue = {
    inputId,
    initial,
    controlled: () => value,
    value: displayValue,
    name: () => name ?? field?.name(),
    form: () => form,
    required: () => required,
    disabled: () => disabled === true || field?.disabled() === true,
    list: () => list ?? (hasPresets() ? datalistId : undefined),
    alpha: () => alpha === true,
    colorspace: () => colorspace,
    lang: () => labelLanguage(lang),
    invalid: () => field?.invalid() === true,
    rootAriaLabel: () => (typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined),
    rootAriaLabelledBy: () =>
      typeof rest["aria-labelledby"] === "string" ? rest["aria-labelledby"] : undefined,
    rootAriaDescribedBy: () => rest["aria-describedby"],
    hasFieldLabel: () => (field?.labels() ?? 0) > 0,
    describedBy: (own) => describedBy(field, own),
  };

  return (
    <ColorFieldContext value={context}>
      <lu-color-field
        {...rest}
        aria-label={undefined}
        aria-labelledby={undefined}
        aria-describedby={undefined}
        ref={element}
        id={generated}
        lang={lang}
        style={withStyle(style, { "--lu-color": displayValue() })}
        data-disabled={context.disabled() ? "" : undefined}
        data-invalid={context.invalid() ? "" : undefined}
        data-alpha={context.alpha() ? "" : undefined}
        on:input={chained(rest["on:input"], (event: Event) => {
          const input = element()?.input;
          if (!input || event.target !== input) return;
          const next = input.value;
          current.set(next);
          onValueChange?.(next);
        })}
        on:change={chained(rest["on:change"], (event: Event) => {
          const input = element()?.input;
          if (!input || event.target !== input) return;
          const next = input.value;
          current.set(next);
          onValueCommitted?.(next);
        })}
      >
        {children}
        {hasPresets() ? (
          <datalist id={datalistId}>
            {presets!.map((color) => (
              <option value={color} />
            ))}
          </datalist>
        ) : null}
      </lu-color-field>
    </ColorFieldContext>
  );
}

function Trigger({ children, ...rest }: ColorFieldTriggerProps) {
  const cf = useColorField("Trigger");
  const owner = useField();
  const explicitLabel = () =>
    typeof rest["aria-label"] === "string" ? rest["aria-label"] : cf.rootAriaLabel();
  const explicitLabelledBy = () =>
    typeof rest["aria-labelledby"] === "string" ? rest["aria-labelledby"] : cf.rootAriaLabelledBy();
  const useFallbackLabel = () =>
    explicitLabel() === undefined && explicitLabelledBy() === undefined && !cf.hasFieldLabel();
  // A later native label takes precedence over title, but would lose to an aria-label.
  const fallback = () => (useFallbackLabel() ? colorFieldLabels(cf.lang()).choose : undefined);
  const titleFallback = isServer && owner !== undefined;
  const mergedDescribedBy = () => {
    const own = rest["aria-describedby"] ?? cf.rootAriaDescribedBy();
    return cf.describedBy(own);
  };
  const extraInputProps = (): Partial<JSX.IntrinsicElements["input"]> => {
    const extras: { alpha?: boolean; colorspace?: ColorFieldColorspace } = {};
    if (cf.alpha()) extras.alpha = true;
    const cs = cf.colorspace();
    if (cs) extras.colorspace = cs;
    return extras as unknown as Partial<JSX.IntrinsicElements["input"]>;
  };

  return (
    <span
      {...rest}
      aria-label={undefined}
      aria-labelledby={undefined}
      aria-describedby={undefined}
      aria-invalid={undefined}
      data-trigger=""
    >
      <input
        {...extraInputProps()}
        type="color"
        id={cf.inputId}
        name={cf.name()}
        form={cf.form()}
        value={cf.controlled() !== undefined ? cf.controlled() : cf.initial}
        list={cf.list()}
        required={cf.required()}
        disabled={cf.disabled() || undefined}
        title={titleFallback ? fallback() : undefined}
        aria-label={explicitLabel() ?? (titleFallback ? undefined : fallback())}
        aria-labelledby={controlLabel(owner, cf.inputId, {
          "aria-label": explicitLabel(),
          "aria-labelledby": explicitLabelledBy(),
        })}
        aria-describedby={mergedDescribedBy()}
        aria-invalid={rest["aria-invalid"] ?? (cf.invalid() ? "true" : undefined)}
        data-default-label={useFallbackLabel() ? (titleFallback ? "title" : "") : undefined}
      />
      {children ?? <span aria-hidden="true" data-swatch="" />}
    </span>
  );
}

function Swatch(props: ColorFieldSwatchProps) {
  useColorField("Swatch");
  return <span {...props} aria-hidden="true" data-swatch="" />;
}

function Value({ children, ...rest }: ColorFieldValueProps) {
  const cf = useColorField("Value");
  return (
    // Not a live region: `<input type="color">` already announces its value (doc-9 §18).
    <output aria-live="off" {...rest} data-value="" for={children ? undefined : cf.inputId}>
      {children ? children(cf.value()) : cf.value()}
    </output>
  );
}

/**
 * A cross-browser native `<input type="color">` swatch trigger. Once upgraded, the real native
 * color input stretches transparently over `ColorField.Trigger` so clicks and taps open the OS
 * color picker across Chrome, Firefox, macOS Safari, and iOS Safari with one tab stop and native
 * form semantics. Without JavaScript, the native `<input type="color">` stays visible.
 *
 * @example
 * <ColorField.Root name="accent" defaultValue="#2563eb" class="lu-color-field">
 *   <ColorField.Trigger />
 * </ColorField.Root>
 */
export const ColorField = { Root, Trigger, Swatch, Value };
