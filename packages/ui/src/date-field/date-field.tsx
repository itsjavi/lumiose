// Date Field (decision-62, decision-92, TASK-646): a visible, keyboard-typeable native date,
// datetime-local, time, month, or week `<input>` paired with a progressive picker trigger button
// inside one outer frame (mirroring PasswordField). Without JavaScript it renders the standard
// native input with its UA picker indicator and keeps the custom trigger hidden. Its client script
// (date-field.script.ts, decision-63) focuses the input and calls `input.showPicker()` inside a
// `try/catch`, and keeps `data-type`, `data-disabled`, `data-readonly`, `data-invalid`, and
// localized trigger labels synced dynamically.
import { labelLanguage } from "../locale/language.ts";
import { createContext, ref, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import {
  controlLabel,
  useInputId,
  describedBy,
  useField,
  useFormValues,
} from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { dateFieldLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import type { DateFieldElement } from "./date-field.script.ts";
import dateFieldScript from "./date-field.script.ts?client";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Date Field's element, rendered by `DateField.Root`. State attributes `data-type`,
       * `data-disabled`, `data-readonly`, and `data-invalid`.
       */
      "lu-date-field": JSX.HTMLProps<DateFieldElement>;
    }
  }
}

/** Supported native temporal input types for `DateField.Root`. */
export type DateFieldType = "date" | "datetime-local" | "time" | "month" | "week";

/**
 * An element's props without the brand of intrinsic elements' props, so that `bind:value` applies
 * to `DateField.Input`.
 */
type BindableProps<Tag extends keyof JSX.IntrinsicElements, Omitted extends string = never> = Omit<
  JSX.IntrinsicElements[Tag],
  symbol | Omitted
>;

/**
 * `DateField.Root` renders `<lu-date-field>` around `DateField.Input` and `DateField.Trigger`.
 */
export interface DateFieldRootProps extends Omit<
  JSX.HTMLProps<DateFieldElement>,
  "children" | "id"
> {
  /** Native temporal input type (`"date"`, `"datetime-local"`, `"time"`, `"month"`, `"week"`). Default `"date"`. */
  type?: DateFieldType;
  /** The name the value is submitted under. Overrides a surrounding `Field.Root`. */
  name?: string;
  /** The id of a form the field belongs to, when it is outside it. */
  form?: string;
  /** The input's id, for a `<label for>`. Default: generated, or the Field's. */
  id?: string;
  /** The form requires a value. */
  required?: boolean;
  /** Disables the input and picker trigger button. */
  disabled?: boolean;
  /** Keeps the value readable and submittable while preventing edits and disabling the picker trigger. */
  readOnly?: boolean;
  /** Earliest allowed value (in the input type's native ISO format). */
  min?: string;
  /** Latest allowed value (in the input type's native ISO format). */
  max?: string;
  /** Granularity interval for the native input (seconds for `time`/`datetime-local`, days for `date`, or `"any"`). */
  step?: number | string;
  /**
   * BCP 47 language tag used for the default localized picker trigger label.
   * Defaults to the page's language.
   */
  lang?: string;
  /** The `DateField.Input` and `DateField.Trigger` parts. */
  children?: JSX.Element;
}

/**
 * The temporal input: a visible, keyboard-typeable native `<input>` whose `type`, constraints, and
 * Field wiring come from `DateField.Root`. Refills from `Form`'s `values` after a failed submit and
 * supports `bind:value={signal}`.
 */
export type DateFieldInputProps = BindableProps<
  "input",
  | "type"
  | "value"
  | "bind:value"
  | "id"
  | "name"
  | "form"
  | "required"
  | "readonly"
  | "min"
  | "max"
  | "step"
> & {
  /** Sets the ISO value string when it changes. Pair it with `onValueChange`. */
  value?: string;
  /** The value at first, when `value` is left out; a form reset goes back to it. */
  defaultValue?: string;
  /** Called with the new value string on every edit (and on form reset when changed). */
  onValueChange?: (value: string) => void;
};

/**
 * The button that focuses the input and opens the native date/time picker via `showPicker()`.
 * Draws `--lu-icon-calendar` (or `--lu-icon-clock` for `type="time"`) in the default theme when
 * `:empty`; pass children to replace the default icon.
 */
export type DateFieldTriggerProps = JSX.IntrinsicElements["button"];

