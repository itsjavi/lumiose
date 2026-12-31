// VirtualList, VirtualGrid and VirtualTable (TASK-565, decision-84): thin components on
// createVirtualizer for the three layouts a long collection takes, each rendering its container
// and one element per item, which carries the item's key, its place and its ARIA; the children
// function renders the element's content.
//
// - Rows are keyed by `itemKey`, so a kept row keeps its DOM and its components while its item
//   updates in place (decision-83): the children function runs once per row, with an item whose
//   `item` and `index` are getters, read like props.
// - Before mount (the server, hydration) the first `initial` items render in flow; once mounted the
//   list and the grid place them, keeping the same keyed elements, and the table fills its spacer
//   rows.
import { computed, effect, onCleanup, signal, untrack } from "lumiose";
import { createVirtualizer, type Virtualizer } from "./virtualizer.ts";
import {
  useVirtualOptionList,
  VirtualOptionItemContext,
  type VirtualOptionController,
} from "./option-list-context.ts";

export { createVirtualizer } from "./virtualizer.ts";
export type {
  Virtualizer,
  VirtualizerOptions,
  VirtualizerScrollOptions,
  VirtualizerValue,
} from "./virtualizer.ts";
import type { Without } from "../without.ts";

/** What the children function gets: the item and its index, read like props (getters). */
export interface VirtualItem<T> {
  readonly item: T;
  readonly index: number;
}

/** The props the three components share. */
export interface VirtualProps<T> {
  /** The items. */
  items: readonly T[];
  /** The item's identity, such as its record's id: a kept key keeps its row. */
  itemKey: (item: T) => string | number;
  /** Renders an item's content, once per row: read `row.item` and `row.index` where they are used. */
  children: (row: VirtualItem<T>) => JSX.Element;
  /**
   * A row's size along the scroll axis, in px: fixed, or with `measure` the estimate of a row not
   * measured yet. A function gets the row's index.
   */
  size: number | ((row: number) => number);
  /** Measures the rendered rows: their sizes replace `size`. */
  measure?: boolean;
  /** Rows rendered past each edge of the viewport. Default 4. */
  overscan?: number;
  /** The element that scrolls. Default: the window. */
  scroller?: () => Element | null | undefined;
  /** Items to render before mount. Defaults to an estimated viewport. Pass 0 for none. */
  initial?: number;
  /** Receives the virtualizer, for `scrollToIndex()`. */
  virtualizer?: (virtualizer: Virtualizer) => void;
}

/**
 * The window's items, in order: a new array when the window or the items change, which the keyed
 * rows reconcile against (an array of indexes would keep rows by position).
 */
