// Splitter (decision-62, decision-91, TASK-637): resizable and collapsible split panels after the
// WAI-ARIA APG Window Splitter pattern. `Root` renders `<lu-splitter>`, whose script
// (`splitter.script.ts`) adds pointer/touch dragging, keyboard resizing (Arrow, Shift+Arrow,
// PageUp/PageDown, Home, End, Enter), RTL axis handling, and collapse/expand toggling via
// `CollapseTrigger` (`command="--toggle-panel"`). Without JavaScript, panels render at their
// initial sizes (or split evenly) with complete ARIA attributes.
import { labelLanguage } from "../locale/language.ts";
import {
  createContext,
  effect,
  ref,
  signal,
  untrack,
  useContext,
  useId,
  type Signal,
} from "lumiose";
import { chained } from "../batched.ts";
import { splitterLabels, togglePanelLabel } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import { withStyle } from "../placement/placement.ts";
import { TOGGLE_PANEL_COMMAND } from "./command.ts";
import type { SplitterElement } from "./splitter.script.ts";
import splitterScript from "./splitter.script.ts?client";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Splitter's element. Property `sizes` holds the panels' percentage sizes; `sizeschange`
       * reports user changes. Attributes `step`, `large-step`, `disabled` and `data-orientation`.
       */
      "lu-splitter": JSX.HTMLProps<SplitterElement> & {
        /** Current panel sizes as percentages (0–100). */
        sizes?: number[];
        /** Two-way signal binding for panel sizes. */
        "bind:sizes"?: Signal<number[]>;
        /** Percentage step for arrow keys. */
        step?: number;
        /** Percentage step for Shift+Arrow and PageUp/PageDown. */
        "large-step"?: number;
        /** Disables resizing on all handles. */
        disabled?: boolean;
      };
    }
  }
}

/** The axis along which a Splitter lays out and resizes its panels. */
export type SplitterOrientation = "horizontal" | "vertical";

/**
 * The element props Root passes to `<lu-splitter>`, without the intrinsic element brand, so
 * `bind:sizes` applies to `Splitter.Root`.
 */
type RootElementProps = {
  [
    K in keyof JSX.HTMLProps<SplitterElement> as K extends string ? K : never
  ]: JSX.HTMLProps<SplitterElement>[K];
};

/**
 * The `<div>` props Panel passes through, without the intrinsic element brand, so `bind:collapsed`
 * applies to `Splitter.Panel`.
 */
type DivProps = {
  [
    K in keyof JSX.IntrinsicElements["div"] as K extends string ? K : never
  ]: JSX.IntrinsicElements["div"][K];
};

/**
 * `Splitter.Root` renders `<lu-splitter>`, a flex container for `Splitter.Panel` and
 * `Splitter.ResizeTrigger` parts. `bind:sizes={signal}` stands in for `sizes` and `onSizesChange`.
 */
export interface SplitterRootProps extends Omit<RootElementProps, "children" | "sizes"> {
  /** Axis along which panels are arranged and resized. Default `"horizontal"`. */
  orientation?: SplitterOrientation;
  /** Controlled panel sizes as percentages (0–100). Pair with `onSizesChange`. */
  sizes?: number[];
  /** Initial panel sizes as percentages when `sizes` is omitted. Default: equal split. */
  defaultSizes?: number[];
  /** Called with the updated percentage sizes after a drag, key press or collapse toggle. */
  onSizesChange?: (sizes: number[]) => void;
  /** Percentage step for arrow keys on a `ResizeTrigger`. Default `5`. */
  step?: number;
  /** Percentage step for Shift+Arrow, PageUp and PageDown. Default `10`. */
  largeStep?: number;
  /** Disables resizing on every `ResizeTrigger` in this splitter. Default `false`. */
  disabled?: boolean;
  /** The `Splitter.Panel`, `Splitter.ResizeTrigger` and optional `Splitter.CollapseTrigger` parts. */
  children?: JSX.Element;
}

/**
 * A resizable panel inside `Splitter.Root` (`<div data-panel>`). `bind:collapsed={signal}` stands
 * in for `collapsed` and `onCollapsedChange`.
 */
