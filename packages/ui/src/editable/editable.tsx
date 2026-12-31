// Editable (decision-62, decision-92, TASK-648): inline text editing primitive supporting both
// single-line (`Editable.Input`) and multiline (`Editable.Textarea`) controls. Without JavaScript,
// renders the native `<input>` or `<textarea>` directly while hiding preview and trigger buttons
// so forms remain editable and submittable. Its client script (editable.script.ts, decision-63)
// handles click/dblclick/focus/none activation, keyboard Enter/Space preview activation, IME-safe
// Enter / Cmd+Enter / Ctrl+Enter commit, Escape dialog isolation + focus restoration,
// pointerdown-guarded Cancel/Submit blur handling, `autoResize`, Field/Form wiring, and localized
// button labels.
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
import { editableLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import type {
  EditableActivationMode,
  EditableEditChangeDetail,
  EditableElement,
  EditableSubmitMode,
  EditableValueEventDetail,
} from "./editable.script.ts";
import editableScript from "./editable.script.ts?client";

export type {
  EditableActivationMode,
  EditableEditChangeDetail,
  EditableElement,
  EditableSubmitMode,
  EditableValueEventDetail,
} from "./editable.script.ts";
import type { Without } from "../without.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Editable's element, rendered by `Editable.Root`. Properties `value`, `editing`,
       * `activationMode`, `submitMode`, `selectOnFocus`, `autoResize`, `placeholder`; events
       * `editchange`, `valuecommit`, `valuerevert`; and state attributes `data-editing`,
       * `data-disabled`, `data-readonly`, `data-invalid`, `data-empty`.
       */
      "lu-editable": JSX.HTMLProps<EditableElement> & {
        editing?: boolean;
        "activation-mode"?: EditableActivationMode;
        "submit-mode"?: EditableSubmitMode;
        "select-on-focus"?: string;
        "auto-resize"?: string;
        placeholder?: string;
      };
    }
  }
}

/**
 * The element props Root passes to `<lu-editable>`, without the brand of intrinsic elements'
 * props, so that `bind:value` and `bind:editing` apply to `Editable.Root`.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<EditableElement> as K extends string ? K : never
  ]: JSX.HTMLProps<EditableElement>[K];
};

/**
 * `Editable.Root` renders `<lu-editable>` around the editable parts. `bind:value={signal}` stands
 * in for `value` and `onValueChange`; `bind:editing={signal}` stands in for `editing` and
 * `onEditChange`.
 */
export interface EditableRootProps extends Without<ElementProps, "children" | "id" | "lang"> {
  /** Sets the text value when it changes. Pair with `onValueChange` (or use `bind:value`). */
  value?: string;
  /** Initial text value when `value` is left out; a form reset returns to it. */
  defaultValue?: string;
  /** Called with the new value on every edit, revert, or form reset. */
  onValueChange?: (value: string) => void;
  /** Controls whether the field is in edit mode. Pair with `onEditChange` (or use `bind:editing`). */
  editing?: boolean;
  /** Whether the field starts in edit mode when `editing` is left out. Default `false`. */
  defaultEditing?: boolean;
  /** Called whenever edit mode is entered or exited (`editchange` DOM event). */
  onEditChange?: (editing: boolean) => void;
  /** Alias for `onEditChange` used by `bind:editing={signal}`. */
  onEditingChange?: (editing: boolean) => void;
  /** Called with the committed value when editing is submitted (`valuecommit` DOM event). */
  onValueCommit?: (value: string) => void;
  /** Called with the restored value when editing is cancelled (`valuerevert` DOM event). */
  onValueRevert?: (value: string) => void;
  /**
   * How `Editable.Preview` enters edit mode: `"click"` (default), `"dblclick"`, `"focus"`, or
   * `"none"`. Keyboard `Enter`/`Space` on focused `Preview` always activates unless `"none"`.
   */
  activationMode?: EditableActivationMode;
  /** How an active edit is committed: `"both"` (default), `"enter"`, `"blur"`, or `"none"`. */
  submitMode?: EditableSubmitMode;
  /** Selects the text when entering edit mode. Default `true`. */
  selectOnFocus?: boolean;
  /** Grows and shrinks `Input`/`Textarea` to fit content (`field-sizing: content` with fallback). */
  autoResize?: boolean;
  /** Placeholder text shown in `Preview` (with `data-placeholder-shown`) and on the input when empty. */
  placeholder?: string;
  /** Maximum number of characters allowed in `Editable.Input` or `Editable.Textarea`. */
  maxLength?: number;
  /** Disables editing and form submission. Inherits from an enclosing `Field.Root`. */
  disabled?: boolean;
  /** Allows reading without entering edit mode or modifying the value. */
  readOnly?: boolean;
  /** Marks the underlying input or textarea as required for native form validation. */
  required?: boolean;
  /** The form field name. Overrides an enclosing `Field.Root`. */
  name?: string;
  /** Associates the control with a `<form>` by id when rendered outside it. */
  form?: string;
  /** The input/textarea `id`, for `<label for>` and `Editable.Label`. Default: generated, or the Field's. */
  id?: string;
  /** BCP 47 language tag used for default localized Edit, Save, and Cancel button labels. */
  lang?: string;
  /** The `Editable` parts (`Label`, `Area`, `Preview`, `Input` or `Textarea`, `Control`, triggers). */
  children?: JSX.Element;
}

