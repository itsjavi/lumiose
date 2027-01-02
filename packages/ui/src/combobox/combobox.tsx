// Combobox (decision-62, TASK-358): an input that filters a list of options, after the APG combobox
// pattern with list autocomplete and manual selection, and Base UI's anatomy. Root renders
// `<lu-combobox>`, a light-DOM, form-associated element whose script (combobox.script.ts) owns the
// behaviour: the server HTML carries the roles, the wiring and the selection, and the element's DOM
// is the state from then on. The `value` and `open` props drive it when they change, and its
// `change` and `openchange` events report back through `onValueChange` and `onOpenChange`. The
// input shows the selected option's label; the form gets its value. Ported from Timeless's
// approach (https://timeless.build).
import { NativeButton, type NativeProps } from "../native.tsx";
import { mergeRefs, liveProps, Box, ListItem, ListPart, type PartProps } from "../render.tsx";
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
import { later } from "lumiose/internal/server/later.ts";
import { LATER_START, SSRHtml } from "lumiose/internal/server/node.ts";
import type {
  ComboboxElement,
  ComboboxFilter,
  ComboboxOpenChangeDetail,
} from "./combobox.script.ts";
import comboboxScript from "./combobox.script.ts?client";
import { useInputId, describedBy, labelledBy, useField, useFormValues } from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { anchorName, placement, withStyle, type PlacementProps } from "../placement/placement.ts";
import { ComboboxContext, register, useCombobox, type ComboboxContextValue } from "./context.ts";
import { chained } from "../batched.ts";
import { notInside } from "../not-inside.ts";
import {
  createPickerList,
  useVirtualOptionItem,
  VIRTUAL_CONTROLLER,
  VirtualOptionListContext,
  type VirtualListRegistration,
} from "../virtualizer/option-list-context.ts";
import type { Without } from "../without.ts";

/** The value of a combobox: a string, or the selected strings with `multiple`. */
export type ComboboxValue<Multiple extends boolean | undefined> = Multiple extends true
  ? string[]
  : string;

/**
 * The element props Root passes to `<lu-combobox>` (`class`, `style`, `data-*`, events), without
 * the brand of intrinsic elements' props, so that `bind:value` and `bind:open` apply to Root.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<ComboboxElement> as K extends string ? K : never
  ]: JSX.HTMLProps<ComboboxElement>[K];
};

/**
 * `Combobox.Root` renders `<lu-combobox>`, the form control around the other parts.
 * `bind:value={signal}` stands in for `value` and `onValueChange`, `bind:open` for `open` and
 * `onOpenChange`.
 */
export interface ComboboxRootProps<Multiple extends boolean | undefined = false> extends Omit<
  ElementProps,
  "id" | "children" | "onChange"
> {
  /**
   * Selects the option with this value (with `multiple`, these values) when it changes. Pair it
   * with `onValueChange` to keep a signal in sync; leave both out and the combobox keeps its own
   * state. `""` (or `[]`) selects nothing.
   */
  value?: ComboboxValue<Multiple>;
  /** The selection at first, when `value` is left out. */
  defaultValue?: ComboboxValue<Multiple>;
  /** Called after the user chooses, removes or clears a value, with the new value. */
  onValueChange?: (value: ComboboxValue<Multiple>) => void;
  /**
   * Opens (`true`) or closes (`false`) the popup when it changes, in the browser. Pair it with
   * `onOpenChange`; server HTML always starts closed.
   */
  open?: boolean;
  /** Called after the popup opens or closes, whatever opened or closed it. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Several values can be selected: choosing an option toggles it, the popup stays open, and the
   * values show as `Combobox.Chips`. `value` is then an array.
   */
  multiple?: Multiple;
  /** The name the value is submitted under; with `multiple`, each value is its own entry. */
  name?: string;
  /** The form needs a value: the browser reports it empty, at the input, on submit. */
  required?: boolean;
  /** The combobox cannot be used: the input and the buttons are disabled. */
  disabled?: boolean;
  /**
   * How typing filters the options by their label: `"contains"` (default) or `"startsWith"`,
   * ignoring case and accents, or `"none"` to filter them yourself (async options).
   */
  filter?: ComboboxFilter;
  /** Shows at most this many matching options; a narrower query shows the rest. */
  limit?: number;
  /**
   * Resolves a selected value's display label when its option is not currently mounted (for
   * example, when scrolled out of a `VirtualList` or `VirtualGrid`).
   */
  itemToStringLabel?: (value: string) => string | undefined;
  /** The other parts: `Label`, `Input`, the buttons, `Chips`, and the `List` or `Popup`. */
  children?: JSX.Element;
}