export interface SplitterPanelProps extends Omit<DivProps, "children"> {
  /** Panel identifier, used as the DOM `id` and targeted by `Splitter.CollapseTrigger`'s `panel` prop. */
  id?: string;
  /** Minimum size as a percentage (0–100) while expanded. Default `0`. */
  minSize?: number;
  /** Maximum size as a percentage (0–100). Default `100`. */
  maxSize?: number;
  /** Allows collapsing the panel via `CollapseTrigger`, Enter on an adjacent handle, or drag. Default `false`. */
  collapsible?: boolean;
  /** Size as a percentage (0–100) when collapsed. Default `0`. */
  collapsedSize?: number;
  /** Controlled collapsed state. Pair with `onCollapsedChange` or use `bind:collapsed`. */
  collapsed?: boolean;
  /** Initial collapsed state when `collapsed` is omitted. Default `false`. */
  defaultCollapsed?: boolean;
  /** Called when the panel collapses (`true`) or expands (`false`). */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Panel contents. */
  children?: JSX.Element;
}

/**
 * A focusable resize handle (`<div role="separator">`) placed between two `Splitter.Panel`s,
 * implementing the WAI-ARIA APG Window Splitter pattern.
 */
export interface SplitterResizeTriggerProps extends Omit<
  JSX.IntrinsicElements["div"],
  "role" | "children"
> {
  /** Disables resizing on this handle. Default `false`. */
  disabled?: boolean;
  /** Optional custom handle content; when omitted, the default theme draws a grip indicator. */
  children?: JSX.Element;
}

/**
 * A toggle button (`<button type="button" command="--toggle-panel">`) that collapses or expands
 * the `Splitter.Panel` matching `panel`. May be placed inside a panel, inside `Splitter.Root`, or
 * elsewhere on the page.
 */
export interface SplitterCollapseTriggerProps extends Omit<
  JSX.IntrinsicElements["button"],
  "type" | "children"
> {
  /** The `id` of the `Splitter.Panel` to collapse or expand. */
  panel: string;
  /** Optional custom button label or icon; when omitted, the default theme draws a directional chevron. */
  children?: JSX.Element;
}

interface PanelRecord {
  id: string;
  index: number;
  label: () => string;
  labelledBy: () => string;
  minSize: number;
  maxSize: number;
  collapsible: boolean;
  collapsedSize: number;
  initialSize: number | undefined;
  collapsed: Signal<boolean>;
}

interface SplitterContextValue {
  id: string;
  parent: SplitterContextValue | undefined;
  host: () => SplitterElement | undefined;
  orientation: () => SplitterOrientation;
  lang: () => string | undefined;
  disabled: () => boolean;
  sizes: () => readonly number[] | undefined;
  initialSizes: () => readonly number[] | undefined;
  nextPanelIndex: () => number;
  registerPanel: (record: PanelRecord) => void;
  lastPanel: () => PanelRecord | undefined;
  findPanel: (panelId: string) => PanelRecord | undefined;
}

const sameSizes = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < 0.01);

const SplitterContext = createContext<SplitterContextValue>();

function useSplitter(part: string): SplitterContextValue {
  const context = useContext(SplitterContext);
  if (!context) throw notInside(`Splitter.${part}`, "<Splitter.Root>");
  return context;
}

function Root({
  orientation,
  sizes,
  defaultSizes,
  onSizesChange,
  step,
  largeStep,
  disabled,
  children,
  ref: forwarded,
  ...rest
}: SplitterRootProps) {
  splitterScript();
  const id = useId();
  const parent = useContext(SplitterContext);
  const element = ref<SplitterElement>();
  let panelCounter = 0;
  const panels: PanelRecord[] = [];
  const byId = new Map<string, PanelRecord>();
  const initialSizes = untrack(() => sizes ?? defaultSizes);

  const context: SplitterContextValue = {
    id,
    parent,
    host: element,
    orientation: () => orientation ?? "horizontal",
    lang: () => rest.lang ?? parent?.lang(),
    disabled: () => disabled === true,
    sizes: () => sizes,
    initialSizes: () => initialSizes,
    nextPanelIndex: () => panelCounter++,
    registerPanel: (record) => {
      panels.push(record);
      byId.set(record.id, record);
    },
    lastPanel: () => panels.at(-1),
    findPanel: (panelId) => byId.get(panelId) ?? parent?.findPanel(panelId),
  };

  // Controlled `sizes` prop drives `<lu-splitter>` when it changes.
  effect(() => {
    const next = sizes;
    if (next === undefined) return;
    const host = element();
    if (host?.isConnected && "sizes" in host) {
      host.sizes = next;
    }
  });

  return (
    <SplitterContext value={context}>
      <lu-splitter
        {...rest}
        ref={(node: SplitterElement) => {
          element(node);
          forwarded?.(node);
        }}
        id={rest.id ?? id}
        data-orientation={orientation ?? "horizontal"}
        step={step}
        large-step={largeStep}
        disabled={disabled || undefined}
        on:sizeschange={chained(rest["on:sizeschange"], () => {
          const host = element();
          if (host) onSizesChange?.(host.sizes);
        })}
      >
        {children}
      </lu-splitter>
    </SplitterContext>
  );
}

