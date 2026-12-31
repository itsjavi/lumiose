// Password Field (decision-62, decision-91, TASK-633): a native `<input type="password">` with a
// progressive visibility toggle button inside a single outer frame (matching InputGroup geometry).
// Without JavaScript it renders a plain masked password input with its toggle hidden. Its client
// script (password-field.script.ts, decision-63) toggles `type` between `"password"` and `"text"`
// while preserving focus and caret/selection range, updates `aria-pressed` and localized Show/Hide
// labels, reverts to `type="password"` on form submit, and syncs `data-invalid`/`data-disabled`.
// Honors Form's never-refill rule: it never reads `useFormValues`.
import { labelLanguage } from "../locale/language.ts";
import { createContext, effect, ref, signal, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import { controlLabel, useInputId, describedBy, useField } from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { passwordLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import type { PasswordFieldElement } from "./password-field.script.ts";
import passwordFieldScript from "./password-field.script.ts?client";
import type { Without } from "../without.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Password Field's element, rendered by `PasswordField.Root`. Property `visible` (boolean),
       * event `visiblechange`, and state attributes `data-visible`, `data-invalid`, `data-disabled`.
       */
      "lu-password-field": JSX.HTMLProps<PasswordFieldElement> & {
        visible?: boolean;
      };
    }
  }
}

/**
 * The element props Root passes to `<lu-password-field>`, without the brand of intrinsic elements'
 * props, so that `bind:visible` applies to Root.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<PasswordFieldElement> as K extends string ? K : never
  ]: JSX.HTMLProps<PasswordFieldElement>[K];
};

/**
 * An element's props without the brand of intrinsic elements' props, so that `bind:value` applies
 * to `PasswordField.Input`.
 */
type BindableProps<Tag extends keyof JSX.IntrinsicElements, Omitted extends string = never> = Omit<
  JSX.IntrinsicElements[Tag],
  symbol | Omitted
>;

/**
 * `PasswordField.Root` renders `<lu-password-field>` around `PasswordField.Input` and
 * `PasswordField.Toggle`. `bind:visible={signal}` stands in for `visible` and `onVisibleChange`.
 */
export interface PasswordFieldRootProps extends Without<ElementProps, "children" | "id"> {
  /** Shows (`true`) or masks (`false`) the password when it changes. Pair with `onVisibleChange`. */
  visible?: boolean;
  /** Whether the password starts revealed when `visible` is left out. Default `false`. */
  defaultVisible?: boolean;
  /** Called whenever visibility changes (toggle click, form submit, or form reset). */
  onVisibleChange?: (visible: boolean) => void;
  /** The name the password is submitted under. Overrides a surrounding `Field.Root`. */
  name?: string;
  /** The id of a form the field belongs to, when it is outside it. */
  form?: string;
  /** The input's id, for a `<label for>`. Default: generated, or the Field's. */
  id?: string;
  /** The form requires a password. */
  required?: boolean;
  /** Disables the input and toggle button. */
  disabled?: boolean;
  /** The password can be read and submitted, not edited (the toggle remains usable). */
  readOnly?: boolean;
  /**
   * BCP 47 language tag used for default localized Show/Hide toggle labels.
   * Defaults to the page's language.
   */
  lang?: string;
  /** The `PasswordField.Input` and `PasswordField.Toggle` parts. */
  children?: JSX.Element;
}

/**
 * The password input: a native `<input type="password">` (or `"text"` when revealed). Never
 * refilled by `Form`'s `values`. Supports `bind:value={signal}`.
 */
export type PasswordFieldInputProps = BindableProps<
  "input",
  "type" | "value" | "bind:value" | "id" | "name" | "form" | "required" | "readonly"
> & {
  /** Sets the password text when it changes. Pair it with `onValueChange`. */
  value?: string;
  /** The value at first, when `value` is left out; a form reset goes back to it. */
  defaultValue?: string;
  /** Called with the new value on every edit. */
  onValueChange?: (value: string) => void;
};

/**
 * The button that toggles password visibility. Renders default eye/eye-off SVG masks in the
 * default theme when `:empty`; pass children to replace the default icon.
 */
export type PasswordFieldToggleProps = JSX.IntrinsicElements["button"] & {
  /** Accessible label while the password is masked. Defaults to localized `"Show password"`. */
  showLabel?: string;
  /** Accessible label while the password is revealed. Defaults to localized `"Hide password"`. */
  hideLabel?: string;
};

interface PasswordFieldContextValue {
  inputId: string;
  visible: () => boolean;
  name: () => string | undefined;
  form: () => string | undefined;
  required: () => boolean | undefined;
  disabled: () => boolean;
  readOnly: () => boolean | undefined;
  lang: () => string | undefined;
  invalid: () => boolean;
  describedBy: (own?: string | number | boolean) => string | number | boolean | undefined;
}

