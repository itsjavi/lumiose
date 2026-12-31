// Internal coordination context between list/grid pickers (Combobox, Autocomplete, Command) and
// VirtualList / VirtualGrid (decision-91, TASK-639). Keeps non-virtualized pickers at zero extra
// runtime cost: client scripts never import this module or virtualizer.ts; they only read the
// controller attached via `VIRTUAL_CONTROLLER` when `[data-virtual]` is present on the listbox.
import { createContext, isServer, signal, useContext } from "lumiose";
import type { JSX } from "lumiose/jsx-runtime";

/** Controller exposed on a virtualized `[role=listbox]` / `[role=grid]` element for client scripts. */
export interface VirtualOptionController {
  /** Total number of items in the current (filtered) dataset. */
  count(): number;
  /** Number of columns (`1` for VirtualList, `>= 1` for VirtualGrid). */
  columns(): number;
  /** `"list"` for VirtualList, `"grid"` for VirtualGrid. */
  mode: "list" | "grid";
  /** Current logical active item index (`-1` when none). */
  activeIndex(): number;
  /** Sets the logical active item index (pins its row so `aria-activedescendant` stays mounted). */
  setActive(index: number): void;
  /** Scrolls the scroller to show item `index`. */
  scrollToIndex(index: number, align?: "auto" | "center" | "start" | "end"): void;
  /** Finds the logical index of an item by its value/key (`-1` when absent). */
  indexOfValue?(value: string): number;
  /** Page jump size in rows (derived from viewport / item size). */
  pageSize(): number;
  /** Resolves an item's rendered element if currently mounted (by `data-index`). */
  elementAt(index: number): HTMLElement | null;
}

/** Property name shared with client scripts (`combobox.script.ts`, `command.script.ts`). */
export const VIRTUAL_CONTROLLER = "luVirtual";

/** Read the attached controller from a listbox/grid element, if virtualized. */
export function getVirtualController(
  list: Element | null | undefined,
): VirtualOptionController | undefined {
  if (!list) return undefined;
  return (list as Element & { [VIRTUAL_CONTROLLER]?: VirtualOptionController })[VIRTUAL_CONTROLLER];
}

/** Registration payload sent by VirtualList / VirtualGrid to its enclosing picker List. */
export interface VirtualListRegistration {
  mode: "list" | "grid";
  count: () => number;
  columns: () => number;
  rows: () => number;
  controller: VirtualOptionController;
}

/** Context provided by Combobox.List, Autocomplete.List, and Command.List. */
export interface VirtualOptionListContextValue {
  /** Returns the scrollable listbox/grid DOM element once mounted. */
  scroller: () => HTMLElement | null;
  /** Registers a VirtualList or VirtualGrid; returns an unregister cleanup function. */
  register: (registration: VirtualListRegistration) => () => void;
}

/** Per-item context provided by VirtualList / VirtualGrid around each rendered child. */
export interface VirtualOptionItemContextValue {
  /** Logical item index within the full filtered dataset (`0`-based). */
  index: () => number;
  /** Full filtered dataset length. */
  count: () => number;
  /** `"list"` or `"grid"`. */
  mode: "list" | "grid";
  /** `1`-based row index (grid mode). */
  rowIndex?: () => number;
  /** `1`-based column index (grid mode). */
  colIndex?: () => number;
}

export const VirtualOptionListContext = createContext<VirtualOptionListContextValue>();
export const VirtualOptionItemContext = createContext<VirtualOptionItemContextValue>();

export function useVirtualOptionList(): VirtualOptionListContextValue | undefined {
  return useContext(VirtualOptionListContext);
}

export function useVirtualOptionItem(): VirtualOptionItemContextValue | undefined {
  return useContext(VirtualOptionItemContext);
}

/** The input and trigger can precede the List that registers the picker layout. */
export function createPickerList() {
  const virtual = signal<VirtualListRegistration | undefined>(undefined);
  const role = () => (virtual()?.mode === "grid" ? "grid" : "listbox");

  // Like Field's label, refresh earlier server siblings by identity after the children
  // have rendered. In an island the same role binding follows registration directly.
  let controls: Map<JSX.Element, () => JSX.Element> | undefined;
  function control(render: () => JSX.Element) {
    const part = render();
    if (isServer && !virtual()) (controls ??= new Map()).set(part, render);
    return part;
  }
  function content(part: JSX.Element): JSX.Element {
    if (!controls || role() !== "grid") return part;
    if (Array.isArray(part)) return part.map(content);
    const render = controls.get(part);
    return render ? render() : part;
  }
  return { virtual, role, control, content };
}
