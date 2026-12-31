// Textarea (decision-62, decision-91, TASK-629): a native `<textarea>` that takes its id, name,
// disabled state and ARIA references from the Field around it, refills from a Form's `values`
// after a failed action, follows a native form reset, and supports `bind:value` and optional
// `autoResize` (`field-sizing: content` with a minimal progressive fallback script).
import { effect, isServer, ref, untrack } from "lumiose";
import { useFieldProps, useField, useFormValues } from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { chained } from "../batched.ts";
import textareaScript from "./textarea.script.ts?client";

const px = (value: string) => Number.parseFloat(value) || 0;

function supportsFieldSizing(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("field-sizing", "content")
  );
}

// Inline mirror of textarea.script.ts so the SSR script stays a single file without a shared chunk.
function resizeTextarea(textarea: HTMLTextAreaElement): void {
  const style = getComputedStyle(textarea);
  const border =
    style.boxSizing === "border-box"
      ? px(style.borderTopWidth) + px(style.borderBottomWidth)
      : -(px(style.paddingTop) + px(style.paddingBottom));
  textarea.style.resize = "none";
  textarea.style.blockSize = "auto";
  if (textarea.scrollHeight === 0) return;
  const needed = textarea.scrollHeight + border;
  const max = Number.parseFloat(style.maxBlockSize);
  const overflow = Number.isFinite(max) && needed > max;
  textarea.style.blockSize = `${needed}px`;
  textarea.style.overflowY = overflow ? "auto" : "hidden";
}

function clearAutoResize(textarea: HTMLTextAreaElement): void {
  textarea.style.removeProperty("block-size");
  textarea.style.removeProperty("overflow-y");
  textarea.style.removeProperty("resize");
}

/**
 * An element's props without the brand of intrinsic elements' props, so that the component's
 * `value` and `onValueChange` offer `bind:value`.
 */
type BindableProps<Tag extends keyof JSX.IntrinsicElements, Omitted extends string = never> = Omit<
  JSX.IntrinsicElements[Tag],
  symbol | Omitted
>;

/**
 * A native `<textarea>`, with every native prop (`rows`, `cols`, `required`, `minlength`,
 * `maxlength`, `placeholder`, `wrap`, …). Inside a `Field.Root` it takes the field's id, name,
 * disabled state and ARIA references. `bind:value={signal}` stands in for `value` and
 * `onValueChange`.
 */
export type TextareaProps = BindableProps<"textarea", "value" | "bind:value" | "children"> & {
  /** Sets the value when it changes. Pair it with `onValueChange` to keep a signal in sync. */
  value?: string;
  /** The value at first, when `value` is left out; a form reset goes back to it. */
  defaultValue?: string;
  /** Called with the new value on every edit. */
  onValueChange?: (value: string) => void;
  /**
   * Grows and shrinks vertically to fit the content using CSS `field-sizing: content`, with a
   * minimal progressive-enhancement fallback where unsupported. Without JavaScript it works as a
   * normal `<textarea>`.
   */
  autoResize?: boolean;
};

/**
 * A native multiline text control, part of a `Field` when inside one.
 *
 * @example
 * <Field.Root name="bio" class="lu-field">
 *   <Field.Label>Bio</Field.Label>
 *   <Textarea autoResize bind:value={bio} class="lu-textarea" />
 * </Field.Root>
 */
export function Textarea({
  value,
  defaultValue,
  onValueChange,
  autoResize,
  "on:input": nativeInput,
  ...rest
}: TextareaProps) {
  const field = useField();
  const fieldProps = useFieldProps(field, rest);
  // The value a failed submission sent back (a Form's `values`) replaces the default (TASK-430).
  const sent = useFormValues(
    untrack(() => rest.name ?? field?.name()),
    untrack(() => rest.disabled),
  );
  // Rendered as `<textarea>`'s text content so SSR sets the control's defaultValue cleanly.
  const initial = untrack(() => value ?? sent?.[0] ?? defaultValue);
  // HTML strips one leading newline right after `<textarea>`: preserve a leading newline in SSR.
  const content =
    isServer && initial !== undefined && /^\r?\n/.test(initial) ? `\n${initial}` : initial;
  const textarea = ref<HTMLTextAreaElement>();
  let fallbackStyled = false;
  // Drives `.value` when a reactive `value` prop changes and keeps the JS fallback in sync.
  effect(() => {
    const element = textarea();
    const wanted = value;
    const grow = autoResize === true;
    if (!element) return;
    if (wanted !== undefined && element.value !== wanted) {
      element.value = wanted;
    }
    if (grow && !supportsFieldSizing()) {
      resizeTextarea(element);
      fallbackStyled = true;
    } else if (!grow && fallbackStyled) {
      clearAutoResize(element);
      fallbackStyled = false;
    }
  });
  // A form reset fires no `input`: the reset value goes to `onValueChange` (TASK-435).
  if (onValueChange) onFormReset(textarea, () => textarea()!.value, onValueChange);
  // Only load the fallback script when `autoResize` is enabled (TASK-552).
  const auto = () => {
    if (autoResize) textareaScript();
    return autoResize ? "" : undefined;
  };
  const handleInput = chained(
    () => nativeInput,
    (event: Event) => onValueChange?.((event.currentTarget as HTMLTextAreaElement).value),
  );

  return (
    <textarea
      {...rest}
      {...fieldProps()}
      data-auto-resize={auto()}
      ref={(element: HTMLTextAreaElement) => {
        textarea(element);
        rest.ref?.(element);
      }}
      on:input={handleInput}
    >
      {content}
    </textarea>
  );
}