const shownOf = <T,>(virtualizer: Virtualizer, items: () => readonly T[], measure?: boolean) => {
  let box: HTMLElement | undefined;
  const shown = computed(() => {
    // Capture focus before keyed reconciliation. Even moving a surviving row with insertBefore
    // can blur its controls. Wait for the DOM to settle and respect any explicit focus transfer.
    const active = box?.ownerDocument.activeElement;
    if (box && active && active !== box && box.contains(active) && active instanceof HTMLElement) {
      const container = box;
      queueMicrotask(() => {
        const doc = container.ownerDocument;
        if (!container.isConnected || doc.activeElement !== doc.body) return;
        const target = container.tagName === "TBODY" ? container.closest("table")! : container;
        if (container.contains(active)) {
          active.focus({ preventScroll: true });
        } else {
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      });
    }
    return virtualizer.items().map((index) => items()[index]!);
  });
  // Register measurement at the JSX ref, after the keyed rows have their render effect.
  const ref = () => {
    const register = containerRef(virtualizer, shown, measure);
    return (element: HTMLElement) => {
      box = element;
      register(element);
    };
  };
  return { shown, ref };
};

/**
 * The getters a row's children function reads. The item goes through a computed, which tracks the
 * row's item as any read does: a binding that reads the item lazily, as decision-83's rows let it,
 * misses the item's change when it also reads a computed the same write leaves unchanged, such as
 * the index (TASK-567).
 */
const rowOf = <T,>(item: () => T, index: () => number): VirtualItem<T> => {
  const current = computed(item);
  return {
    get item() {
      return current();
    },
    get index() {
      return index();
    },
  };
};

/**
 * The container's `ref`. With `measure`, it observes the container's rows: after each change of the
 * window, an effect observes the rows that appeared and lets go of the ones that left. (An `attach`
 * on the row would not survive the spread of `itemProps` next to it, TASK-568.)
 */
const containerRef = (virtualizer: Virtualizer, shown: () => unknown, measure?: boolean) => {
  let box: HTMLElement | undefined;
  if (measure) {
    const stops = new Map<Element, () => void>();
    effect(() => {
      shown();
      untrack(() => {
        for (const [row, stop] of stops) {
          if (row.parentNode !== box) {
            stop();
            stops.delete(row);
          }
        }
        for (const row of box?.querySelectorAll<HTMLElement>(":scope > [data-row]") ?? []) {
          if (!stops.has(row)) stops.set(row, virtualizer.measure(row));
        }
      });
    });
  }
  return (element: HTMLElement) => {
    box = element;
    virtualizer.container(element);
  };
};

const px = (value: number) => `${value}px`;

/** The container's style: the caller's (an object) with the component's properties over it. */
const styled = (style: unknown, own: Record<string, string | undefined>) =>
  style !== null && typeof style === "object" ? { ...style, ...own } : own;

// The server and hydration must choose the same window without reading the browser. Estimate
// a 1024 × 900 viewport, or a picker with room for 20rem and a few extra rows. Bound the work
// for tiny estimates. The virtualizer rounds the result to whole rows and clamps to the count.
function initialItems(v: Virtualizer, count: number, picker = false, columns = 1) {
  const limit = Math.min(count, 256);
  const height = picker ? 400 : 900;
  let row = 0;
  while (row * columns < limit && v.start(row) < height) row++;
  return Math.min(limit, row * columns);
}

const flow = (v: Virtualizer, gap = 0) => ({
  display: "grid",
  "grid-template-columns": "minmax(0, 1fr)",
  "row-gap": px(gap),
  // Absolutely placed rows start at the edge, outside a ul's default indentation.
  "padding-inline-start": "0",
  "padding-block-end": px(v.after()),
});

// A responsive grid has no width on the server. Its last, full-width track reserves the
// unrendered rows using the same column calculation as the virtualizer. tan(atan2(a, b))
// divides two lengths even on browsers without typed division. The track already has a gap.
function responsiveTail(
  count: number,
  shown: number,
  minWidth: number,
  minColumns: number,
  columnGap: number,
  gap: number,
  pitch: number,
) {
  // At exact breakpoints the trigonometric round trip can give e.g. 8.999999999999998.
  const fit = `tan(atan2(100cqi + ${px(columnGap)}, ${px(minWidth + columnGap)}))`;
  const columns = `max(${minColumns}, round(down, ${fit} + 0.000001, 1))`;
  const rows = (items: number) => `round(up, ${items} / ${columns}, 1)`;
  return {
    "grid-column": "1 / -1",
    "margin-block-start": px(shown ? -gap : 0),
    height: `calc((${rows(count)} - ${rows(shown)}) * ${px(pitch)} - ${px(shown ? 0 : gap)})`,
  };
}

/** `VirtualList`'s props: a `<ul>`'s, and the shared ones. */
export type VirtualListProps<T> = Without<JSX.IntrinsicElements["ul"], symbol | "children"> &
  VirtualProps<T> & {
    /** The px between rows. */
    gap?: number;
    /** Keeps the row that holds focus rendered while the list scrolls away from it. Default `true`. */
    keepFocused?: boolean;
    /** Props of each item's `<li>` (no `style`): a class, data attributes. */
    itemProps?: (item: T, index: number) => JSX.IntrinsicElements["li"];
  };

/**
 * A `<ul>` of rows placed from the virtualizer, each an `<li>` with `aria-posinset` and
 * `aria-setsize`.
 *
 * @example
 * <VirtualList items={people()} itemKey={(p) => p.id} size={40} aria-label="People">
 *   {(row) => <a href={`/people/${row.item.id}`}>{row.item.name}</a>}
 * </VirtualList>
 */
export function VirtualList<T>({
  items,
  itemKey,
  children,
  size,
  measure,
  gap,
  overscan,
  scroller,
  initial,
  keepFocused,
  virtualizer,
  itemProps,
  style,
  ...rest
}: VirtualListProps<T>) {
  const optionList = useVirtualOptionList();
  const activeIndex = signal(-1);
  const resolvedScroller = () => scroller?.() ?? optionList?.scroller();
  const list: Virtualizer = createVirtualizer({
    count: () => items.length,
    size: (row) => (typeof size === "function" ? size(row) : size),
    gap: () => gap ?? 0,
    overscan: () => overscan ?? 4,
    scroller: resolvedScroller,
    initial: () => initial ?? initialItems(list, items.length, !!optionList),
    keepFocused: keepFocused ?? true,
    pinned: optionList ? activeIndex : undefined,
  });
  virtualizer?.(list);
  const { shown, ref } = shownOf(list, () => items, measure);
  if (optionList) {
    const controller: VirtualOptionController = {
      count: () => items.length,
      columns: () => 1,
      mode: "list",
      activeIndex: () => activeIndex(),
      setActive: (index) => activeIndex.set(index),
      scrollToIndex: (index, align = "auto") => list.scrollToIndex(index, { align }),
      indexOfValue: (value) => items.findIndex((item) => String(itemKey(item)) === value),
      pageSize: () => {
        const scrollerEl = resolvedScroller();
        const viewHeight = scrollerEl?.clientHeight || 240;
        const rowSize = (typeof size === "function" ? size(0) : size) + (gap ?? 0);
        return Math.max(1, Math.floor(viewHeight / Math.max(1, rowSize)));
      },
      elementAt: (index) =>
        optionList.scroller()?.querySelector<HTMLElement>(`[data-index="${index}"]`) ?? null,
    };
    const unregister = optionList.register({
      mode: "list",
      count: () => items.length,
      columns: () => 1,
      rows: () => items.length,
      controller,
    });
    onCleanup(unregister);
  }
  return (
    <ul
      {...rest}
      role={optionList ? "none" : rest.role}
      ref={ref()}
      data-mounted={list.mounted() ? "" : undefined}
      style={styled(
        style,
        list.mounted() ? { position: "relative", height: px(list.total()) } : flow(list, gap),
      )}
    >
      {shown().map((item, position) => {
        const index = () => list.items()[position]!;
        if (optionList) {
          return (
            <li
              key={itemKey(item)}
              {...itemProps?.(item, index())}
              role="none"
              data-row={index()}
              style={{
                position: list.mounted() ? "absolute" : undefined,
                inset: list.mounted() ? "0 0 auto" : undefined,
                transform: list.mounted() ? `translateY(${px(list.start(index()))})` : undefined,
                height: measure ? undefined : px(list.size(index())),
              }}
            >
              <VirtualOptionItemContext value={{ index, count: () => items.length, mode: "list" }}>
                {untrack(() => children(rowOf(() => item, index)))}
              </VirtualOptionItemContext>
            </li>
          );
        }
        return (
          <li
            key={itemKey(item)}
            {...itemProps?.(item, index())}
            data-row={index()}
            aria-setsize={items.length}
            aria-posinset={index() + 1}
            style={{
              position: list.mounted() ? "absolute" : undefined,
              inset: list.mounted() ? "0 0 auto" : undefined,
              transform: list.mounted() ? `translateY(${px(list.start(index()))})` : undefined,
              height: measure ? undefined : px(list.size(index())),
            }}
          >
            {untrack(() => children(rowOf(() => item, index)))}
          </li>
        );
      })}
    </ul>
  );
}

/** `VirtualGrid`'s props: a `<ul>`'s, and the shared ones. */
export type VirtualGridProps<T> = Without<JSX.IntrinsicElements["ul"], symbol | "children"> &
  VirtualProps<T> & {
    /** Items per row; or leave it out and give `minItemWidth`. */
    columns?: number;
    /** As many columns of at least this many px as the width fits (CSS's `auto-fill`). */
    minItemWidth?: number;
    /** The fewest columns with `minItemWidth`. Default 1. */
    minColumns?: number;
    /** The px between rows. */
    gap?: number;
    /** The px between columns. Default `gap`. */
    columnGap?: number;
    /** Keeps the row that holds focus rendered while the grid scrolls away from it. Default `true`. */
    keepFocused?: boolean;
    /** Props of each item's `<li>` (no `style`): a class, data attributes. */
    itemProps?: (item: T, index: number) => JSX.IntrinsicElements["li"];
  };

/**
 * A `<ul>` whose items are placed in rows of columns, each an `<li>` as wide as a column.
 * A CSS grid lays out the first window before mount.
 *
 * @example
 * <VirtualGrid items={cards()} itemKey={(c) => c.id} minItemWidth={192} gap={16} size={160} measure>
 *   {(cell) => <Card card={cell.item} />}
 * </VirtualGrid>
 */
export function VirtualGrid<T>({
  items,
  itemKey,
  children,
  size,
  measure,
  columns,
  minItemWidth,
  minColumns,
  gap,
  columnGap,
  overscan,
  scroller,
  initial,
  keepFocused,
  virtualizer,
  itemProps,
  style,
  ...rest
}: VirtualGridProps<T>) {
  const optionList = useVirtualOptionList();
  const activeIndex = signal(-1);
  const resolvedScroller = () => scroller?.() ?? optionList?.scroller();
  const between = () => columnGap ?? gap ?? 0;
  const estimatedColumns = () =>
    minItemWidth === undefined
      ? grid.columns()
      : Math.max(1, minColumns ?? 1, Math.floor((1024 + between()) / (minItemWidth + between())));
  const grid: Virtualizer = createVirtualizer({
    count: () => items.length,
    size: (row) => (typeof size === "function" ? size(row) : size),
    columns:
      minItemWidth === undefined
        ? () => columns ?? 1
        : { minWidth: () => minItemWidth ?? 0, min: minColumns },
    gap: () => gap ?? 0,
    columnGap: between,
    overscan: () => overscan ?? 4,
    scroller: resolvedScroller,
    initial: () => initial ?? initialItems(grid, items.length, !!optionList, estimatedColumns()),
    keepFocused: keepFocused ?? true,
    pinned: optionList ? activeIndex : undefined,
  });
  virtualizer?.(grid);
  const rowAt = (index: number) => Math.floor(index / grid.columns());
  const left = (index: number) =>
    px((index % grid.columns()) * (grid.itemWidth() + (columnGap ?? gap ?? 0)));
  // Once the width is known, use the actual row groups in flow so even picker row
  // wrappers have a measurable box before the first observer delivery.
  const responsive = () => !grid.mounted() && minItemWidth !== undefined && !grid.width();
  // Only CSS knows which responsive cells share a row before the width is read. Give
  // those tracks their sizes in order instead of assigning a guessed row to each cell.
  const variableTracks = () => responsive() && !measure && typeof size === "function";
  const layout = () => {
    if (grid.mounted()) return styled(style, { position: "relative", height: px(grid.total()) });
    if (optionList && !responsive()) return styled(style, flow(grid, gap));
    const min = grid.columns();
    const base = { ...flow(grid, gap), "column-gap": px(between()), "align-items": "start" };
    if (!responsive())
      return styled(style, {
        ...base,
        "grid-template-columns": `repeat(${min}, minmax(0, 1fr))`,
      });
    const track = `min(${px(minItemWidth!)}, (100% - ${px((min - 1) * between())}) / ${min})`;
    return styled(style, {
      ...base,
      "grid-template-columns": `repeat(auto-fill, minmax(${track}, 1fr))`,
      "grid-auto-rows": variableTracks()
        ? grid
            .rows()
            .map((row) => `minmax(${px(grid.size(row))}, auto)`)
            .join(" ")
        : undefined,
      "container-type": "inline-size",
      "padding-block-end": "0",
    });
  };
  const spacer = () =>
    responsive() && grid.items().length < items.length ? (
      <li
        aria-hidden="true"
        data-spacer=""
        style={responsiveTail(
          items.length,
          grid.items().length,
          minItemWidth!,
          grid.columns(),
          between(),
          gap ?? 0,
          (grid.total() + (gap ?? 0)) / Math.ceil(items.length / grid.columns()),
        )}
      />
    ) : null;
  if (optionList) {
    const controller: VirtualOptionController = {
      count: () => items.length,
      columns: () => grid.columns(),
      mode: "grid",
      activeIndex: () => activeIndex(),
      setActive: (index) => activeIndex.set(index),
      scrollToIndex: (index, align = "auto") => grid.scrollToIndex(index, { align }),
      indexOfValue: (value) => items.findIndex((item) => String(itemKey(item)) === value),
      pageSize: () => {
        const scrollerEl = resolvedScroller();
        const viewHeight = scrollerEl?.clientHeight || 240;
        const rowSize = (typeof size === "function" ? size(0) : size) + (gap ?? 0);
        return Math.max(1, Math.floor(viewHeight / Math.max(1, rowSize)));
      },
      elementAt: (index) =>
        optionList.scroller()?.querySelector<HTMLElement>(`[data-index="${index}"]`) ?? null,
    };
    const unregister = optionList.register({
      mode: "grid",
      count: () => items.length,
      columns: () => grid.columns(),
      rows: () => Math.ceil(items.length / Math.max(1, grid.columns())),
      controller,
    });
    onCleanup(unregister);
    // In picker mode, render semantic `role="row"` wrappers inside the `role="grid"` listbox so
    // ARIA 1.2 grid/row/gridcell hierarchy stays valid for screen readers and axe.
    const rowItems = (row: number) => {
      const perRow = grid.columns();
      const first = row * perRow;
      return items.slice(first, Math.min(items.length, first + perRow));
    };
    return (
      <ul
        {...rest}
        role="none"
        ref={containerRef(grid, () => grid.rows(), measure)}
        data-mounted={grid.mounted() ? "" : undefined}
        style={layout()}
      >
        {grid.rows().map((row) => (
          <li
            key={`row-${row}`}
            role="none"
            data-row={row}
            style={
              grid.mounted()
                ? {
                    position: "absolute",
                    top: "0",
                    left: "0",
                    right: "0",
                    height: measure ? undefined : px(grid.size(row)),
                    transform: `translateY(${px(grid.start(row))})`,
                  }
                : responsive()
                  ? { display: "contents" }
                  : { height: measure ? undefined : px(grid.size(row)) }
            }
          >
            <div
              role="row"
              aria-rowindex={row + 1}
              style={{
                display: responsive() ? "contents" : "grid",
                "block-size": "100%",
                "grid-template-columns": `repeat(${grid.columns()}, minmax(0, 1fr))`,
                "column-gap": px(columnGap ?? gap ?? 0),
              }}
            >
              {rowItems(row).map((item, col) => {
                const index = () => row * grid.columns() + col;
                return (
                  <div
                    key={itemKey(item)}
                    role="none"
                    style={{
                      "min-inline-size": "0",
                      "block-size":
                        responsive() && !measure && !variableTracks() ? px(grid.size(row)) : "100%",
                    }}
                  >
                    <VirtualOptionItemContext
                      value={{
                        index,
                        count: () => items.length,
                        mode: "grid",
                        rowIndex: () => row + 1,
                        colIndex: () => col + 1,
                      }}
                    >
                      {untrack(() => children(rowOf(() => item, index)))}
                    </VirtualOptionItemContext>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
        {spacer()}
      </ul>
    );
  }
  const { shown, ref } = shownOf(grid, () => items, measure);
  return (
    <ul {...rest} ref={ref()} data-mounted={grid.mounted() ? "" : undefined} style={layout()}>
      {shown().map((item, position) => {
        const index = () => grid.items()[position]!;
        return (
          <li
            key={itemKey(item)}
            {...itemProps?.(item, index())}
            data-row={rowAt(index())}
            aria-setsize={items.length}
            aria-posinset={index() + 1}
            style={
              grid.mounted()
                ? {
                    position: "absolute",
                    top: "0",
                    // The column by layout (`left`), which snaps fractional px as a CSS grid's
                    // tracks do; a translated x would blur the cell's edges.
                    left: left(index()),
                    width: px(grid.itemWidth()),
                    height: measure ? undefined : px(grid.size(rowAt(index()))),
                    transform: `translateY(${px(grid.start(rowAt(index())))})`,
                  }
                : {
                    height: measure
                      ? undefined
                      : variableTracks()
                        ? "100%"
                        : px(grid.size(rowAt(index()))),
                  }
            }
          >
            {untrack(() => children(rowOf(() => item, index)))}
          </li>
        );
      })}
      {spacer()}
    </ul>
  );
}

/** `VirtualTable`'s props: a `<table>`'s, and the shared ones. */
export type VirtualTableProps<T> = Without<JSX.IntrinsicElements["table"], symbol | "children"> &
  VirtualProps<T> & {
    /** What comes before the body: `<caption>`, `<colgroup>`, `<thead>`. */
    head?: JSX.Element;
    /** How many rows `head` has, for `aria-rowcount` and the rows' `aria-rowindex`. Default 1. */
    headerRows?: number;
    /** The columns a spacer row spans. Default 1. */
    colSpan?: number;
    /** A row shown in the body while there are no items. */
    empty?: JSX.Element;
    /** Props of each item's `<tr>`: a class, data attributes. */
    rowProps?: (item: T, index: number) => JSX.IntrinsicElements["tr"];
  };

/**
 * A `<table>` whose body renders the rows near the scroller's viewport between two spacer rows,
 * with `aria-rowcount` on the table and `aria-rowindex` on every row. The children function renders
 * a row's cells.
 *
 * @example
 * <VirtualTable items={releases()} itemKey={(r) => r.id} size={32} scroller={() => box}
 *   head={<thead><tr aria-rowindex={1}><th scope="col">Version</th></tr></thead>}>
 *   {(row) => <td>{row.item.version}</td>}
 * </VirtualTable>
 */
export function VirtualTable<T>({
  items,
  itemKey,
  children,
  size,
  measure,
  overscan,
  scroller,
  initial,
  virtualizer,
  head,
  headerRows,
  colSpan,
  empty,
  rowProps,
  ...rest
}: VirtualTableProps<T>) {
  const table: Virtualizer = createVirtualizer({
    count: () => items.length,
    size: (row) => (typeof size === "function" ? size(row) : size),
    overscan: () => overscan ?? 4,
    scroller: () => scroller?.(),
    initial: () => initial ?? initialItems(table, items.length),
  });
  virtualizer?.(table);
  const { shown, ref } = shownOf(table, () => items, measure);
  const header = () => headerRows ?? 1;
  return (
    <table {...rest} aria-rowcount={items.length + header()}>
      {head}
      <tbody ref={ref()}>
        {table.before() > 0 ? (
          <tr aria-hidden="true" data-spacer="">
            <td
              colspan={colSpan ?? 1}
              style={{ height: px(table.before()), padding: "0", border: "0" }}
            />
          </tr>
        ) : null}
        {shown().map((item, position) => {
          const index = () => table.items()[position]!;
          return (
            <tr
              key={itemKey(item)}
              style={measure ? undefined : { height: px(table.size(index())) }}
              {...rowProps?.(item, index())}
              data-row={index()}
              aria-rowindex={index() + header() + 1}
            >
              {untrack(() => children(rowOf(() => item, index)))}
            </tr>
          );
        })}
        {table.after() > 0 ? (
          <tr aria-hidden="true" data-spacer="">
            <td
              colspan={colSpan ?? 1}
              style={{ height: px(table.after()), padding: "0", border: "0" }}
            />
          </tr>
        ) : null}
        {items.length === 0 ? empty : null}
      </tbody>
    </table>
  );
}
