// Scroll Area (decision-62, TASK-384, TASK-638): native scrolling with custom scrollbars laid
// over it, after Base UI's ScrollArea, plus opt-in stick-to-bottom auto-scroll mode (decision-91).
// Root renders `<lu-scroll-area>`, whose script (scroll-area.script.ts) hides the native scrollbar
// and sizes, moves and drags the custom ones, writes the overflow and `data-at-bottom` state as
// data attributes and CSS variables, and follows appended or resized content when `stickToBottom`
// is set. The Viewport scrolls natively, is focusable while it overflows (keyboard scrolling) and
// traps nothing; without JavaScript its native scrollbars show.
import { jumpToBottomLabel } from "../locale/labels.ts";
import { labelLanguage } from "../locale/language.ts";
import { createContext, untrack, useContext, useId } from "lumiose";
import { chained } from "../batched.ts";
import { notInside } from "../not-inside.ts";
import scrollAreaScript from "./scroll-area.script.ts?client";
import type {
  ScrollAreaAtBottomChangeDetail,
  ScrollAreaElement,
  ScrollAreaScrollToBottomOptions,
} from "./scroll-area.script.ts";

export type { ScrollAreaAtBottomChangeDetail, ScrollAreaElement, ScrollAreaScrollToBottomOptions };

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Scroll Area's element. Attributes `overflow-edge-threshold`, `stick-to-bottom` and
       * `stick-threshold`; the overflow and `data-at-bottom` attributes, `atbottomchange` event,
       * `scrollToBottom()` method, and `--lu-scroll-area-corner-width` and `-height` from its
       * script.
       */
      "lu-scroll-area": JSX.HTMLProps<ScrollAreaElement> & {
        "overflow-edge-threshold"?: number;
        "stick-to-bottom"?: boolean | "";
        "stick-threshold"?: number;
      };
    }
  }
}

/**
 * `ScrollArea.Root` renders `<lu-scroll-area>`, around the Viewport and the scrollbars. Give it a
 * size (a height, a max height): the Viewport fills it.
 */
export type ScrollAreaRootProps = JSX.HTMLProps<ScrollAreaElement> & {
  /**
   * How many px of content past an edge before `data-overflow-*-start` or `-end` applies.
   * Default `0`.
   */
  overflowEdgeThreshold?: number;
  /**
   * Keeps the viewport pinned to the bottom as content is appended or resized, pausing as soon as
   * the user scrolls up and resuming once back within `stickThreshold` or via `JumpToBottom`.
   * Default `false`.
   */
  stickToBottom?: boolean;
  /**
   * How many px from the bottom still count as at the bottom for `stickToBottom` and
   * `data-at-bottom`. Default `24`.
   */
  stickThreshold?: number;
  /** Called when whether the viewport is at the bottom changes (`atbottomchange` event). */
  onAtBottomChange?: (atBottom: boolean) => void;
};

/**
 * The `<div data-viewport>` that scrolls, natively: focusable (`tabindex="0"`) while it overflows,
 * so the keyboard scrolls it. Give it an `aria-label` (and `role="region"`) when it holds a
 * landmark-worthy section.
 */
export type ScrollAreaViewportProps = JSX.IntrinsicElements["div"];

/** A `<div>` around the content, sized to it. */
export type ScrollAreaContentProps = JSX.IntrinsicElements["div"];

/** A custom scrollbar, `<div data-scrollbar aria-hidden="true">` over an edge of the viewport. */
export type ScrollAreaScrollbarProps = JSX.IntrinsicElements["div"] & {
  /** The edge and axis: `"vertical"` (default, the inline end) or `"horizontal"` (the bottom). */
  orientation?: "vertical" | "horizontal";
  /** Keeps the scrollbar shown while its axis does not overflow. */
  keepMounted?: boolean;
};

/** The scrollbar's `<div data-thumb>`, sized and moved by the script; drag it to scroll. */
export type ScrollAreaThumbProps = JSX.IntrinsicElements["div"];

/** A `<div data-corner>` where the two scrollbars meet, shown while both axes overflow. */
export type ScrollAreaCornerProps = JSX.IntrinsicElements["div"];

/**
 * A `<button>` that scrolls the viewport to the bottom and re-engages `stickToBottom`
 * (`command="--scroll-to-bottom"`). Hidden automatically while `data-at-bottom` is set on
 * `ScrollArea.Root`. An empty button uses the page's language (`"Jump to bottom"` in English).
 */
