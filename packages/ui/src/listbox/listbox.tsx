import {
  createContext,
  effect,
  isServer,
  onCleanup,
  ref,
  signal,
  untrack,
  useContext,
  useId,
  type Signal,
} from "lumiose";
import { chained } from "../batched.ts";
import { describedBy, labelledBy, useField, useFormValues } from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { notInside } from "../not-inside.ts";
import type { Without } from "../without.ts";
import type { ListboxElement } from "./listbox.script.ts";
import listboxScript from "./listbox.script.ts?client";

/** One value by default, or all selected values with `multiple`. */
export type ListboxValue<Multiple extends boolean | undefined> = Multiple extends true
  ? string[]
  : string;

type ElementProps = {
  [
    K in keyof JSX.HTMLProps<ListboxElement> as K extends string ? K : never
  ]: JSX.HTMLProps<ListboxElement>[K];
};

/** The form control around the label and the list. */
export interface ListboxRootProps<Multiple extends boolean | undefined = false> extends Without<
  ElementProps,
  "children" | "onChange"
> {
  /** The current selection. Pair with `onValueChange` or use `bind:value`. */
  value?: ListboxValue<Multiple>;
  /** Initial selection when value is omitted. */
  defaultValue?: ListboxValue<Multiple>;
  /** Receives the selection after a user change or a form reset. */
  onValueChange?: (value: ListboxValue<Multiple>) => void;
  /** Allow more than one selected option. Default: `false`. */
  multiple?: Multiple;
  /** Submit one form entry under this name for each selected option. */
  name?: string;
  /** Disable the whole list and omit it from form submission. */
  disabled?: boolean;
  /** The label and the list. */
  children?: JSX.Element;
}

/** Visible name of the list. */
export type ListboxLabelProps = JSX.IntrinsicElements["div"];
/** The focusable list of options. */
export type ListboxListProps = JSX.IntrinsicElements["div"];
/** An option with a unique value. */
export type ListboxItemProps = Without<JSX.IntrinsicElements["div"], "value"> & {
  /** A nonempty string, unique in this list. */
  value: string;
  /** Skip this option during navigation and selection. */
  disabled?: boolean;
};
/** A group of options. */
export type ListboxGroupProps = JSX.IntrinsicElements["div"];
/** The visible name of a group. */
export type ListboxGroupLabelProps = JSX.IntrinsicElements["div"];

type LabelId = Signal<string | undefined>;
const GroupContext = createContext<LabelId>();
const Context = createContext<{
  label: LabelId;
  multiple: () => boolean;
  disabled: () => boolean;
  name: () => string | undefined;
  selected: () => readonly string[];
}>();

function useListbox() {
  const box = useContext(Context);
  if (!box) throw notInside("Listbox parts", "<Listbox.Root>");
  return box;
}

const values = (value: string | string[] | undefined) =>
  typeof value === "string" ? (value ? [value] : []) : (value ?? []);

function Root<Multiple extends boolean | undefined = false>({
  value,
  defaultValue,
  onValueChange,
  multiple,
  name,
  disabled,
  children,
  "on:change": nativeChange,
  ...rest
}: ListboxRootProps<Multiple>) {
  listboxScript();
  const host = ref<ListboxElement>();
  const field = useField();
  const fieldName = () => name ?? field?.name();
  const sent = useFormValues(
    untrack(fieldName),
    untrack(() => disabled),
  );
  const selected = signal(
    untrack(() => {
      const initial = value === undefined && sent ? sent : values(value ?? defaultValue);
      return multiple ? initial : initial.slice(0, 1);
    }),
  );
  const box = {
    label: signal<string | undefined>(undefined),
    multiple: () => multiple === true,
    disabled: () => disabled === true || field?.disabled() === true,
    name: fieldName,
    selected,
  };
  effect(() => {
    const element = host();
    const next = value;
    if (!element?.isConnected || next === undefined) return;
    element.value = next;
    selected.set(values(next));
  });
  const report = (next: string | string[]) => {
    selected.set(values(next));
    onValueChange?.(next as ListboxValue<Multiple>);
  };
  onFormReset(host, () => host()!.value, report);
  const change = chained(
    () => nativeChange,
    () => report(host()!.value),
  );
  return (
    <Context value={box}>
      <lu-listbox
        {...rest}
        ref={host}
        name={fieldName()}
        multiple={multiple}
        disabled={box.disabled()}
        on:change={change}
      >
        {children}
      </lu-listbox>
    </Context>
  );
}

function useLabel(label: LabelId, own: () => string | undefined) {
  const generated = useId();
  const id = () => own() ?? generated;
  label.set(untrack(id));
  effect(() => label.set(id()));
  onCleanup(() => label.set(undefined));
  return id;
}

function Label({ id, children, ...rest }: ListboxLabelProps) {
  const label = useLabel(useListbox().label, () => id);
  return (
    <div {...rest} id={label()} data-label="">
      {children}
    </div>
  );
}

function List({ children, ...rest }: ListboxListProps) {
  const box = useListbox();
  const field = useField();
  return (
    <div
      aria-labelledby={box.label() ?? labelledBy(field)}
      {...rest}
      aria-describedby={describedBy(field, rest["aria-describedby"])}
      role="listbox"
      tabindex={box.disabled() ? -1 : 0}
      aria-disabled={box.disabled() || undefined}
      aria-multiselectable={box.multiple() || undefined}
    >
      {children}
    </div>
  );
}

function Item({ value, disabled, children, ...rest }: ListboxItemProps) {
  const box = useListbox();
  const id = useId();
  const selected = () => !disabled && box.selected().includes(value);
  // Keep the server-only input outside the reactive children expression. Its removal
  // during upgrade must leave the same hydration markers as the client render.
  const fallback = untrack(() =>
    isServer && selected() && box.name() ? (
      <input
        type="hidden"
        data-selection=""
        autocomplete="off"
        disabled={box.disabled()}
        name={box.name()}
        value={value}
      />
    ) : null,
  );
  return (
    <div
      {...rest}
      id={rest.id ?? id}
      role="option"
      data-value={value}
      aria-selected={selected()}
      aria-disabled={disabled || undefined}
    >
      {children}
      {fallback}
    </div>
  );
}

function Group(props: ListboxGroupProps) {
  useListbox();
  const label = signal<string | undefined>(undefined);
  return (
    <GroupContext value={label}>
      <GroupElement {...props} />
    </GroupContext>
  );
}

function GroupElement({ children, ...rest }: ListboxGroupProps) {
  const label = useContext(GroupContext)!;
  // Render the server children first so the group's accessible name is known.
  const content = isServer ? untrack(() => children) : undefined;
  return (
    <div aria-labelledby={label()} {...rest} role="group">
      {isServer ? content : children}
    </div>
  );
}

function GroupLabel({ id, children, ...rest }: ListboxGroupLabelProps) {
  const group = useContext(GroupContext);
  if (!group) throw notInside("Listbox.GroupLabel", "<Listbox.Group>");
  const label = useLabel(group, () => id);
  return (
    <div {...rest} role="presentation" id={label()}>
      {children}
    </div>
  );
}

/** An always-visible list for picking one or several values. */
export const Listbox = { Root, Label, List, Item, Group, GroupLabel };
