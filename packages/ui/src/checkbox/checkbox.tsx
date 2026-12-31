// Checkbox (decision-62, TASK-366): a native `<input type="checkbox">`, after Base UI's Checkbox.
// The platform toggles it with Space and a label click, submits its value when checked, resets it
// with its form and validates `required`, in server HTML and without JavaScript. Inside a Field it
// takes the field's id, name and ARIA references; inside a CheckboxGroup, its checked state and
// name. checkbox.script.ts (decision-63) adds the indeterminate state of server HTML, the parent
// checkbox of a group and read-only.
import { effect, isServer, ref, untrack, useContext } from "lumiose";
import { useFieldProps, useField, useFormValues } from "../field/context.ts";
import checkboxScript from "./checkbox.script.ts?client";
import { CheckboxGroupContext, optionId, type CheckboxGroupContextValue } from "./context.ts";
import { afterFormReset, onFormReset } from "../form/reset.ts";
import { chained } from "../batched.ts";

/**
 * The native checkbox props Root passes through (`name`, `required`, `disabled`, `form`, `id`,
 * `class`, `aria-*`, events), without the brand of intrinsic elements' props, so that
 * `bind:checked` applies to Root.
 */
type InputProps = Omit<
  JSX.IntrinsicElements["input"],
  symbol | "type" | "checked" | "value" | "bind:checked" | "bind:value" | "readonly"
>;

/**
 * `Checkbox.Root` renders an `<input type="checkbox">`. `bind:checked={signal}` stands in for
 * `checked` and `onCheckedChange`.
 */
export type CheckboxRootProps = InputProps & {
  /** Checks (`true`) or unchecks it when it changes. Pair it with `onCheckedChange`. */
  checked?: boolean;
  /** Whether it starts checked when `checked` is left out; a form reset goes back to it. */
  defaultChecked?: boolean;
  /** Called after the user checks or unchecks it. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Shows it as neither checked nor unchecked (`:indeterminate`, mixed for assistive technology)
   * until the user toggles it.
   */
  indeterminate?: boolean;
  /**
   * The value it submits when checked (default `"on"`), and its identity in a CheckboxGroup's
   * `value`.
   */
  value?: string;
  /**
   * The "select all" checkbox of a CheckboxGroup: it checks every checkbox of the group, and is
   * checked, unchecked or indeterminate as they are. It is not submitted.
   */
  parent?: boolean;
  /** It cannot be toggled, but stays focusable and is submitted (`aria-readonly`). */
  readOnly?: boolean;
  /**
   * The value it submits when unchecked; by default an unchecked checkbox submits nothing. Needs
   * the client script (`data-unchecked-value`).
   */
  uncheckedValue?: string;
};

/** A parent's `aria-controls`: its group's checkboxes, from `allValues` (TASK-458). */
const controls = (group: CheckboxGroupContextValue) =>
  (group.allValues() ?? []).map((value) => optionId(group, value)).join(" ") || undefined;

function Root({
  checked,
  defaultChecked,
  onCheckedChange,
  indeterminate,
  value,
  parent,
  readOnly,
  uncheckedValue,
  "on:change": nativeChange,
  ...rest
}: CheckboxRootProps) {
  // Indeterminate in server HTML, parent checkboxes and read-only; the page loads it once.
  checkboxScript();
  const field = useField();
  const group = useContext(CheckboxGroupContext);
  const fieldProps = useFieldProps(group ? undefined : field, rest);
  // A failed submission's values (a Form's `values`): checked when they hold its value (TASK-430).
  const sent =
    group || parent
      ? undefined
      : useFormValues(
          untrack(() => rest.name ?? field?.name()),
          untrack(() => rest.disabled),
        );
  const initial = untrack(() => (sent ? sent.includes(value ?? "on") : defaultChecked));
  /** A parent's state from the group: checked when every value is, mixed when some are. */
  const parentState = () => {
    const all = group?.allValues() ?? [];
    const on = all.filter((each) => group!.values().includes(each)).length;
    return { checked: all.length > 0 && on === all.length, mixed: on > 0 && on < all.length };
  };
  const isChecked = () => {
    if (checked !== undefined) return checked;
    if (group && parent) return parentState().checked;
    if (group && value !== undefined) return group.values().includes(value);
    return initial;
  };
  const isMixed = () =>
    indeterminate === true || (group !== undefined && parent === true && parentState().mixed);
  // `indeterminate` is a property only: the server writes `data-indeterminate`, which the script
  // turns into the property; in the browser the component sets it.
  const input = ref<HTMLInputElement>();
  // A reset makes a checkbox the user toggled indeterminate again, as it started (TASK-446, L11).
  afterFormReset(input, () => {
    const element = input();
    if (element) element.indeterminate = untrack(isMixed);
  });
  // A form reset fires no `change`: the reset state goes to `onCheckedChange` (TASK-435). In a
  // group, the group reports it.
  if (onCheckedChange && !group && !parent) {
    onFormReset(input, () => input()!.checked, onCheckedChange);
  }
  effect(() => {
    const element = input();
    if (element) element.indeterminate = isMixed();
  });
  const handleChange = chained(
    () => nativeChange,
    (event: Event) => onCheckedChange?.((event.currentTarget as HTMLInputElement).checked),
  );

  return (
    <input
      {...rest}
      // In a group the group takes the field's id and ARIA references (TASK-439, M25).
      {...fieldProps()}
      ref={(element: HTMLInputElement) => {
        input(element);
        rest.ref?.(element);
      }}
      type="checkbox"
      // In a group, `<group>-<value>`, which a parent's `aria-controls` names (TASK-458).
      {...(group && !parent && value !== undefined && rest.id === undefined
        ? { id: optionId(group, value) }
        : {})}
      {...(group && parent ? { "aria-controls": controls(group) } : {})}
      // A parent is never submitted.
      name={parent ? undefined : (rest.name ?? group?.name() ?? field?.name())}
      value={value}
      checked={isChecked()}
      data-indeterminate={isServer && isMixed() ? "" : undefined}
      data-parent={parent ? "" : undefined}
      aria-readonly={readOnly ? "true" : undefined}
      data-unchecked-value={uncheckedValue}
      on:change={handleChange}
    />
  );
}

/**
 * A native checkbox. Unstyled: style it through `class` and `:checked`, `:indeterminate`,
 * `:disabled` and `:focus-visible` (with `appearance: none` to draw your own box).
 *
 * @example
 * <label>
 *   <Checkbox.Root name="terms" required /> I accept the terms
 * </label>
 */
export const Checkbox = { Root };