/** A `<label>` wired to `Editable.Input` or `Editable.Textarea`. */
export type EditableLabelProps = JSX.IntrinsicElements["label"];

/** A `<div data-area>` grouping `Editable.Preview` and `Editable.Input` / `Editable.Textarea`. */
export type EditableAreaProps = JSX.IntrinsicElements["div"];

/**
 * A `<span data-preview>` displaying the resting value or `placeholder` (with
 * `data-placeholder-shown`). Without an `EditTrigger`, an activatable preview becomes a
 * `role="button"` tab stop named by the label and the value; with one, it leaves the tab order.
 */
export type EditablePreviewProps = JSX.IntrinsicElements["span"];

/**
 * The single-line native `<input>` shown while editing (and always shown without JavaScript).
 * Inherits `id`, `name`, `form`, `required`, `readonly`, `disabled`, `placeholder`, `maxlength`,
 * and `Field` ARIA attributes from `Editable.Root`.
 */
export type EditableInputProps = Omit<
  JSX.IntrinsicElements["input"],
  "value" | "bind:value" | "id" | "name" | "form" | "required" | "readonly"
>;

/**
 * The multiline native `<textarea>` shown while editing (and always shown without JavaScript).
 * Plain `Enter` inserts a newline; `Cmd+Enter` / `Ctrl+Enter` commits when `submitMode` allows it.
 */
export type EditableTextareaProps = Omit<
  JSX.IntrinsicElements["textarea"],
  "value" | "bind:value" | "id" | "name" | "form" | "required" | "readonly" | "children"
>;

/** A `<div data-control>` grouping `EditTrigger`, `SubmitTrigger`, and `CancelTrigger`. */
export type EditableControlProps = JSX.IntrinsicElements["div"];

/**
 * A `<button type="button">` that enters edit mode, and the field's keyboard entry point at rest:
 * its name is "Edit" plus the field's label. Leave empty to paint the default theme's
 * `--lu-icon-pencil` mask with a localized `"Edit"` `aria-label`.
 */
export type EditableEditTriggerProps = JSX.IntrinsicElements["button"];

/**
 * A `<button type="button">` that commits the active edit. Leave empty to paint the default
 * theme's `--lu-icon-check` mask with a localized `"Save"` `aria-label`.
 */
export type EditableSubmitTriggerProps = JSX.IntrinsicElements["button"];

/**
 * A `<button type="button">` that cancels and reverts the active edit. Leave empty to paint the
 * default theme's `--lu-icon-x` mask with a localized `"Cancel"` `aria-label`.
 */
export type EditableCancelTriggerProps = JSX.IntrinsicElements["button"];

interface EditableContextValue {
  rootId: string;
  inputId: string;
  initialValue: string;
  controlledValue: () => string | undefined;
  value: () => string;
  setValue: (next: string) => void;
  editing: () => boolean;
  activationMode: () => EditableActivationMode;
  autoResize: () => boolean;
  placeholder: () => string | undefined;
  maxLength: () => number | undefined;
  disabled: () => boolean;
  readOnly: () => boolean;
  required: () => boolean | undefined;
  name: () => string | undefined;
  form: () => string | undefined;
  lang: () => string | undefined;
  invalid: () => boolean;
  describedBy: (own?: string | number | boolean) => string | number | boolean | undefined;
  registerInput: (element: HTMLInputElement | HTMLTextAreaElement) => void;
}

