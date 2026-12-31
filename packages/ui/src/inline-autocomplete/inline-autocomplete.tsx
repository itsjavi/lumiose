// InlineAutocomplete (decision-62, decision-91, TASK-636): contextual popup suggestions while
// typing inline triggers such as `@mentions`, `/commands`, or `$variables` inside a native
// `<input>` or `<textarea>`. Compound parts match `Autocomplete`/`Combobox` so it works both in
// server HTML with zero hydration and in async islands. Root renders `<lu-inline-autocomplete>`,
// whose script detects triggers before the caret, anchors the popup to the caret rect using
// `place()`, arbitrates Arrow/Enter/Tab/Escape only while open, and inserts `item.value` undo-safely.
import {
  createContext,
  effect,
  isServer,
  ref,
  signal,
  untrack,
  useContext,
  useId,
  type Signal,
} from "lumiose";
import type {
  InlineAutocompleteElement,
  InlineAutocompleteFilter,
  InlineAutocompleteItemSelectDetail,
  InlineAutocompleteOpenChangeDetail,
  InlineAutocompleteQueryChangeDetail,
  InlineAutocompleteTriggerChangeDetail,
} from "./inline-autocomplete.script.ts";
import inlineAutocompleteScript from "./inline-autocomplete.script.ts?client";
import { register } from "../combobox/context.ts";
import { Input, type InputProps } from "../input/input.tsx";
import { Textarea, type TextareaProps } from "../textarea/textarea.tsx";
import { labelledBy, useField } from "../field/context.ts";
import { withStyle, type PlacementProps } from "../placement/placement.ts";
import { chained } from "../batched.ts";
import { notInside } from "../not-inside.ts";
import type { Without } from "../without.ts";

export type {
  InlineAutocompleteElement,
  InlineAutocompleteFilter,
  InlineAutocompleteItemSelectDetail,
  InlineAutocompleteOpenChangeDetail,
  InlineAutocompleteQueryChangeDetail,
  InlineAutocompleteTriggerChangeDetail,
};

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * InlineAutocomplete's element, rendered by `InlineAutocomplete.Root`. Attributes:
       * `data-triggers` (JSON array of trigger strings), `filter` (`"contains"`, `"startsWith"`,
       * `"none"`), `insert-space` (`"false"` to omit trailing space), `auto-highlight`,
       * `keep-highlight`, `limit`, `disabled`; events: `openchange`, `triggerchange`,
       * `querychange`, `itemselect` (cancelable).
       */
      "lu-inline-autocomplete": JSX.HTMLProps<InlineAutocompleteElement> & {
        "data-triggers"?: string;
        filter?: InlineAutocompleteFilter;
        "insert-space"?: string;
        "auto-highlight"?: string;
        "keep-highlight"?: boolean;
        limit?: number;
        disabled?: boolean;
      };
    }
  }
}

interface InlineAutocompleteContextValue {
  id: string;
  disabled: () => boolean;
  popup: boolean;
}

const InlineAutocompleteContext = createContext<InlineAutocompleteContextValue>();
const GroupContext = createContext<{ labelId: string; labels: Signal<number> }>();

function useInlineAutocomplete(): InlineAutocompleteContextValue {
  const ctx = useContext(InlineAutocompleteContext);
  if (!ctx) throw notInside("InlineAutocomplete parts", "<InlineAutocomplete.Root>");
  return ctx;
}

/** A DOM-safe id fragment for an item's `value`. */
const fragment = (value: string) =>
  value.replace(/[^a-zA-Z0-9_-]/g, (ch) => `_${ch.charCodeAt(0).toString(16)}_`);

type ElementProps = {
  [
    K in keyof JSX.HTMLProps<InlineAutocompleteElement> as K extends string ? K : never
  ]: JSX.HTMLProps<InlineAutocompleteElement>[K];
};

/**
 * `InlineAutocomplete.Root` renders `<lu-inline-autocomplete>` around the control and popup.
 * `bind:open={signal}` stands in for `open` and `onOpenChange`.
 */
