// Command (decision-62, decision-91, TASK-634): a modular, filterable command and action list
// that renders inline by default, supports button-triggered top-layer popover mode (`Trigger` +
// `Popup` with `bind:open`), and composes directly inside `Dialog.Popup` with no separate
// `Command.Dialog` wrapper. `<lu-command>` (command.script.ts, decision-63) owns filtering,
// keyboard navigation, grouping, empty states, and popover lifecycle.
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
  CommandElement,
  CommandFilterFn,
  CommandFilterItem,
  CommandFilterMode,
  CommandOpenChangeDetail,
  CommandSelectDetail,
} from "./command.script.ts";
import commandScript from "./command.script.ts?client";
import { anchorName, placement, withStyle, type PlacementProps } from "../placement/placement.ts";
import { register } from "../combobox/context.ts";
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

export type { CommandFilterFn, CommandFilterItem, CommandFilterMode };

/** How typing filters command items: a built-in mode, `"none"`, or a custom predicate. */
export type CommandFilter = CommandFilterMode | CommandFilterFn;

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Command's element, rendered by `Command.Root`. Properties `value`, `open`, `disabled`,
       * `loop`, `filterFn`; events `input`, `openchange`, `itemselect`.
       */
      "lu-command": JSX.HTMLProps<CommandElement> & {
        disabled?: boolean;
        filter?: CommandFilterMode;
        loop?: boolean | "false";
      };
    }
  }
}

type ElementProps = {
  [
    K in keyof JSX.HTMLProps<CommandElement> as K extends string ? K : never
  ]: JSX.HTMLProps<CommandElement>[K];
};

/**
 * `Command.Root` renders `<lu-command>` around the command parts. Inline by default; add
 * `Command.Trigger` and `Command.Popup` for popover mode, or place inside `Dialog.Popup` for a
 * modal command palette. `bind:value` syncs the search query; `bind:open` syncs popover state.
 */
export interface CommandRootProps extends Without<ElementProps, "id" | "children" | "onSelect"> {
  /** Controlled search query text. Pair with `onValueChange` (or use `bind:value`). */
  value?: string;
  /** Initial search query text when `value` is omitted. */
  defaultValue?: string;
  /** Called whenever the search query changes (typing, clearing with Escape). */
  onValueChange?: (value: string) => void;
  /** Controls the popover state in `Trigger` + `Popup` mode. Pair with `onOpenChange`. */
  open?: boolean;
  /** Called after the popover opens or closes in `Trigger` + `Popup` mode. */
  onOpenChange?: (open: boolean) => void;
  /**
   * How typing filters items: `"contains"` (default), `"startsWith"`, `"none"` (external/async
   * filtering), or a custom `(item, query) => boolean` predicate (islands).
   */
  filter?: CommandFilter;
  /** Whether Arrow navigation wraps from the last item to the first and back. Default `true`. */
  loop?: boolean;
  /** Disables interaction, filtering, and opening the popover. */
  disabled?: boolean;
  /** Called when any enabled item or link item is activated, with its `value`. */
  onSelect?: (value: string) => void;
  /** Command parts: `Trigger`, `Popup`, `Input`, `List`, `Empty`, `Status`, `Group`, `Item`, etc. */
  children?: JSX.Element;
}

/** A `<button>` that toggles `Command.Popup` (`popovertarget`, `aria-haspopup="dialog"`). */
export type CommandTriggerProps = JSX.IntrinsicElements["button"];

/** A `<div popover role="dialog">` anchored to `Command.Trigger` for popover mode. */
export type CommandPopupProps = Without<JSX.IntrinsicElements["div"], "id"> & PlacementProps;

/** The `<input role="combobox">` that filters the command list and holds keyboard focus. */
export type CommandInputProps = Without<JSX.IntrinsicElements["input"], "type" | "value">;

/** The `<div role="listbox">` container for groups, items, link items, and separators. */
export type CommandListProps = Without<JSX.IntrinsicElements["div"], "id">;

/** A `<div role="status">` shown automatically when no items match the current query. */
export type CommandEmptyProps = Without<JSX.IntrinsicElements["div"], "id">;

/** A `<div role="status">` for loading or result-count announcements. */
export type CommandStatusProps = JSX.IntrinsicElements["div"];

