// Clipboard (decision-62, decision-92, TASK-644): copies a string `value` (or text from a
// `target` element via Invoker Commands `command="--copy"` with click fallback) to the system
// clipboard. Without JavaScript, `Clipboard.Input` stays a selectable readonly `<input>` while
// `Clipboard.Trigger` stays hidden until `<lu-clipboard>` upgrades. Its client script
// (clipboard.script.ts, decision-63) manages `data-copied` / `data-failed` feedback for `timeout`
// ms without disabling the trigger, emits `statuschange`, and announces localized status text in
// an external `role="status"` live region.
import { labelLanguage } from "../locale/language.ts";
import { createContext, effect, ref, signal, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import { clipboardLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import type { ClipboardElement, ClipboardStatusChangeDetail } from "./clipboard.script.ts";
import clipboardScript from "./clipboard.script.ts?client";
import type { Without } from "../without.ts";

export type { ClipboardStatusChangeDetail } from "./clipboard.script.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Clipboard's element, rendered by `Clipboard.Root`. Properties `value`, `target`, `timeout`,
       * event `statuschange` (`detail: { copied, failed }`), and state attributes `data-copied`
       * and `data-failed`.
       */
      "lu-clipboard": JSX.HTMLProps<ClipboardElement> & {
        value?: string;
        target?: string;
        timeout?: number;
      };
    }
  }
}

/**
 * The element props Root passes to `<lu-clipboard>`, without the brand of intrinsic elements'
 * props, so that `bind:value` applies to `Clipboard.Root`.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<ClipboardElement> as K extends string ? K : never
  ]: JSX.HTMLProps<ClipboardElement>[K];
};

/**
 * `Clipboard.Root` renders `<lu-clipboard>` around the clipboard parts. `bind:value={signal}`
 * stands in for `value` and `onValueChange`.
 */
export interface ClipboardRootProps extends Without<ElementProps, "children" | "id"> {
  /** Sets the copyable text when it changes. Pair with `onValueChange` (or use `bind:value`). */
  value?: string;
  /** Initial copyable text when `value` is left out. */
  defaultValue?: string;
  /** Called whenever the copyable value changes. */
  onValueChange?: (value: string) => void;
  /** Element id to copy text from (sets `command="--copy"` and `commandfor` on the trigger). */
  target?: string;
  /** Duration in milliseconds that copied or failed feedback stays active. Default `2000`. */
  timeout?: number;
  /** Called when copy feedback changes between idle, copied, and failed. */
  onStatusChange?: (details: ClipboardStatusChangeDetail) => void;
  /**
   * BCP 47 language tag used for default localized copy, copied, and copy-failed labels.
   * Defaults to the page's language.
   */
  lang?: string;
  /** The `Clipboard.Input`'s id, for `<label for>` and `Clipboard.Label`. Default: generated. */
  id?: string;
  /** The `Clipboard` parts (`Label`, `Control`, `Input`, `Value`, `Trigger`, `Indicator`, `Status`). */
  children?: JSX.Element;
}

/** A `<label>` wired to `Clipboard.Input` when present. */
export type ClipboardLabelProps = JSX.IntrinsicElements["label"];

/** A `<div>` grouping `Clipboard.Input` (or `Clipboard.Value`) and `Clipboard.Trigger` in one frame. */
export type ClipboardControlProps = JSX.IntrinsicElements["div"];

/**
 * A readonly `<input type="text">` showing the copyable value so users can still select and copy
 * manually without JavaScript. Pass `readonly={false}` to make it editable.
 */
export type ClipboardInputProps = Without<JSX.IntrinsicElements["input"], "type" | "value" | "id">;

/** A `<span>` displaying the current copyable value. */
export type ClipboardValueProps = Without<JSX.IntrinsicElements["span"], "children"> & {
  /** Optional custom content or render function receiving the current value. */
  children?: JSX.Element | ((value: string) => JSX.Element);
};

/**
 * The copy button (`<button type="button">`). Hidden until `<lu-clipboard>` upgrades so no-JS
 * pages never show an inert button, and never disabled while showing copied or failed feedback.
 */
export type ClipboardTriggerProps = JSX.IntrinsicElements["button"];

/**
 * Swaps content cleanly between idle (`children`), copied (`copied`), and optionally failed
 * (`failed`) states without needing an island. Leave empty to draw the default theme's copy,
 * check, and error icons.
 */
export type ClipboardIndicatorProps = JSX.IntrinsicElements["span"] & {
  /** Content shown while `data-copied` is active. */
  copied?: JSX.Element;
  /** Content shown while `data-failed` is active. */
  failed?: JSX.Element;
};

/**
 * An explicit `role="status"` live region placed outside `Clipboard.Trigger`. Leave empty to let
 * `<lu-clipboard>` announce localized `"Copied"` / `"Copy failed"` text automatically.
 */
export type ClipboardStatusProps = JSX.IntrinsicElements["span"];

const COPY_COMMAND = "--copy";

interface ClipboardContextValue {
  rootId: string;
  inputId: string;
  value: () => string;
  setValue: (next: string) => void;
  target: () => string | undefined;
  lang: () => string | undefined;
}

const ClipboardContext = createContext<ClipboardContextValue>();

function useClipboard(part: string): ClipboardContextValue {
  const context = useContext(ClipboardContext);
  if (!context) throw notInside(`Clipboard.${part}`, "<Clipboard.Root>");
  return context;
}