export interface InlineAutocompleteRootProps extends Without<ElementProps, "id"> {
  /** Trigger strings that open the popup before the caret (e.g. `["@", "/", "$"]`). Default `["@"]`. */
  triggers?: readonly string[];
  /**
   * How typing filters items against their label, value and keywords: `"contains"` (default),
   * `"startsWith"`, or `"none"` to filter them yourself in an async island.
   */
  filter?: InlineAutocompleteFilter;
  /** Append a trailing space after inserting `item.value` (unless whitespace follows). Default `true`. */
  insertSpace?: boolean;
  /** Highlight the first matching item automatically while open. Default `true`. */
  autoHighlight?: boolean;
  /** Keep pointer highlight when the pointer leaves the list. Default `false`. */
  keepHighlight?: boolean;
  /** Maximum number of visible matching items. */
  limit?: number;
  /** Disables inline autocomplete opening and selection. */
  disabled?: boolean;
  /** Opens or closes the popup when it changes in the browser. Pair with `onOpenChange`. */
  open?: boolean;
  /** Called whenever the popup opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called when the active trigger changes (or becomes `null` when closed). */
  onTriggerChange?: (trigger: string | null) => void;
  /** Called when the query after the active trigger changes. */
  onQueryChange?: (query: string, trigger: string | null) => void;
  /**
   * Called before replacing `<trigger><query>` with `item.value`. Call `event.preventDefault()` to
   * handle action triggers yourself without inserting text.
   */
  onItemSelect?: (event: CustomEvent<InlineAutocompleteItemSelectDetail>) => void;
  /** The control (`Input` or `Textarea`) and `List` or `Popup`. */
  children?: JSX.Element;
}

/** A native `<input>` wired to the enclosing `InlineAutocomplete.Root` (and `Field.Root`). */
export type InlineAutocompleteInputProps = InputProps;

/** A native `<textarea>` wired to the enclosing `InlineAutocomplete.Root` (and `Field.Root`). */
export type InlineAutocompleteTextareaProps = TextareaProps;

/**
 * A `<div popover="manual">` around `List`, for an `Empty` state or `Status` alongside the
 * suggestions. Placed near the active caret.
 */
export type InlineAutocompletePopupProps = Without<JSX.IntrinsicElements["div"], "id"> &
  PlacementProps;

/**
 * A `<div role="listbox">` of inline suggestions. When rendered directly under `Root`, it is the
 * popover itself. Pass `trigger` to limit this list to one trigger in static multi-trigger SSR.
 */
export type InlineAutocompleteListProps = JSX.IntrinsicElements["div"] &
  PlacementProps & {
    /** Restrict this list to one trigger string (e.g. `"@"` or `"/"`). */
    trigger?: string;
  };

/**
 * A `<div role="group">` of suggestions, optionally restricted to one `trigger` in static
 * multi-trigger SSR.
 */
export type InlineAutocompleteGroupProps = JSX.IntrinsicElements["div"] & {
  /** Restrict this group to one trigger string (e.g. `"@"` or `"/"`). */
  trigger?: string;
};

/** A `<div role="presentation">` that labels its `InlineAutocomplete.Group`. */
export type InlineAutocompleteGroupLabelProps = Without<JSX.IntrinsicElements["div"], "id">;

/** A suggestion (`<div role="option">`): its `value` replaces `<trigger><query>` when chosen. */
export type InlineAutocompleteItemProps = Without<JSX.IntrinsicElements["div"], "value"> & {
  /** Text inserted in place of `<trigger><query>` when selected (e.g. `"@ada"` or `"/help"`). */
  value: string;
  /** Display/match label when the option's text content differs or includes icons. */
  label?: string;
  /** Extra space-separated keywords matched during static filtering. */
  keywords?: string;
  /** Prevents selecting the item and skips it during keyboard navigation. */
  disabled?: boolean;
};

/** A `<div role="status">` shown when zero items match while the popup is open. */
export type InlineAutocompleteEmptyProps = Without<JSX.IntrinsicElements["div"], "id">;

/** A `<div role="status">` for loading or result-count messages inside `Popup`. */
export type InlineAutocompleteStatusProps = JSX.IntrinsicElements["div"];