interface DateFieldContextValue {
  inputId: string;
  type: () => DateFieldType;
  name: () => string | undefined;
  form: () => string | undefined;
  required: () => boolean | undefined;
  disabled: () => boolean;
  readOnly: () => boolean | undefined;
  min: () => string | undefined;
  max: () => string | undefined;
  step: () => number | string | undefined;
  lang: () => string | undefined;
  invalid: () => boolean;
  describedBy: (own?: string | number | boolean) => string | number | boolean | undefined;
}

const DateFieldContext = createContext<DateFieldContextValue>();

function useDateField(part: string): DateFieldContextValue {
  const context = useContext(DateFieldContext);
  if (!context) throw notInside(`DateField.${part}`, "<DateField.Root>");
  return context;
}

function Root({
  type,
  name,
  form,
  id,
  required,
  disabled,
  readOnly,
  min,
  max,
  step,
  lang,
  children,
  ...rest
}: DateFieldRootProps) {
  // Progressive picker trigger (focus, then `showPicker()`) and state sync (decision-63).
  dateFieldScript();
  const generated = useId();
  const field = useField();

  const context: DateFieldContextValue = {
    inputId: useInputId(
      field,
      untrack(() => id),
      generated,
    ),
    type: () => type ?? "date",
    name: () => name ?? field?.name(),
    form: () => form,
    required: () => required,
    disabled: () => disabled === true || field?.disabled() === true,
    readOnly: () => readOnly,
    min: () => min,
    max: () => max,
    step: () => step,
    lang: () => labelLanguage(lang),
    invalid: () => field?.invalid() === true,
    describedBy: (own) => describedBy(field, own),
  };

  return (
    <DateFieldContext value={context}>
      <lu-date-field
        {...rest}
        id={generated}
        lang={lang}
        data-type={context.type()}
        data-disabled={context.disabled() ? "" : undefined}
        data-readonly={context.readOnly() ? "" : undefined}
        data-invalid={context.invalid() ? "" : undefined}
      >
        {children}
      </lu-date-field>
    </DateFieldContext>
  );
}

function Input({ value, defaultValue, onValueChange, ...rest }: DateFieldInputProps) {
  const owner = useField();
  const field = useDateField("Input");
  const sent = useFormValues(
    untrack(() => field.name()),
    untrack(() => rest.disabled || field.disabled()),
  );
  const input = ref<HTMLInputElement>();
  if (onValueChange) onFormReset(input, () => input()!.value, onValueChange);
  return (
    <input
      {...rest}
      ref={(element: HTMLInputElement) => {
        input(element);
        rest.ref?.(element);
      }}
      type={field.type()}
      id={field.inputId}
      name={field.name()}
      form={field.form()}
      required={field.required()}
      readonly={field.readOnly()}
      min={field.min()}
      max={field.max()}
      step={field.step()}
      disabled={rest.disabled || field.disabled() || undefined}
      aria-labelledby={controlLabel(owner, field.inputId, rest)}
      aria-describedby={field.describedBy(rest["aria-describedby"])}
      aria-invalid={rest["aria-invalid"] ?? (field.invalid() || undefined)}
      value={value !== undefined ? value : untrack(() => sent?.[0] ?? defaultValue)}
      on:input={chained(rest["on:input"], (event: Event) =>
        onValueChange?.((event.currentTarget as HTMLInputElement).value),
      )}
    />
  );
}

function Trigger({ children, ...rest }: DateFieldTriggerProps) {
  const field = useDateField("Trigger");
  const defaultLabel = () => {
    const labels = dateFieldLabels(field.lang());
    const type = field.type();
    if (type === "time") return labels.time;
    if (type === "datetime-local") return labels.datetime;
    return labels.date;
  };
  return (
    <button
      type="button"
      {...rest}
      data-action="picker"
      aria-controls={field.inputId}
      aria-label={rest["aria-label"] ?? (rest["aria-labelledby"] ? undefined : defaultLabel())}
      data-custom-label={
        rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined ? "" : undefined
      }
      disabled={rest.disabled || field.disabled() || field.readOnly() || undefined}
    >
      {children}
    </button>
  );
}

/**
 * A native date, datetime-local, time, month, or week input paired with a progressive picker
 * trigger button inside one outer frame. Works without JavaScript as a plain native temporal
 * input with its own browser picker indicator while keeping the custom trigger hidden.
 *
 * @example
 * <DateField.Root name="startDate" class="lu-date-field">
 *   <DateField.Input defaultValue="2026-05-01" />
 *   <DateField.Trigger />
 * </DateField.Root>
 */
export const DateField = { Root, Input, Trigger };