/** The `<label>` of the input. */
export type ComboboxLabelProps = JSX.IntrinsicElements["label"];

/**
 * The `<input role="combobox">` the user types in. It shows the selected option's label, filters
 * the options and keeps focus while the arrows move through them.
 */
export type ComboboxInputProps = Without<JSX.IntrinsicElements["input"], "id" | "type" | "value">;

/**
 * A `<button>` that opens and closes the popup (`command="--toggle"`), out of the tab order: name
 * it with `aria-label` or its content.
 */
export type ComboboxTriggerProps = NativeProps<"button">;

/**
 * A `<button>` that clears the value and the text (`command="--clear"`), out of the tab order and
 * hidden while there is nothing to clear: name it with `aria-label` or its content.
 */
export type ComboboxClearProps = NativeProps<"button">;

/**
 * A `<div popover>` around the `List`, for an empty state, a status or anything else beside the
 * options. Without it, the `List` is the popup. Placed next to the input.
 */
export type ComboboxPopupProps = Without<PartProps<"Box", "div">, "id"> & PlacementProps;

/** The `<div role="listbox">` of options: the popup itself, unless it is inside a `Popup`. */
export type ComboboxListProps = Without<PartProps<"List", "div">, "id"> & PlacementProps;

/** A `<div role="option">`. */
export type ComboboxItemProps = Without<PartProps<"Item", "div">, "value"> & {
  /** The value the combobox takes, and submits, when the option is chosen. */
  value: string;
  /** The text the input shows and typing matches, when the option's text content is not it. */
  label?: string;
  /** The option cannot be chosen, and the arrow keys skip it (`aria-disabled`). */
  disabled?: boolean;
};

/** A `<div role="group">` of options, named by its `GroupLabel`; hidden while none matches. */
export type ComboboxGroupProps = PartProps<"Box", "div">;

/** A `<div role="presentation">` that names its group. */
export type ComboboxGroupLabelProps = Without<PartProps<"Box", "div">, "id">;

/**
 * A `<div role="status">` shown instead of the options when none matches the text; the popup stays
 * open to show it. Put it in a `Popup`, next to the `List`.
 */
export type ComboboxEmptyProps = Without<PartProps<"Box", "div">, "id">;

/**
 * A `<div role="status">` whose text changes are announced, for a loading or result-count
 * message. Put it in a `Popup`, next to the `List`.
 */
export type ComboboxStatusProps = PartProps<"Box", "div">;

/**
 * The `<div role="list">` of selected values, with `multiple`: a chip for each
 * one, a `<span role="listitem">` with the label and a remove button.
 */
export type ComboboxChipsProps = Without<JSX.IntrinsicElements["div"], "id" | "children"> & {
  /**
   * The remove buttons' name, before the value's label.
   * Defaults to the page's language (`"Remove"` in English).
   */
  removeLabel?: string;
};

const GroupContext = createContext<{ labelId: string; labels: Signal<number> }>();

const list = (value: string | readonly string[] | undefined): string[] =>
  value === undefined || value === "" ? [] : typeof value === "string" ? [value] : [...value];

/** An id fragment for a value: ids may not hold spaces. */
const fragment = (value: string) => encodeURIComponent(value).replaceAll("%", "_");