const PasswordFieldContext = createContext<PasswordFieldContextValue>();

function usePasswordField(part: string): PasswordFieldContextValue {
  const context = useContext(PasswordFieldContext);
  if (!context) throw notInside(`PasswordField.${part}`, "<PasswordField.Root>");
  return context;
}

function Root({
  visible,
  defaultVisible,
  onVisibleChange,
  name,
  form,
  id,
  required,
  disabled,
  readOnly,
  lang,
  children,
  ...rest
}: PasswordFieldRootProps) {
  // Visibility toggling, caret preservation, form-submit reset, and dynamic state sync (decision-63).
  passwordFieldScript();
  const generated = useId();
  const field = useField();
  const element = ref<PasswordFieldElement>();
  const current = signal(untrack(() => visible ?? defaultVisible ?? false));

  effect(() => {
    const next = visible;
    if (next === undefined) return;
    current.set(next);
    const host = element();
    if (host?.isConnected && host.visible !== next) host.visible = next;
  });

  const context: PasswordFieldContextValue = {
    inputId: useInputId(
      field,
      untrack(() => id),
      generated,
    ),
    visible: () => visible ?? current(),
    name: () => name ?? field?.name(),
    form: () => form,
    required: () => required,
    disabled: () => disabled === true || field?.disabled() === true,
    readOnly: () => readOnly,
    lang: () => labelLanguage(lang),
    invalid: () => field?.invalid() === true,
    describedBy: (own) => describedBy(field, own),
  };

  const report = () => {
    const next = element()?.visible ?? false;
    if (next === untrack(current)) return;
    current.set(next);
    onVisibleChange?.(next);
  };

  return (
    <PasswordFieldContext value={context}>
      <lu-password-field
        {...rest}
        ref={element}
        id={generated}
        lang={lang}
        visible={context.visible() || undefined}
        data-visible={context.visible() ? "" : undefined}
        data-disabled={context.disabled() ? "" : undefined}
        data-invalid={context.invalid() ? "" : undefined}
        on:visiblechange={chained(rest["on:visiblechange"], report)}
      >
        {children}
      </lu-password-field>
    </PasswordFieldContext>
  );
}

function Input({ value, defaultValue, onValueChange, ...rest }: PasswordFieldInputProps) {
  const owner = useField();
  const field = usePasswordField("Input");
  const input = ref<HTMLInputElement>();
  if (onValueChange) onFormReset(input, () => input()!.value, onValueChange);
  // Honor Form's never-refill rule: password inputs never call `useFormValues`.
  return (
    <input
      spellcheck={false}
      autocapitalize="none"
      {...rest}
      ref={(element: HTMLInputElement) => {
        input(element);
        rest.ref?.(element);
      }}
      type={field.visible() ? "text" : "password"}
      id={field.inputId}
      name={field.name()}
      form={field.form()}
      required={field.required()}
      readonly={field.readOnly()}
      disabled={rest.disabled || field.disabled() || undefined}
      aria-labelledby={controlLabel(owner, field.inputId, rest)}
      aria-describedby={field.describedBy(rest["aria-describedby"])}
      aria-invalid={rest["aria-invalid"] ?? (field.invalid() || undefined)}
      value={value !== undefined ? value : untrack(() => defaultValue)}
      on:input={chained(rest["on:input"], (event: Event) =>
        onValueChange?.((event.currentTarget as HTMLInputElement).value),
      )}
    />
  );
}

function Toggle({ showLabel, hideLabel, children, ...rest }: PasswordFieldToggleProps) {
  const field = usePasswordField("Toggle");
  const defaults = () => passwordLabels(field.lang());
  const label = () =>
    field.visible() ? (hideLabel ?? defaults().hide) : (showLabel ?? defaults().show);
  return (
    <button
      type="button"
      {...rest}
      data-action="toggle"
      aria-pressed={field.visible() ? "true" : "false"}
      aria-controls={field.inputId}
      aria-label={rest["aria-label"] ?? label()}
      data-show-label={showLabel}
      data-hide-label={hideLabel}
      data-custom-label={rest["aria-label"] !== undefined ? "" : undefined}
      disabled={rest.disabled || field.disabled() || undefined}
    >
      {children}
    </button>
  );
}

/**
 * A password input with a progressive reveal/hide toggle inside one outer frame. Works without
 * JavaScript as a plain masked `<input type="password">`. Toggling preserves focus and
 * caret/selection range, updates `aria-pressed` and localized Show/Hide labels, and reverts to
 * masked type on form submit. Never refilled by `Form`'s `values`.
 *
 * @example
 * <PasswordField.Root name="password" class="lu-password-field">
 *   <PasswordField.Input autocomplete="current-password" />
 *   <PasswordField.Toggle />
 * </PasswordField.Root>
 */
export const PasswordField = { Root, Input, Toggle };