export type ScrollAreaJumpToBottomProps = JSX.IntrinsicElements["button"];

interface ScrollAreaContextValue {
  id: string;
  lang: () => string | undefined;
}
const ScrollAreaContext = createContext<ScrollAreaContextValue>();

function useScrollArea(): ScrollAreaContextValue {
  const context = useContext(ScrollAreaContext);
  if (!context) throw notInside("ScrollArea.JumpToBottom", "<ScrollArea.Root>");
  return context;
}

function Root({
  overflowEdgeThreshold,
  stickToBottom,
  stickThreshold,
  onAtBottomChange,
  children,
  ...rest
}: ScrollAreaRootProps) {
  // The custom scrollbars, overflow state and stick-to-bottom (decision-63).
  scrollAreaScript();
  const generated = useId();
  const id = untrack(() => rest.id) ?? generated;
  const initialAtBottom = untrack(() => (stickToBottom ? "" : undefined));
  return (
    <ScrollAreaContext value={{ id, lang: () => rest.lang }}>
      <lu-scroll-area
        {...rest}
        id={id}
        overflow-edge-threshold={overflowEdgeThreshold}
        stick-to-bottom={stickToBottom ? "" : undefined}
        stick-threshold={stickThreshold}
        data-at-bottom={initialAtBottom}
        on:atbottomchange={chained(
          rest["on:atbottomchange"],
          (event: CustomEvent<ScrollAreaAtBottomChangeDetail>) =>
            onAtBottomChange?.(event.detail.atBottom),
        )}
      >
        {children}
      </lu-scroll-area>
    </ScrollAreaContext>
  );
}

function Viewport({ children, ...rest }: ScrollAreaViewportProps) {
  return (
    <div tabindex={0} {...rest} data-viewport="">
      {children}
    </div>
  );
}

function Content({ children, ...rest }: ScrollAreaContentProps) {
  return <div {...rest}>{children}</div>;
}

function Scrollbar({ orientation, keepMounted, children, ...rest }: ScrollAreaScrollbarProps) {
  return (
    <div
      {...rest}
      aria-hidden="true"
      data-scrollbar=""
      data-orientation={orientation ?? "vertical"}
      data-keep-mounted={keepMounted ? "" : undefined}
    >
      {children}
    </div>
  );
}

function Thumb(props: ScrollAreaThumbProps) {
  return <div {...props} data-thumb="" />;
}

function Corner(props: ScrollAreaCornerProps) {
  return <div {...props} data-corner="" hidden />;
}

function JumpToBottom({ children, ...rest }: ScrollAreaJumpToBottomProps) {
  const area = useScrollArea();
  return (
    <button
      type="button"
      aria-label={
        children === undefined
          ? jumpToBottomLabel(labelLanguage(rest.lang ?? area.lang()))
          : undefined
      }
      {...rest}
      data-jump-to-bottom=""
      command="--scroll-to-bottom"
      commandfor={area.id}
    >
      {children}
    </button>
  );
}

/**
 * A scrolling region with custom scrollbars over native scrolling, after Base UI's ScrollArea: the
 * wheel, touch, the keyboard and find-in-page scroll it as any scroller, and the scrollbars show
 * where it is. Opt in to `stickToBottom` for streaming feeds and chat logs, paired with
 * `ScrollArea.JumpToBottom`. Unstyled: style the parts through `class`, `[data-orientation]`,
 * `[data-hovering]`, `[data-scrolling]`, `[data-has-overflow-y]`, `[data-overflow-y-end]`,
 * `[data-at-bottom]` and the `--lu-scroll-area-*` custom properties.
 *
 * @example
 * <ScrollArea.Root style={{ height: "12rem" }}>
 *   <ScrollArea.Viewport aria-label="Release notes" role="region">
 *     <ScrollArea.Content>…</ScrollArea.Content>
 *   </ScrollArea.Viewport>
 *   <ScrollArea.Scrollbar>
 *     <ScrollArea.Thumb />
 *   </ScrollArea.Scrollbar>
 * </ScrollArea.Root>
 */
export const ScrollArea = { Root, Viewport, Content, Scrollbar, Thumb, Corner, JumpToBottom };