const EditableContext = createContext<EditableContextValue>();

function useEditable(part: string): EditableContextValue {
  const context = useContext(EditableContext);
  if (!context) throw notInside(`Editable.${part}`, "<Editable.Root>");
  return context;
}

function Root({
  value,
  defaultValue,
  onValueChange,
  editing,
  defaultEditing,
  onEditChange,
  onEditingChange,
  onValueCommit,
  onValueRevert,
  activationMode,
  submitMode,
  selectOnFocus,
  autoResize,
  placeholder,
  maxLength,
  disabled,
  readOnly,
  required,
  name,
  form,
  id,
  lang,
  children,
  ...rest
}: EditableRootProps) {
  // Inline edit/preview toggling, IME/Escape/blur guards, autoResize, and state sync (decision-63).
  editableScript();
  const generated = useId();
  const field = useField();
  const hostRef = ref<EditableElement>();
  const controlRef = ref<HTMLInputElement | HTMLTextAreaElement>();

  // The value a failed submission sent back (a Form's `values`) replaces the default (TASK-430).
  const sent = useFormValues(
    untrack(() => name ?? field?.name()),
    untrack(() => disabled),
  );
  const initialValue = untrack(() => value ?? sent?.[0] ?? defaultValue ?? "");
  const currentValue = signal(initialValue);
  const currentEditing = signal(untrack(() => editing ?? defaultEditing ?? false));

  effect(() => {
    const next = value;
    if (next === undefined) return;
    currentValue.set(next);
    const host = hostRef();
    // Always sync host even if `InputPart`'s reactive `value` binding already updated `input.value`,
    // so `#snapshot`, `#value`, `data-empty`, and `Preview` stay current.
    if (host?.isConnected) host.value = next;
  });

  effect(() => {
    const next = editing;
    if (next === undefined) return;
    currentEditing.set(next);
    const host = hostRef();
    if (host?.isConnected && host.editing !== next) host.editing = next;
  });

  // A native form reset fires no `input`: sync `bind:value` back to the reset default (TASK-435).
  if (onValueChange) {
    onFormReset(
      () => controlRef() ?? hostRef(),
      () => controlRef()?.value ?? hostRef()?.value ?? "",
      (next) => {
        currentValue.set(next);
        onValueChange(next);
      },
    );
  }

  const context: EditableContextValue = {
    rootId: generated,
    inputId: useInputId(
      field,
      untrack(() => id),
      generated,
    ),
    initialValue,
    controlledValue: () => value,
    value: () => value ?? currentValue(),
    setValue(next: string) {
      if (next === untrack(currentValue)) return;
      currentValue.set(next);
      onValueChange?.(next);
    },
    editing: () => editing ?? currentEditing(),
    activationMode: () => activationMode ?? "click",
    autoResize: () => autoResize === true,
    placeholder: () => placeholder,
    maxLength: () => maxLength,
    disabled: () => disabled === true || field?.disabled() === true,
    readOnly: () => readOnly === true,
    required: () => required,
    name: () => name ?? field?.name(),
    form: () => form,
    lang: () => lang,
    invalid: () => field?.invalid() === true,
    describedBy: (own) => describedBy(field, own),
    registerInput: (element) => {
      controlRef(element);
    },
  };

  return (
    <EditableContext value={context}>
      <lu-editable
        {...rest}
        ref={(element: EditableElement) => {
          hostRef(element);
          rest.ref?.(element);
        }}
        id={generated}
        lang={lang}
        editing={context.editing() || undefined}
        activation-mode={activationMode}
        submit-mode={submitMode}
        select-on-focus={selectOnFocus === false ? "false" : undefined}
        auto-resize={autoResize ? "" : undefined}
        placeholder={placeholder}
        data-editing={context.editing() ? "" : undefined}
        data-disabled={context.disabled() ? "" : undefined}
        data-readonly={context.readOnly() ? "" : undefined}
        data-invalid={context.invalid() ? "" : undefined}
        data-empty={context.value().length === 0 ? "" : undefined}
        on:editchange={chained(rest["on:editchange"], (event: Event) => {
          const detail = (event as CustomEvent<EditableEditChangeDetail>).detail;
          if (!detail) return;
          if (detail.editing === untrack(currentEditing)) return;
          currentEditing.set(detail.editing);
          onEditChange?.(detail.editing);
          onEditingChange?.(detail.editing);
        })}
        on:valuecommit={chained(rest["on:valuecommit"], (event: Event) => {
          const detail = (event as CustomEvent<EditableValueEventDetail>).detail;
          if (!detail) return;
          onValueCommit?.(detail.value);
        })}
        on:valuerevert={chained(rest["on:valuerevert"], (event: Event) => {
          const detail = (event as CustomEvent<EditableValueEventDetail>).detail;
          if (!detail) return;
          if (detail.value !== untrack(currentValue)) {
            currentValue.set(detail.value);
            onValueChange?.(detail.value);
          }
          onValueRevert?.(detail.value);
        })}
      >
        {children}
        {/* Describes a `role="button"` Preview as editable (TASK-660); the script localizes it. */}
        <span hidden data-hint="" id={`${generated}-hint`}>
          {editableLabels(lang).edit}
        </span>
      </lu-editable>
    </EditableContext>
  );
}