function Panel({
  id,
  minSize,
  maxSize,
  collapsible,
  collapsedSize,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  style,
  children,
  ref: forwarded,
  ...rest
}: SplitterPanelProps) {
  const splitter = useSplitter("Panel");
  const panelEl = ref<HTMLDivElement>();
  const index = untrack(() => splitter.nextPanelIndex());
  const panelId = untrack(() => id ?? `${splitter.id}-panel-${index}`);
  const min = untrack(() => minSize ?? 0);
  const max = untrack(() => maxSize ?? 100);
  const collapsedSz = untrack(() => collapsedSize ?? 0);
  const initialCollapsed = untrack(() => collapsed ?? defaultCollapsed) === true;
  const collapsedState = signal(initialCollapsed);
  const configuredSize = untrack(() => splitter.initialSizes()?.[index]);
  const initialSize = initialCollapsed ? collapsedSz : configuredSize;

  splitter.registerPanel({
    id: panelId,
    index,
    label: () => String(rest["aria-label"] ?? "").trim(),
    labelledBy: () => String(rest["aria-labelledby"] ?? "").trim(),
    minSize: min,
    maxSize: max,
    collapsible: collapsible === true,
    collapsedSize: collapsedSz,
    initialSize,
    collapsed: collapsedState,
  });

  // Controlled `collapsed` prop drives the splitter when it changes.
  effect(() => {
    const wanted = collapsed;
    if (wanted === undefined) return;
    collapsedState.set(wanted);
    const el = panelEl();
    const host = splitter.host();
    if (el && host?.isConnected && typeof host.setCollapsed === "function") {
      if (el.hasAttribute("data-collapsed") !== wanted) {
        const wantedSizes = untrack(() => splitter.sizes());
        // If `sizes` also changed in the same batch (e.g. expanding to a specific size), let
        // those sizes drive the DOM instead of restoring `#lastExpanded` and overwriting `sizes`.
        if (wantedSizes && !sameSizes(wantedSizes, host.sizes)) {
          host.sizes = wantedSizes;
        }
        if (el.hasAttribute("data-collapsed") !== wanted) {
          host.setCollapsed(el, wanted);
        }
      }
    }
  });

  const panelStyle = () =>
    initialSize !== undefined
      ? withStyle(style, { "--lu-splitter-size": String(initialSize) })
      : style;

  const shouldInert = initialCollapsed && collapsedSz <= 0;

  return (
    <div
      {...rest}
      ref={(node: HTMLDivElement) => {
        panelEl(node);
        forwarded?.(node);
      }}
      id={panelId}
      data-panel=""
      data-min-size={minSize}
      data-max-size={maxSize}
      data-collapsible={collapsible === undefined ? undefined : String(collapsible)}
      data-collapsed-size={collapsedSize}
      data-default-size={configuredSize !== undefined ? String(configuredSize) : undefined}
      data-collapsed={initialCollapsed ? "" : undefined}
      inert={shouldInert || undefined}
      style={panelStyle()}
      on:collapsedchange={chained(rest["on:collapsedchange"], () => {
        const el = panelEl();
        if (!el) return;
        const now = el.hasAttribute("data-collapsed");
        collapsedState.set(now);
        onCollapsedChange?.(now);
      })}
    >
      {children}
    </div>
  );
}