/** A `<div role="group">` of items, named by its `Command.GroupLabel`. */
export type CommandGroupProps = JSX.IntrinsicElements["div"];

/** A `<div role="presentation">` heading that labels its enclosing `Command.Group`. */
export type CommandGroupLabelProps = JSX.IntrinsicElements["div"];

/** An interactive action item (`<div role="option">`). */
export type CommandItemProps = Without<JSX.IntrinsicElements["div"], "onSelect"> & {
  /** Unique identifier passed to `onSelect` and matched when filtering. */
  value: string;
  /** Display label used for filtering when the visible text differs. */
  label?: string;
  /** Extra search terms matched when filtering. */
  keywords?: readonly string[];
  /** Marks the item unavailable (`aria-disabled="true"`); arrows skip it. */
  disabled?: boolean;
  /** Closes `Command.Popup` when activated in popover mode. Default `true`. */
  closeOnSelect?: boolean;
  /** Called when this item is activated via click or Enter, with its `value`. */
  onSelect?: (value: string) => void;
};

/** A navigation link item (`<a role="option">`). Modified clicks keep the popover open. */
export type CommandLinkItemProps = Without<JSX.IntrinsicElements["a"], "onSelect"> & {
  /** Optional identifier passed to `onSelect`; defaults to `href`. */
  value?: string;
  /** Display label used for filtering when the visible text differs. */
  label?: string;
  /** Extra search terms matched when filtering. */
  keywords?: readonly string[];
  /** Marks the link unavailable (`aria-disabled="true"`); arrows skip it. */
  disabled?: boolean;
  /** Closes `Command.Popup` when activated in popover mode. Default `true`. */
  closeOnSelect?: boolean;
  /** Called when this link is activated via click or Enter, with its `value`. */
  onSelect?: (value: string) => void;
};

/** A decorative divider hairline (`<div role="presentation">`) between groups or items. */
export type CommandSeparatorProps = JSX.IntrinsicElements["div"];

/** A decorative keyboard shortcut hint (`<span aria-hidden="true">`) aligned at inline end. */
export type CommandShortcutProps = JSX.IntrinsicElements["span"];

interface CommandContextValue {
  id: string;
  list: ReturnType<typeof createPickerList>;
  inputId: string;
  listId: string;
  popupId: string;
  triggerId: string;
  customTriggerId?: string;
  emptyId: string;
  disabled: () => boolean;
  initialQuery: string | undefined;
  triggerIds: Signal<number>;
}

const CommandContext = createContext<CommandContextValue>();
const GroupContext = createContext<{ labelId: string; labels: Signal<number> }>();

function useCommand(): CommandContextValue {
  const ctx = useContext(CommandContext);
  if (!ctx) throw notInside("Command parts", "<Command.Root>");
  return ctx;
}

function Root({
  value,
  defaultValue,
  onValueChange,
  open,
  onOpenChange,
  filter,
  loop,
  disabled,
  onSelect,
  children,
  ...rest
}: CommandRootProps) {
  commandScript();
  const id = useId();
  const host = ref<CommandElement>();
  const filterMode = () => (typeof filter === "function" ? "contains" : filter);
  const context: CommandContextValue = {
    id,
    list: untrack(createPickerList),
    inputId: `${id}-input`,
    listId: `${id}-list`,
    popupId: `${id}-popup`,
    triggerId: `${id}-trigger`,
    emptyId: `${id}-empty`,
    disabled: () => disabled === true,
    initialQuery: untrack(() => value ?? defaultValue),
    triggerIds: signal(0),
  };

  effect(() => {
    const element = host();
    const wanted = value;
    if (element?.isConnected && wanted !== undefined && element.value !== wanted) {
      element.value = wanted;
    }
  });
  effect(() => {
    const element = host();
    const wanted = open;
    if (element?.isConnected && wanted !== undefined) element.open = wanted;
  });
  effect(() => {
    const element = host();
    if (!element?.isConnected) return;
    element.filterFn = typeof filter === "function" ? filter : undefined;
  });

  return (
    <CommandContext value={context}>
      <lu-command
        {...rest}
        ref={host}
        id={id}
        disabled={disabled}
        filter={filterMode()}
        loop={loop === false ? "false" : undefined}
        on:input={chained(rest["on:input"], (event: Event) => {
          const input = host()?.input;
          if (input && event.target === input) onValueChange?.(input.value);
        })}
        on:openchange={chained(
          rest["on:openchange"],
          (event: CustomEvent<CommandOpenChangeDetail>) => onOpenChange?.(event.detail.open),
        )}
        on:itemselect={chained(rest["on:itemselect"], (event: CustomEvent<CommandSelectDetail>) =>
          onSelect?.(event.detail.value),
        )}
      >
        {isServer ? context.list.content(children) : children}
      </lu-command>
    </CommandContext>
  );
}