function placementAttrs(props: PlacementProps & { style?: string | JSX.CSSProperties }) {
  return {
    "data-side": props.side ?? "bottom",
    "data-align": props.align ?? "start",
    style: withStyle(props.style, {
      "--lu-side-offset": props.sideOffset === undefined ? undefined : `${props.sideOffset}px`,
      "--lu-align-offset": props.alignOffset === undefined ? undefined : `${props.alignOffset}px`,
    }),
  };
}

function Root({
  triggers,
  filter,
  insertSpace,
  autoHighlight,
  keepHighlight,
  limit,
  disabled,
  open,
  onOpenChange,
  onTriggerChange,
  onQueryChange,
  onItemSelect,
  children,
  ...rest
}: InlineAutocompleteRootProps) {
  inlineAutocompleteScript();
  const id = useId();
  const field = useField();
  const host = ref<InlineAutocompleteElement>();
  const context: InlineAutocompleteContextValue = {
    id,
    disabled: () => disabled === true || field?.disabled() === true,
    popup: false,
  };

  effect(() => {
    const element = host();
    const wanted = open;
    if (element?.isConnected && wanted !== undefined) element.open = wanted;
  });

  const serializedTriggers = () => JSON.stringify(triggers ?? ["@"]);

  return (
    <InlineAutocompleteContext value={context}>
      <lu-inline-autocomplete
        {...rest}
        ref={(element: InlineAutocompleteElement) => {
          host(element);
          rest.ref?.(element);
        }}
        id={id}
        data-triggers={serializedTriggers()}
        filter={filter}
        insert-space={insertSpace === false ? "false" : undefined}
        auto-highlight={autoHighlight === false ? "false" : undefined}
        keep-highlight={keepHighlight || undefined}
        limit={limit}
        disabled={context.disabled() || undefined}
        on:openchange={chained(
          rest["on:openchange"],
          (event: CustomEvent<InlineAutocompleteOpenChangeDetail>) =>
            onOpenChange?.(event.detail.open),
        )}
        on:triggerchange={chained(
          rest["on:triggerchange"],
          (event: CustomEvent<InlineAutocompleteTriggerChangeDetail>) =>
            onTriggerChange?.(event.detail.trigger),
        )}
        on:querychange={chained(
          rest["on:querychange"],
          (event: CustomEvent<InlineAutocompleteQueryChangeDetail>) =>
            onQueryChange?.(event.detail.query, event.detail.trigger),
        )}
        on:itemselect={chained(
          rest["on:itemselect"],
          (event: CustomEvent<InlineAutocompleteItemSelectDetail>) => onItemSelect?.(event),
        )}
      >
        {children}
      </lu-inline-autocomplete>
    </InlineAutocompleteContext>
  );
}

function InputPart(props: InlineAutocompleteInputProps) {
  const ctx = useInlineAutocomplete();
  return (
    <Input
      autocomplete="off"
      {...props}
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="false"
      aria-haspopup="listbox"
      aria-controls={`${ctx.id}-list`}
      data-inline-control=""
      disabled={props.disabled || ctx.disabled() || undefined}
    />
  );
}

function TextareaPart(props: InlineAutocompleteTextareaProps) {
  const ctx = useInlineAutocomplete();
  return (
    <Textarea
      {...props}
      aria-autocomplete="list"
      aria-controls={`${ctx.id}-list`}
      data-inline-control=""
      disabled={props.disabled || ctx.disabled() || undefined}
    />
  );
}

function Popup({
  children,
  side,
  align,
  sideOffset,
  alignOffset,
  style,
  ...rest
}: InlineAutocompletePopupProps) {
  const ctx = useInlineAutocomplete();
  const inner = { ...ctx, popup: true };
  return (
    <InlineAutocompleteContext value={inner}>
      <div
        {...rest}
        {...placementAttrs({ side, align, sideOffset, alignOffset, style })}
        id={`${ctx.id}-popup`}
        popover="manual"
      >
        {children}
      </div>
    </InlineAutocompleteContext>
  );
}