// Both the display and the fallback control read the same deferred label, even when its Item
// comes later or is outside a virtual list's first window. The renderer settles each label once.
function serverSelection(
  values: string[],
  multiple: boolean,
  resolve: ComboboxRootProps["itemToStringLabel"],
) {
  const items = new Map<string, string>();
  const labels = new Map(
    values.map((key) => [
      key,
      later(() => items.get(key) ?? resolve?.(key) ?? (multiple ? key : undefined)),
    ]),
  );
  return { items, label: (key: string) => labels.get(key) };
}

function Root<Multiple extends boolean | undefined = false>({
  value,
  defaultValue,
  onValueChange,
  open,
  onOpenChange,
  multiple,
  name,
  required,
  disabled,
  filter,
  limit,
  itemToStringLabel,
  children,
  "on:change": nativeChange,
  "on:openchange": nativeOpenChange,
  ...rest
}: ComboboxRootProps<Multiple>) {
  // The behaviour, on the server HTML and in islands; the page loads it once (decision-63).
  comboboxScript();
  const id = useId();
  // Inside a Field: the field's id, name, state and ARIA references (TASK-404).
  const field = useField();
  const host = ref<ComboboxElement>();
  // A failed submission's values (a Form's `values`) replace the default (TASK-430).
  const sent = useFormValues(
    untrack(() => name ?? field?.name()),
    untrack(() => disabled),
  );
  const initial = untrack(() => {
    const values =
      value === undefined && sent?.length ? sent.filter(Boolean) : list(value ?? defaultValue);
    return multiple ? [...new Set(values)] : values.slice(0, 1);
  });
  const selected = signal(initial);
  const selection =
    isServer && initial.length
      ? serverSelection(initial, !!multiple, itemToStringLabel)
      : undefined;
  const context: ComboboxContextValue = {
    id,
    list: untrack(createPickerList),
    inputId: useInputId(field, undefined, id),
    selected,
    selection,
    multiple: () => multiple === true,
    disabled: () => disabled === true || field?.disabled() === true,
    required: () => required === true,
    labels: signal(0),
    popup: false,
  };

  // The props drive the element when they change; its events report back, so a signal written by
  // a callback sees the same value again and nothing loops.
  effect(() => {
    const element = host();
    const wanted = value;
    if (!element?.isConnected || wanted === undefined) return;
    const values = list(wanted);
    const current = list(element.value);
    if (values.length !== current.length || values.some((v, i) => v !== current[i])) {
      element.value = wanted;
    }
    selected.set(values);
  });
  effect(() => {
    const element = host();
    const wanted = open;
    if (element?.isConnected && wanted !== undefined) element.open = wanted;
  });
  effect(() => {
    const element = host();
    if (element?.isConnected) element.itemToStringLabel = itemToStringLabel;
  });
  // A form reset puts the selection back without a `change`: it is reported (TASK-435).
  onFormReset(
    host,
    () => host()!.value,
    (next) => {
      selected.set(list(next));
      onValueChange?.(next as ComboboxValue<Multiple>);
    },
  );

  // These also carry the reset order and any off-screen selections to the script. It removes
  // only these inputs before taking over submission through ElementInternals.
  // WebKit matches the form for history restoration before upgrade. Keep these temporary
  // names out of that match so the browser restores the custom elements' values.
  const fallback = isServer
    ? initial.map((key) => (
        <input
          type="hidden"
          autocomplete="off"
          data-selection=""
          name={name ?? field?.name()}
          value={key}
          data-label={selection?.label(key)}
          disabled={context.disabled()}
        />
      ))
    : undefined;
  const handleChange = chained(
    () => nativeChange,
    () => {
      const next = host()!.value;
      selected.set(list(next));
      onValueChange?.(next as ComboboxValue<Multiple>);
    },
  );
  const handleOpenChange = chained(
    () => nativeOpenChange,
    (event: CustomEvent<ComboboxOpenChangeDetail>) => onOpenChange?.(event.detail.open),
  );

  return (
    <ComboboxContext value={context}>
      <lu-combobox
        {...rest}
        ref={host}
        id={id}
        name={name ?? field?.name()}
        required={required}
        disabled={context.disabled()}
        multiple={multiple}
        filter={filter}
        limit={limit}
        on:change={handleChange}
        on:openchange={handleOpenChange}
      >
        {isServer ? context.list.content(children) : children}
        {fallback}
      </lu-combobox>
    </ComboboxContext>
  );
}