function Label({ children, ...rest }: EditableLabelProps) {
  const editable = useEditable("Label");
  return (
    <label
      {...rest}
      data-label=""
      id={rest.id ?? `${editable.rootId}-label`}
      for={rest.for ?? editable.inputId}
    >
      {children}
    </label>
  );
}

function Area({ children, ...rest }: EditableAreaProps) {
  useEditable("Area");
  return (
    <div {...rest} data-area="">
      {children}
    </div>
  );
}

function Preview({ children, ...rest }: EditablePreviewProps) {
  const editable = useEditable("Preview");
  const isEmpty = () => editable.value().length === 0;
  const display = () => (isEmpty() ? (editable.placeholder() ?? "") : editable.value());
  // The client script owns `tabindex`, `role`, `aria-labelledby` and `aria-describedby`: they
  // depend on whether an EditTrigger is rendered (TASK-660). Without JavaScript it is hidden.
  return (
    <span
      {...rest}
      id={rest.id ?? `${editable.rootId}-preview`}
      data-preview=""
      data-placeholder-shown={isEmpty() ? "" : undefined}
      data-custom-content={children !== undefined ? "" : undefined}
    >
      {children !== undefined ? children : display()}
    </span>
  );
}

function InputPart(props: EditableInputProps) {
  const owner = useField();
  const editable = useEditable("Input");
  const currentValue = () => {
    const controlled = editable.controlledValue();
    return controlled !== undefined ? controlled : editable.initialValue;
  };
  return (
    <input
      type="text"
      {...props}
      ref={(element: HTMLInputElement) => {
        editable.registerInput(element);
        props.ref?.(element);
      }}
      id={editable.inputId}
      name={editable.name()}
      form={editable.form()}
      required={editable.required()}
      readonly={editable.readOnly() || undefined}
      disabled={props.disabled || editable.disabled() || undefined}
      placeholder={props.placeholder ?? editable.placeholder()}
      maxlength={props.maxlength ?? editable.maxLength()}
      aria-labelledby={controlLabel(owner, editable.inputId, props)}
      aria-describedby={editable.describedBy(props["aria-describedby"])}
      aria-invalid={props["aria-invalid"] ?? (editable.invalid() || undefined)}
      data-input=""
      data-auto-resize={editable.autoResize() ? "" : undefined}
      value={currentValue()}
      on:input={chained(props["on:input"], (event: Event) => {
        editable.setValue((event.currentTarget as HTMLInputElement).value);
      })}
    />
  );
}