function List({
  children,
  trigger,
  side,
  align,
  sideOffset,
  alignOffset,
  style,
  ...rest
}: InlineAutocompleteListProps) {
  const ctx = useInlineAutocomplete();
  const field = useField();
  const popover = () =>
    ctx.popup
      ? { style }
      : {
          popover: "manual" as const,
          ...placementAttrs({ side, align, sideOffset, alignOffset, style }),
        };
  return (
    <div
      aria-labelledby={labelledBy(field)}
      {...rest}
      {...popover()}
      id={rest.id ?? (trigger ? `${ctx.id}-list-${fragment(trigger)}` : `${ctx.id}-list`)}
      role="listbox"
      data-trigger={trigger}
    >
      {children}
    </div>
  );
}

function Group(props: InlineAutocompleteGroupProps) {
  useInlineAutocomplete();
  const id = useId();
  const group = { labelId: `${id}-label`, labels: signal(0) };
  return (
    <GroupContext value={group}>
      <GroupElement {...props} group={group} />
    </GroupContext>
  );
}

function GroupElement({
  group,
  trigger,
  children,
  ...rest
}: InlineAutocompleteGroupProps & { group: { labelId: string; labels: Signal<number> } }) {
  const content = isServer ? untrack(() => children) : undefined;
  return (
    <div
      aria-labelledby={group.labels() > 0 ? group.labelId : undefined}
      {...rest}
      role="group"
      data-trigger={trigger}
    >
      {isServer ? content : children}
    </div>
  );
}

function GroupLabel({ children, ...rest }: InlineAutocompleteGroupLabelProps) {
  const group = useContext(GroupContext);
  if (!group) throw notInside("InlineAutocomplete.GroupLabel", "<InlineAutocomplete.Group>");
  register(group.labels);
  return (
    <div role="presentation" {...rest} id={group.labelId}>
      {children}
    </div>
  );
}

function Item({
  children,
  value,
  label,
  keywords,
  disabled,
  ...rest
}: InlineAutocompleteItemProps) {
  const ctx = useInlineAutocomplete();
  return (
    <div
      {...rest}
      id={rest.id ?? `${ctx.id}-option-${fragment(value)}`}
      role="option"
      data-value={value}
      data-label={label}
      data-keywords={keywords}
      aria-disabled={disabled || undefined}
    >
      {children}
    </div>
  );
}

function Empty({ children, ...rest }: InlineAutocompleteEmptyProps) {
  const ctx = useInlineAutocomplete();
  return (
    <div {...rest} id={`${ctx.id}-empty`} role="status" hidden>
      {children}
    </div>
  );
}

function Status({ children, ...rest }: InlineAutocompleteStatusProps) {
  useInlineAutocomplete();
  return (
    <div {...rest} role="status">
      {children}
    </div>
  );
}

/**
 * Inline contextual autocomplete for `@mentions`, `/commands`, `$variables`, and similar inline
 * triggers inside a native `<input>` or `<textarea>`. Works in server HTML with zero hydration
 * (via `<lu-inline-autocomplete>`) and in async islands (`onTriggerChange`, `onQueryChange`,
 * `filter="none"`). Style with `.lu-inline-autocomplete` (sharing the selectable-item contract
 * with `Menu`, `Combobox`, and `Select`) or your own CSS.
 *
 * @example
 * <InlineAutocomplete.Root triggers={["@", "/"]} class="lu-inline-autocomplete">
 *   <InlineAutocomplete.Textarea placeholder="Type @ to mention or / for commands" class="lu-textarea" />
 *   <InlineAutocomplete.Popup>
 *     <InlineAutocomplete.List>
 *       <InlineAutocomplete.Group trigger="@">
 *         <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
 *         <InlineAutocomplete.Item value="@ada">Ada Lovelace</InlineAutocomplete.Item>
 *       </InlineAutocomplete.Group>
 *     </InlineAutocomplete.List>
 *     <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
 *   </InlineAutocomplete.Popup>
 * </InlineAutocomplete.Root>
 */
export const InlineAutocomplete = {
  Root,
  Input: InputPart,
  Textarea: TextareaPart,
  Popup,
  List,
  Group,
  GroupLabel,
  Item,
  Empty,
  Status,
};