// Each part spreads the caller's props first, so they override the defaults, and sets the wiring
// last, so the roles, ids, references and commands stay consistent between the parts.

function Label({ children, ...rest }: ComboboxLabelProps) {
  const combobox = useCombobox();
  // A caller's `id` names it; the listbox, after it, points at that (TASK-441 M39).
  if (rest.id) combobox.labelId = rest.id;
  register(combobox.labels);
  return (
    <label {...rest} id={combobox.labelId ?? `${combobox.id}-label`} for={combobox.inputId}>
      {children}
    </label>
  );
}

function Input({ style, ...rest }: ComboboxInputProps) {
  const combobox = useCombobox();
  const field = useField();
  // In an Autocomplete the input is the form control (name, required, its text); in a Combobox the
  // element is.
  const own = untrack(() => {
    const text = combobox.text;
    if (text) return { name: text.name(), required: text.required(), value: text.initial };
    const first = combobox.selected()[0];
    if (isServer && first && !combobox.multiple()) {
      return { value: combobox.selection?.label(first) };
    }
    return {};
  });
  return combobox.list.control(() => (
    <input
      autocomplete="off"
      spellcheck={false}
      aria-invalid={field?.invalid() ? "true" : undefined}
      {...rest}
      aria-describedby={describedBy(field, rest["aria-describedby"])}
      {...own}
      type="text"
      id={combobox.inputId}
      role="combobox"
      aria-autocomplete={combobox.text?.autocomplete ?? "list"}
      // The element holds `required`, but has no role: the input tells assistive technology.
      aria-required={combobox.required?.() ? "true" : undefined}
      aria-haspopup={combobox.list.role()}
      aria-expanded="false"
      aria-controls={`${combobox.id}-list`}
      disabled={combobox.disabled() || rest.disabled}
      style={withStyle(style, { "anchor-name": anchorName(combobox.id) })}
    />
  ));
}

function Trigger({ children, ...rest }: ComboboxTriggerProps) {
  const combobox = useCombobox();
  return combobox.list.control(() => (
    <NativeButton
      type="button"
      tabindex={-1}
      {...rest}
      disabled={combobox.disabled() || rest.disabled}
      // The popup it opens and closes, as the input says (TASK-454, L32).
      aria-haspopup={combobox.list.role()}
      aria-controls={`${combobox.id}-list`}
      aria-expanded="false"
      command="--toggle"
      commandfor={combobox.id}
    >
      {children}
    </NativeButton>
  ));
}

function Clear({ children, ...rest }: ComboboxClearProps) {
  const combobox = useCombobox();
  // The script shows and hides it from then on.
  const empty = untrack(() =>
    combobox.text ? !combobox.text.initial : combobox.selected().length === 0,
  );
  return (
    <NativeButton
      type="button"
      tabindex={-1}
      hidden={empty}
      {...rest}
      disabled={combobox.disabled() || rest.disabled}
      command="--clear"
      commandfor={combobox.id}
    >
      {children}
    </NativeButton>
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
}: ComboboxPopupProps) {
  const combobox = useCombobox();
  return (
    <ComboboxContext value={{ ...combobox, popup: true }}>
      <Box
        {...rest}
        id={`${combobox.id}-popup`}
        popover="manual"
        {...liveProps(() =>
          placement(
            { side, align, sideOffset, alignOffset, style },
            combobox.id,
            "bottom",
            "start",
          ),
        )}
      >
        {children}
      </Box>
    </ComboboxContext>
  );
}