function Trigger({ children, style, ...rest }: CommandTriggerProps) {
  const command = useCommand();
  if (rest.id) command.customTriggerId = rest.id;
  register(command.triggerIds);
  return (
    <button
      type="button"
      {...rest}
      id={rest.id ?? command.triggerId}
      popovertarget={command.popupId}
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls={command.popupId}
      disabled={command.disabled() || rest.disabled}
      style={withStyle(style, { "anchor-name": anchorName(command.id) })}
    >
      {children}
    </button>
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
}: CommandPopupProps) {
  const command = useCommand();
  return (
    <div
      aria-modal="false"
      aria-labelledby={
        rest["aria-label"] || rest["aria-labelledby"]
          ? undefined
          : (command.customTriggerId ?? command.triggerId)
      }
      {...rest}
      role="dialog"
      id={command.popupId}
      popover="auto"
      {...placement({ side, align, sideOffset, alignOffset, style }, command.id, "bottom", "start")}
    >
      {isServer ? command.list.content(children) : children}
    </div>
  );
}

function Input(props: CommandInputProps) {
  const command = useCommand();
  return command.list.control(() => (
    <input
      autocomplete="off"
      spellcheck={false}
      {...props}
      type="text"
      id={props.id ?? command.inputId}
      value={untrack(() => command.initialQuery)}
      role="combobox"
      aria-autocomplete="list"
      aria-haspopup={command.list.role()}
      aria-expanded="true"
      aria-controls={command.listId}
      disabled={command.disabled() || props.disabled}
    />
  ));
}

function ListElement({
  command,
  listEl,
  children,
  ...rest
}: CommandListProps & {
  command: CommandContextValue;
  listEl: ReturnType<typeof ref<HTMLElement>>;
}) {
  const content = isServer ? untrack(() => children) : undefined;
  const { virtual, role } = untrack(() => command.list);
  const isGrid = () => role() === "grid";
  return (
    <div
      {...rest}
      ref={listEl}
      id={command.listId}
      role={role()}
      data-virtual={virtual() ? "" : undefined}
      data-virtual-grid={isGrid() ? "" : undefined}
      aria-rowcount={isGrid() ? virtual()!.rows() : undefined}
      aria-colcount={isGrid() ? virtual()!.columns() : undefined}
    >
      {isServer ? content : children}
    </div>
  );
}

function List(props: CommandListProps) {
  const command = useCommand();
  const listEl = ref<HTMLElement>();
  const { virtual } = command.list;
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
      <ListElement {...props} command={command} listEl={listEl} />
    </VirtualOptionListContext>
  );
}

function Empty({ children, ...rest }: CommandEmptyProps) {
  const command = useCommand();
  return (
    <div {...rest} id={command.emptyId} role="status" hidden>
      {children}
    </div>
  );
}

function Status({ children, ...rest }: CommandStatusProps) {
  useCommand();
  return (
    <div {...rest} role="status">
      {children}
    </div>
  );
}

function GroupElement({
  group,
  children,
  ...rest
}: CommandGroupProps & { group: { labelId: string; labels: Signal<number> } }) {
  const content = isServer ? untrack(() => children) : undefined;
  return (
    <div aria-labelledby={group.labels() > 0 ? group.labelId : undefined} {...rest} role="group">
      {isServer ? content : children}
    </div>
  );
}

function Group(props: CommandGroupProps) {
  useCommand();
  const id = useId();
  const group = { labelId: `${id}-label`, labels: signal(0) };
  return (
    <GroupContext value={group}>
      <GroupElement {...props} group={group} />
    </GroupContext>
  );
}