function TextareaPart(props: EditableTextareaProps) {
  const owner = useField();
  const editable = useEditable("Textarea");
  const textarea = ref<HTMLTextAreaElement>();
  // HTML strips one leading newline right after `<textarea>`: preserve a leading newline in SSR.
  const initial = editable.initialValue;
  const content = isServer && /^\r?\n/.test(initial) ? `\n${initial}` : initial;

  effect(() => {
    const element = textarea();
    const wanted = editable.controlledValue();
    if (element && wanted !== undefined && element.value !== wanted) {
      element.value = wanted;
    }
  });

  return (
    <textarea
      {...props}
      ref={(element: HTMLTextAreaElement) => {
        textarea(element);
        editable.registerInput(element);
        props.ref?.(element);
      }}
      id={editable.inputId}
      name={editable.name()}
      form={editable.form()}
      required={editable.required()}
      readonly={editable.readOnly() || undefined}
      disabled={props.disabled || editable.disabled() || undefined}
      placeholder={props.placeholder ?? editable.placeholder()}
      maxlength={props.maxlength ?? editable.maxLength()}
      aria-labelledby={controlLabel(owner, editable.inputId, props)}
      aria-describedby={editable.describedBy(props["aria-describedby"])}
      aria-invalid={props["aria-invalid"] ?? (editable.invalid() || undefined)}
      data-input=""
      data-auto-resize={editable.autoResize() ? "" : undefined}
      on:input={chained(props["on:input"], (event: Event) => {
        editable.setValue((event.currentTarget as HTMLTextAreaElement).value);
      })}
    >
      {content}
    </textarea>
  );
}

function Control({ children, ...rest }: EditableControlProps) {
  useEditable("Control");
  return (
    <div {...rest} data-control="">
      {children}
    </div>
  );
}

function hasCustomButtonLabel(rest: JSX.IntrinsicElements["button"]): boolean {
  return rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
}

function EditTrigger({ children, ...rest }: EditableEditTriggerProps) {
  const editable = useEditable("EditTrigger");
  const custom = () => hasCustomButtonLabel(rest);
  const label = () =>
    !custom() && children === undefined ? editableLabels(editable.lang()).edit : undefined;
  return (
    <button
      type="button"
      {...rest}
      id={rest.id ?? `${editable.rootId}-edit`}
      data-action="edit"
      aria-label={rest["aria-label"] ?? label()}
      data-custom-label={custom() ? "" : undefined}
      disabled={rest.disabled || editable.disabled() || editable.readOnly() || undefined}
    >
      {children}
    </button>
  );
}

function SubmitTrigger({ children, ...rest }: EditableSubmitTriggerProps) {
  const editable = useEditable("SubmitTrigger");
  const custom = () => hasCustomButtonLabel(rest);
  const label = () =>
    !custom() && children === undefined ? editableLabels(editable.lang()).save : undefined;
  return (
    <button
      type="button"
      {...rest}
      data-action="submit"
      aria-label={rest["aria-label"] ?? label()}
      data-custom-label={custom() ? "" : undefined}
      disabled={rest.disabled || editable.disabled() || editable.readOnly() || undefined}
    >
      {children}
    </button>
  );
}

function CancelTrigger({ children, ...rest }: EditableCancelTriggerProps) {
  const editable = useEditable("CancelTrigger");
  const custom = () => hasCustomButtonLabel(rest);
  const label = () =>
    !custom() && children === undefined ? editableLabels(editable.lang()).cancel : undefined;
  return (
    <button
      type="button"
      {...rest}
      data-action="cancel"
      aria-label={rest["aria-label"] ?? label()}
      data-custom-label={custom() ? "" : undefined}
      disabled={rest.disabled || editable.disabled() || editable.readOnly() || undefined}
    >
      {children}
    </button>
  );
}

/**
 * An inline text editing primitive supporting single-line (`Editable.Input`) and multiline
 * (`Editable.Textarea`) editing. Displays a preview at rest and swaps to the native
 * control on click, double-click, focus, keyboard `Enter`/`Space`, or `Editable.EditTrigger`.
 * Without JavaScript, the native `<input>` or `<textarea>` renders directly so forms still edit
 * and submit.
 *
 * @example
 * <Editable.Root defaultValue="Project roadmap" class="lu-editable">
 *   <Editable.Label>Document title</Editable.Label>
 *   <Editable.Area>
 *     <Editable.Preview />
 *     <Editable.Input />
 *   </Editable.Area>
 *   <Editable.Control>
 *     <Editable.EditTrigger />
 *     <Editable.SubmitTrigger />
 *     <Editable.CancelTrigger />
 *   </Editable.Control>
 * </Editable.Root>
 */
export const Editable = {
  Root,
  Label,
  Area,
  Preview,
  Input: InputPart,
  Textarea: TextareaPart,
  Control,
  EditTrigger,
  SubmitTrigger,
  CancelTrigger,
};