function ListElement({
  combobox,
  field,
  listEl,
  children,
  side,
  align,
  sideOffset,
  alignOffset,
  style,
  ...rest
}: ComboboxListProps & {
  combobox: ComboboxContextValue;
  field: ReturnType<typeof useField>;
  listEl: ReturnType<typeof ref<HTMLElement>>;
}) {
  const content = isServer ? untrack(() => children) : undefined;
  // The listbox is the popover unless a Popup holds it. A function, so the placement and `style`
  // follow the props (TASK-477).
  const popover = () =>
    combobox.popup
      ? { style }
      : {
          popover: "manual" as const,
          ...placement(
            { side, align, sideOffset, alignOffset, style },
            combobox.id,
            "bottom",
            "start",
          ),
        };
  const { virtual, role } = untrack(() => combobox.list);
  const isGrid = () => role() === "grid";
  return (
    <ListPart
      // Named by the Label, or in a field by the field's (TASK-454, L32).
      aria-labelledby={
        combobox.labels() > 0 ? (combobox.labelId ?? `${combobox.id}-label`) : labelledBy(field)
      }
      {...rest}
      {...liveProps(() => popover())}
      ref={mergeRefs(listEl, rest.ref)}
      id={`${combobox.id}-list`}
      role={role()}
      data-virtual={virtual() ? "" : undefined}
      data-virtual-grid={isGrid() ? "" : undefined}
      aria-rowcount={isGrid() ? virtual()!.rows() : undefined}
      aria-colcount={isGrid() ? virtual()!.columns() : undefined}
      aria-multiselectable={combobox.multiple() || undefined}
    >
      {isServer ? content : children}
    </ListPart>
  );
}

function List(props: ComboboxListProps) {
  const combobox = useCombobox();
  const field = useField();
  const listEl = ref<HTMLElement>();
  const { virtual } = combobox.list;
  effect(() => {
    const el = listEl() as (HTMLElement & { [VIRTUAL_CONTROLLER]?: unknown }) | undefined;
    const reg = virtual();
    if (!el) return;
    if (reg) el[VIRTUAL_CONTROLLER] = reg.controller;
    else delete el[VIRTUAL_CONTROLLER];
  });
  const virtualCtx = {
    scroller: () => listEl() ?? null,
    register: (registration: VirtualListRegistration) => {
      virtual.set(registration);
      return () => {
        if (virtual() === registration) virtual.set(undefined);
      };
    },
  };
  return (
    <VirtualOptionListContext value={virtualCtx}>
      <ListElement {...props} combobox={combobox} field={field} listEl={listEl} />
    </VirtualOptionListContext>
  );
}

// Read the rendered option once, including async children and formatting. Lumiose escapes
// & and < in text. A deferred attribute's placeholder contains a quote and a tag opener,
// so remove that prefix before skipping tags and island markers.
function itemText(option: SSRHtml): string {
  return option.t
    .replaceAll(LATER_START, "")
    .replace(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^"'>])*>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&amp;", "&");
}

function Item({ children, value, label, disabled, ...rest }: ComboboxItemProps) {
  const combobox = useCombobox();
  const virtualItem = useVirtualOptionItem();
  const isGrid = () => virtualItem?.mode === "grid";
  const option = (
    <ListItem
      {...rest}
      // Nothing points at an option before the script highlights it: a caller's `id` names it.
      id={rest.id ?? `${combobox.id}-option-${fragment(value)}`}
      role={isGrid() ? "gridcell" : "option"}
      data-index={virtualItem ? virtualItem.index() : undefined}
      aria-setsize={virtualItem && !isGrid() ? virtualItem.count() : undefined}
      aria-posinset={virtualItem && !isGrid() ? virtualItem.index() + 1 : undefined}
      aria-colindex={virtualItem && isGrid() ? virtualItem.colIndex?.() : undefined}
      data-value={value}
      data-label={label}
      // An Autocomplete selects nothing: its options carry no `aria-selected` (TASK-454, L32).
      aria-selected={combobox.text ? undefined : combobox.selected().includes(value)}
      aria-disabled={disabled || undefined}
    >
      {children}
    </ListItem>
  );
  if (isServer && combobox.selection && combobox.selected().includes(value)) {
    const { items } = combobox.selection;
    const record = (node: JSX.Element) => {
      if (node instanceof SSRHtml) items.set(value, (label ?? itemText(node)).trim());
      return node;
    };
    return option instanceof Promise ? option.then(record) : record(option);
  }
  return option;
}