function GroupLabel({ children, ...rest }: CommandGroupLabelProps) {
  const group = useContext(GroupContext);
  if (!group) throw notInside("Command.GroupLabel", "<Command.Group>");
  if (rest.id) group.labelId = rest.id;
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
  closeOnSelect,
  onSelect,
  ...rest
}: CommandItemProps) {
  useCommand();
  const itemId = useId();
  const virtualItem = useVirtualOptionItem();
  const isGrid = () => virtualItem?.mode === "grid";
  return (
    <div
      {...rest}
      id={rest.id ?? itemId}
      role={isGrid() ? "gridcell" : "option"}
      data-index={virtualItem ? virtualItem.index() : undefined}
      aria-setsize={virtualItem && !isGrid() ? virtualItem.count() : undefined}
      aria-posinset={virtualItem && !isGrid() ? virtualItem.index() + 1 : undefined}
      aria-colindex={virtualItem && isGrid() ? virtualItem.colIndex?.() : undefined}
      data-value={value}
      data-label={label}
      data-keywords={keywords?.length ? keywords.join("\n") : undefined}
      data-close-on-select={closeOnSelect === false ? "false" : undefined}
      aria-disabled={disabled || undefined}
      on:itemselect={chained(rest["on:itemselect"], (event: CustomEvent<CommandSelectDetail>) =>
        onSelect?.(event.detail.value),
      )}
    >
      {children}
    </div>
  );
}

function LinkItem({
  children,
  value,
  label,
  keywords,
  disabled,
  closeOnSelect,
  onSelect,
  href,
  ...rest
}: CommandLinkItemProps) {
  const command = useCommand();
  const unavailable = () => command.disabled() || disabled;
  const itemId = useId();
  const virtualItem = useVirtualOptionItem();
  const isGrid = () => virtualItem?.mode === "grid";
  const resolved = () => value ?? href ?? "";
  return (
    <a
      {...rest}
      href={unavailable() ? undefined : href}
      id={rest.id ?? itemId}
      role={isGrid() ? "gridcell" : "option"}
      data-index={virtualItem ? virtualItem.index() : undefined}
      aria-setsize={virtualItem && !isGrid() ? virtualItem.count() : undefined}
      aria-posinset={virtualItem && !isGrid() ? virtualItem.index() + 1 : undefined}
      aria-colindex={virtualItem && isGrid() ? virtualItem.colIndex?.() : undefined}
      data-value={resolved()}
      data-label={label}
      data-keywords={keywords?.length ? keywords.join("\n") : undefined}
      data-close-on-select={closeOnSelect === false ? "false" : undefined}
      aria-disabled={unavailable() || undefined}
      on:itemselect={chained(rest["on:itemselect"], (event: CustomEvent<CommandSelectDetail>) =>
        onSelect?.(event.detail.value),
      )}
    >
      {children}
    </a>
  );
}

function Separator(props: CommandSeparatorProps) {
  useCommand();
  // Decorative inside `role="listbox"`: ARIA forbids `role="separator"` as a listbox child.
  return <div {...props} role="presentation" data-separator="" />;
}

function Shortcut({ children, ...rest }: CommandShortcutProps) {
  useCommand();
  return (
    <span {...rest} aria-hidden="true" data-shortcut="">
      {children}
    </span>
  );
}

/**
 * A modular, filterable command and action list (inline by default, button-triggered popover via
 * `Trigger` and `Popup`, or composed inside `Dialog.Popup` for a modal command palette).
 * `<lu-command>` handles filtering, keywords, groups, keyboard navigation, and popover dismissal
 * on server-rendered pages and in islands. Unstyled: style parts with `class` and
 * `[data-highlighted]`, `[aria-disabled]`, `[aria-expanded]`, `:popover-open`, `[hidden]`.
 *
 * @example
 * <Command.Root class="lu-command">
 *   <Command.Input placeholder="Type a command…" aria-label="Search commands" />
 *   <Command.List aria-label="Commands">
 *     <Command.Group>
 *       <Command.GroupLabel>Actions</Command.GroupLabel>
 *       <Command.Item value="new">New file<Command.Shortcut>⌘N</Command.Shortcut></Command.Item>
 *     </Command.Group>
 *   </Command.List>
 *   <Command.Empty>No results found.</Command.Empty>
 * </Command.Root>
 */
export const Command = {
  Root,
  Trigger,
  Popup,
  Input,
  List,
  Empty,
  Status,
  Group,
  GroupLabel,
  Item,
  LinkItem,
  Separator,
  Shortcut,
};