function ResizeTrigger({ disabled, children, ...rest }: SplitterResizeTriggerProps) {
  const splitter = useSplitter("ResizeTrigger");
  const prev = untrack(() => splitter.lastPanel());
  const isDisabled = () => disabled === true || splitter.disabled();
  // A horizontal splitter arranges panels side by side, so its separator line is vertical.
  const ariaOrientation = () => (splitter.orientation() === "vertical" ? "horizontal" : "vertical");
  const minVal = prev
    ? prev.collapsible
      ? Math.min(prev.minSize, prev.collapsedSize)
      : prev.minSize
    : 0;
  const maxVal = prev ? prev.maxSize : 100;
  const nowVal =
    prev?.initialSize !== undefined
      ? Math.round(prev.initialSize)
      : Math.round(Math.min(maxVal, Math.max(minVal, 50)));
  const labels = () => splitterLabels(labelLanguage(rest.lang ?? splitter.lang()));
  const custom = () => rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
  const panelRefs = () => !custom() && prev?.labelledBy();
  const id = () => rest.id ?? (panelRefs() ? `${splitter.id}-resize-${prev!.index}` : undefined);
  const join = (action: string, panel: string) =>
    labels().panelFirst ? `${panel} ${action}` : `${action} ${panel}`;
  const ariaLabel = () => {
    if (custom()) return rest["aria-label"];
    const { resize, panel } = labels();
    if (!prev || panelRefs()) return resize;
    return join(resize, prev.label() || `${panel} ${prev.index + 1}`);
  };
  // Reference the handle itself for the action and reuse the panel's label references.
  // The browser resolves their text, including later changes, even without JavaScript.
  const labelledBy = () => {
    const refs = panelRefs();
    return refs ? join(id()!, refs) : rest["aria-labelledby"];
  };

  return (
    <div
      {...rest}
      id={id()}
      role="separator"
      tabindex={isDisabled() ? undefined : (rest.tabindex ?? 0)}
      aria-orientation={ariaOrientation()}
      aria-controls={prev?.id}
      aria-valuenow={nowVal}
      aria-valuemin={Math.round(minVal)}
      aria-valuemax={Math.round(maxVal)}
      aria-label={ariaLabel()}
      aria-labelledby={labelledBy()}
      aria-disabled={isDisabled() ? "true" : undefined}
    >
      {children}
    </div>
  );
}

function CollapseTrigger({ panel, children, ...rest }: SplitterCollapseTriggerProps) {
  splitterScript();
  const splitter = useContext(SplitterContext);
  const collapsed = () => splitter?.findPanel(panel)?.collapsed() === true;
  const needsLabel = () =>
    children === undefined &&
    rest["aria-label"] === undefined &&
    rest["aria-labelledby"] === undefined;

  return (
    <button
      {...rest}
      type="button"
      command={TOGGLE_PANEL_COMMAND}
      commandfor={panel}
      aria-controls={panel}
      aria-expanded={collapsed() ? "false" : "true"}
      aria-label={
        needsLabel()
          ? togglePanelLabel(labelLanguage(rest.lang ?? splitter?.lang()))
          : rest["aria-label"]
      }
      data-collapsed={collapsed() ? "" : undefined}
    >
      {children}
    </button>
  );
}

/**
 * Resizable and collapsible split panels after the WAI-ARIA APG Window Splitter pattern.
 * Unstyled: style the parts through `class`, `[data-orientation]`, `[data-dragging]`,
 * `[data-collapsed]`, `[aria-expanded]` and `--lu-splitter-size`.
 *
 * @example
 * <Splitter.Root defaultSizes={[30, 70]} class="lu-splitter">
 *   <Splitter.Panel id="sidebar" minSize={15} maxSize={45} collapsible>
 *     Sidebar
 *   </Splitter.Panel>
 *   <Splitter.ResizeTrigger aria-label="Resize sidebar" />
 *   <Splitter.Panel id="main" minSize={30}>
 *     <Splitter.CollapseTrigger panel="sidebar" />
 *     Main content
 *   </Splitter.Panel>
 * </Splitter.Root>
 */
export const Splitter = { Root, Panel, ResizeTrigger, CollapseTrigger };