function Group(props: ComboboxGroupProps) {
  useCombobox();
  const id = useId();
  const group = { labelId: `${id}-label`, labels: signal(0) };
  return (
    <GroupContext value={group}>
      <GroupElement {...props} group={group} />
    </GroupContext>
  );
}

/** The group's `<div>`, inside its context, labelled by its `GroupLabel` if any. */
function GroupElement({
  group,
  children,
  ...rest
}: ComboboxGroupProps & { group: { labelId: string; labels: Signal<number> } }) {
  // The server writes the attributes before it renders the children, so it renders them first to
  // know whether a GroupLabel exists. The browser claims the group before its children (hydration
  // needs that order) and updates the reference when the label registers.
  const content = isServer ? untrack(() => children) : undefined;
  return (
    <Box aria-labelledby={group.labels() > 0 ? group.labelId : undefined} {...rest} role="group">
      {isServer ? content : children}
    </Box>
  );
}

function GroupLabel({ children, ...rest }: ComboboxGroupLabelProps) {
  const group = useContext(GroupContext);
  if (!group) throw notInside("Combobox.GroupLabel", "<Combobox.Group>");
  register(group.labels);
  return (
    <Box role="presentation" {...rest} id={group.labelId}>
      {children}
    </Box>
  );
}

function Empty({ children, ...rest }: ComboboxEmptyProps) {
  const combobox = useCombobox();
  // Shown by the script when no option matches.
  return (
    <Box {...rest} id={`${combobox.id}-empty`} role="status" hidden>
      {children}
    </Box>
  );
}

function Status({ children, ...rest }: ComboboxStatusProps) {
  useCombobox();
  return (
    <Box {...rest} role="status">
      {children}
    </Box>
  );
}

function Chips({ removeLabel, ...rest }: ComboboxChipsProps) {
  const combobox = useCombobox();
  // The script replaces server chips before hydration. With no selection it leaves the list
  // alone, so render the same empty div as the client, without a map's hydration markers.
  if (isServer && combobox.selection) {
    return (
      <div {...rest} id={`${combobox.id}-chips`} role="list" data-remove-label={removeLabel}>
        {combobox.selected().map((key) => (
          <span
            role="listitem"
            data-value={key}
            tabindex={-1}
            aria-label={combobox.selection?.label(key)}
          >
            <button type="button" value={key} tabindex={-1}>
              ×
            </button>
          </span>
        ))}
      </div>
    );
  }
  return <div {...rest} id={`${combobox.id}-chips`} role="list" data-remove-label={removeLabel} />;
}

/**
 * A text input that filters a list of options, for picking one value (or several, with
 * `multiple`) from many: the APG combobox pattern with list autocomplete, after Base UI's
 * Combobox. The input shows the option's label, the form gets its value. `<lu-combobox>`'s script
 * runs it, on server-rendered pages too. Unstyled: style the parts through `class` and
 * `[aria-expanded]`, `:popover-open`, `[aria-selected]`, `[aria-disabled]`, `[data-highlighted]`.
 *
 * @example
 * <Combobox.Root name="city" bind:value={city}>
 *   <Combobox.Label>City</Combobox.Label>
 *   <Combobox.Input placeholder="Search cities" />
 *   <Combobox.List>
 *     <Combobox.Item value="ber">Berlin</Combobox.Item>
 *     <Combobox.Item value="lis">Lisbon</Combobox.Item>
 *   </Combobox.List>
 * </Combobox.Root>
 */
export const Combobox = {
  Root,
  Label,
  Input,
  Trigger,
  Clear,
  Chips,
  Popup,
  List,
  Item,
  Group,
  GroupLabel,
  Empty,
  Status,
};