function Root({
  value,
  defaultValue,
  onValueChange,
  target,
  timeout,
  onStatusChange,
  lang,
  id,
  children,
  ...rest
}: ClipboardRootProps) {
  // Clipboard copy, Invoker Command fallback, status timer, and live announcements (decision-63).
  clipboardScript();
  const generated = useId();
  const element = ref<ClipboardElement>();
  const current = signal(untrack(() => value ?? defaultValue ?? ""));

  effect(() => {
    const next = value;
    if (next === undefined) return;
    current.set(next);
    const host = element();
    if (host?.isConnected && host.value !== next) host.value = next;
  });

  const context: ClipboardContextValue = {
    rootId: generated,
    inputId: untrack(() => id ?? `${generated}-input`),
    value: () => value ?? current(),
    setValue(next: string) {
      if (next === untrack(current)) return;
      current.set(next);
      onValueChange?.(next);
    },
    target: () => target,
    lang: () => labelLanguage(lang),
  };

  return (
    <ClipboardContext value={context}>
      <lu-clipboard
        {...rest}
        ref={element}
        id={generated}
        lang={lang}
        value={target === undefined ? context.value() : undefined}
        target={target}
        timeout={timeout}
        on:statuschange={chained(rest["on:statuschange"], (event: Event) => {
          const detail = (event as CustomEvent<ClipboardStatusChangeDetail>).detail;
          if (detail) onStatusChange?.(detail);
        })}
      >
        {children}
        {/* Rendered here, not injected on upgrade: a node the server did not render breaks the
        hydration of an island holding the Clipboard. Inert when there is a Clipboard.Status. */}
        <span role="status" data-live="" />
      </lu-clipboard>
    </ClipboardContext>
  );
}

function Label({ children, ...rest }: ClipboardLabelProps) {
  const clipboard = useClipboard("Label");
  return (
    <label
      {...rest}
      data-label=""
      data-auto-for={rest.for === undefined ? "" : undefined}
      id={rest.id ?? `${clipboard.rootId}-label`}
      for={rest.for ?? clipboard.inputId}
    >
      {children}
    </label>
  );
}

function Control({ children, ...rest }: ClipboardControlProps) {
  useClipboard("Control");
  return (
    <div {...rest} data-control="">
      {children}
    </div>
  );
}

function Input(props: ClipboardInputProps) {
  const clipboard = useClipboard("Input");
  return (
    <input
      type="text"
      readonly
      {...props}
      id={clipboard.inputId}
      data-input=""
      value={clipboard.value()}
      on:input={chained(props["on:input"], (event: Event) => {
        clipboard.setValue((event.currentTarget as HTMLInputElement).value);
      })}
    />
  );
}

function Value({ children, ...rest }: ClipboardValueProps) {
  const clipboard = useClipboard("Value");
  const content = () => {
    if (typeof children === "function") return children(clipboard.value());
    return children !== undefined ? children : clipboard.value();
  };
  return (
    <span {...rest} data-value="" data-auto-value={children === undefined ? "" : undefined}>
      {content()}
    </span>
  );
}

function Trigger({ children, ...rest }: ClipboardTriggerProps) {
  const clipboard = useClipboard("Trigger");
  const target = () => clipboard.target();
  const hasCustomLabel = () =>
    rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
  const fallbackLabel = () =>
    !hasCustomLabel() && children === undefined
      ? clipboardLabels(clipboard.lang()).copy
      : undefined;

  return (
    <button
      type="button"
      {...rest}
      data-trigger=""
      command={target() ? COPY_COMMAND : rest.command}
      commandfor={target() ?? rest.commandfor}
      aria-label={rest["aria-label"] ?? fallbackLabel()}
      data-custom-label={hasCustomLabel() ? "" : undefined}
    >
      {children}
    </button>
  );
}

function Indicator({ copied, failed, children, ...rest }: ClipboardIndicatorProps) {
  useClipboard("Indicator");
  const isEmpty = () => children === undefined && copied === undefined && failed === undefined;
  return (
    <span
      {...rest}
      data-indicator=""
      aria-hidden={rest["aria-hidden"] ?? (isEmpty() ? "true" : undefined)}
      data-has-failed={failed !== undefined ? "" : undefined}
    >
      {isEmpty() ? undefined : (
        <>
          <span data-indicator-idle="">{children}</span>
          {copied !== undefined ? (
            <span data-indicator-copied="" aria-hidden="true">
              {copied}
            </span>
          ) : undefined}
          {failed !== undefined ? (
            <span data-indicator-failed="" aria-hidden="true">
              {failed}
            </span>
          ) : undefined}
        </>
      )}
    </span>
  );
}

function Status({ children, ...rest }: ClipboardStatusProps) {
  useClipboard("Status");
  return (
    <span
      {...rest}
      role="status"
      data-status=""
      data-auto-status={children === undefined ? "" : undefined}
    >
      {children}
    </span>
  );
}

/**
 * Copies a value or target element's text to the clipboard with timed feedback and accessible
 * status announcements. Works without JavaScript when `Clipboard.Input` is present: users can
 * still select and copy from the readonly input while `Clipboard.Trigger` stays hidden until
 * `<lu-clipboard>` upgrades.
 *
 * @example
 * <Clipboard.Root defaultValue="npm install lumiose" class="lu-clipboard">
 *   <Clipboard.Label>Install command</Clipboard.Label>
 *   <Clipboard.Control>
 *     <Clipboard.Input />
 *     <Clipboard.Trigger />
 *   </Clipboard.Control>
 * </Clipboard.Root>
 */
export const Clipboard = { Root, Label, Control, Input, Value, Trigger, Indicator, Status };
