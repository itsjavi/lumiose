// Marquee (decision-62, decision-92, TASK-649): accessible infinite-scroll strip for logos,
// tickers, and announcements. Without JavaScript, renders a clean single-copy scrollable flex
// strip with `Marquee.Toggle` hidden. Its client script (marquee.script.ts, decision-63) adds
// constant-speed compositor scrolling (`ResizeObserver`), `aria-hidden="true"` + `inert` clones,
// `autoFill`, off-screen pausing (`IntersectionObserver`), hover/focus-within interaction pause,
// finite `loopCount` completion, `prefers-reduced-motion: reduce` fallback, and WCAG 2.2.2
// Pause/Play toggle control. TASK-662 (decision-99): `pauseOnClick` pauses on a click or tap, and
// without `Marquee.Toggle` Root renders a Pause/Play button that shows only while it has focus.
import { labelLanguage } from "../locale/language.ts";
import { createContext, effect, ref, signal, untrack, useContext } from "lumiose";
import { chained } from "../batched.ts";
import { marqueeLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import { withStyle } from "../placement/placement.ts";
import type {
  MarqueeEdgeSide,
  MarqueeElement,
  MarqueeOrientation,
  MarqueePausedChangeDetail,
  MarqueeSide,
} from "./marquee.script.ts";
import marqueeScript from "./marquee.script.ts?client";

export type {
  MarqueeEdgeSide,
  MarqueeElement,
  MarqueeOrientation,
  MarqueePausedChangeDetail,
  MarqueeSide,
} from "./marquee.script.ts";
import type { Without } from "../without.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Marquee's element, rendered by `Marquee.Root`. Properties `side`, `speed`, `spacing`,
       * `autoFill`, `reverse`, `paused`, `pauseOnInteraction`, `pauseOnClick`, `loopCount`; events
       * `pausedchange`,
       * `loopcomplete`; CSS custom properties `--lu-marquee-spacing`, `--lu-marquee-duration`,
       * `--lu-marquee-loops`; and state attributes `data-orientation`, `data-side`, `data-reverse`,
       * `data-paused`, `data-user-paused`, `data-reduced-motion`, `data-complete`.
       */
      "lu-marquee": JSX.HTMLProps<MarqueeElement> & {
        side?: MarqueeSide;
        speed?: number;
        spacing?: string;
        "auto-fill"?: string;
        reverse?: string;
        paused?: boolean;
        "pause-on-interaction"?: string;
        "pause-on-click"?: string;
        "loop-count"?: string;
      };
    }
  }
}

/**
 * The element props Root passes to `<lu-marquee>`, without the brand of intrinsic elements'
 * props, so that `bind:paused` applies to `Marquee.Root`.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<MarqueeElement> as K extends string ? K : never
  ]: JSX.HTMLProps<MarqueeElement>[K];
};

/**
 * `Marquee.Root` renders `<lu-marquee>` around `Viewport`, `Content`, `Item`, optional `Edge`
 * masks, and `Toggle`. `bind:paused={signal}` stands in for `paused` and `onPausedChange`.
 */
export interface MarqueeRootProps extends Without<ElementProps, "children" | "lang"> {
  /**
   * Direction the marquee scrolls toward: `"start"` (default, inline-start in LTR/RTL),
   * `"end"` (inline-end), `"top"`, or `"bottom"`. Vertical sides set `data-orientation="vertical"`.
   */
  side?: MarqueeSide;
  /** Scroll speed in pixels per second. Default `50`. */
  speed?: number;
  /** CSS length gap between items and loop copies (`--lu-marquee-spacing`). Default `"1rem"`. */
  spacing?: string;
  /** Clones enough copies so the track fills the viewport seamlessly without gaps. Default `false`. */
  autoFill?: boolean;
  /** Reverses the scroll direction. Default `false`. */
  reverse?: boolean;
  /** Controls the paused state when it changes. Pair with `onPausedChange` (or use `bind:paused`). */
  paused?: boolean;
  /** Initial paused state when `paused` is left out. Default `false`. */
  defaultPaused?: boolean;
  /** Called whenever the user toggles pause/play (`pausedchange` DOM event). */
  onPausedChange?: (paused: boolean) => void;
  /** Pauses while hovered or focused inside the viewport. Default `true`. */
  pauseOnInteraction?: boolean;
  /**
   * A click or tap on the strip, outside links, buttons and other interactive content, pauses
   * or resumes it until the next one. Without `Marquee.Toggle`, Root also renders a Pause/Play
   * button that keyboard users reach first and that shows only while it has focus. Default `true`.
   */
  pauseOnClick?: boolean;
  /** Number of loop iterations before stopping (`0` = infinite). Default `0`. */
  loopCount?: number;
  /** Called when a finite `loopCount` finishes (`loopcomplete` DOM event). */
  onLoopComplete?: () => void;
  /**
   * BCP 47 language tag used for default localized Pause/Play toggle labels.
   * Defaults to the page's language.
   */
  lang?: string;
  /** The `Marquee` parts (`Viewport`, `Content`, `Item`, `Edge`, `Toggle`). */
  children?: JSX.Element;
}

/**
 * The overflow container (`<div data-viewport="">`) holding `Marquee.Content` and its cloned loop
 * tracks. Scrolls natively without JavaScript or under `prefers-reduced-motion: reduce`.
 */
export type MarqueeViewportProps = JSX.IntrinsicElements["div"];

/**
 * The animated track (`<div data-content="">`) holding `Marquee.Item` children. The client script
 * clones copies with `data-clone`, `aria-hidden="true"`, and `inert`.
 */
export type MarqueeContentProps = JSX.IntrinsicElements["div"];

/** An individual item wrapper (`<div data-item="">`) inside `Marquee.Content`. */
export type MarqueeItemProps = JSX.IntrinsicElements["div"];

/**
 * A decorative edge fade mask (`<div data-edge="" data-side={side} aria-hidden="true">`) aligned
 * to the viewport's logical start or end edge.
 */
export type MarqueeEdgeProps = Without<JSX.IntrinsicElements["div"], "aria-hidden"> & {
  /** Which logical edge to mask: `"start"` or `"end"`. */
  side: MarqueeEdgeSide;
};

/**
 * WCAG 2.2.2 Pause/Play `<button type="button" data-toggle="">`. Uses localized `"Pause"` /
 * `"Play"` labels without `aria-pressed`, renders `--lu-icon-pause` / `--lu-icon-play` when
 * `:empty` in the default theme, and stays hidden before `:defined` (no-JS).
 */
export type MarqueeToggleProps = JSX.IntrinsicElements["button"] & {
  /** Accessible label while running. Defaults to localized `"Pause"`. */
  pauseLabel?: string;
  /** Accessible label while paused. Defaults to localized `"Play"`. */
  playLabel?: string;
};

interface MarqueeContextValue {
  side: () => MarqueeSide;
  orientation: () => MarqueeOrientation;
  paused: () => boolean;
  lang: () => string | undefined;
}

const MarqueeContext = createContext<MarqueeContextValue>();

function useMarquee(part: string): MarqueeContextValue {
  const context = useContext(MarqueeContext);
  if (!context) throw notInside(`Marquee.${part}`, "<Marquee.Root>");
  return context;
}

function orientationOf(side: MarqueeSide): MarqueeOrientation {
  return side === "top" || side === "bottom" ? "vertical" : "horizontal";
}

function Root({
  side,
  speed,
  spacing,
  autoFill,
  reverse,
  paused,
  defaultPaused,
  onPausedChange,
  pauseOnInteraction,
  pauseOnClick,
  loopCount,
  onLoopComplete,
  lang,
  style,
  children,
  ...rest
}: MarqueeRootProps) {
  // Constant-speed compositor scrolling, inert clones, off-screen/interaction/reduced-motion pause (decision-63).
  marqueeScript();
  const hostRef = ref<MarqueeElement>();
  const currentPaused = signal(untrack(() => paused ?? defaultPaused ?? false));

  effect(() => {
    const next = paused;
    if (next === undefined) return;
    currentPaused.set(next);
    const host = hostRef();
    if (host?.isConnected && host.paused !== next) host.paused = next;
  });

  const resolvedSide = (): MarqueeSide => side ?? "start";
  const resolvedOrientation = (): MarqueeOrientation => orientationOf(resolvedSide());
  const isPaused = () => paused ?? currentPaused();

  const context: MarqueeContextValue = {
    side: resolvedSide,
    orientation: resolvedOrientation,
    paused: isPaused,
    lang: () => labelLanguage(lang),
  };

  const loops = () =>
    loopCount !== undefined && Number.isFinite(loopCount) && loopCount > 0
      ? String(Math.floor(loopCount))
      : undefined;

  const vars = () => {
    const out: Record<string, string> = {};
    if (spacing !== undefined) out["--lu-marquee-spacing"] = spacing;
    const count = loops();
    if (count !== undefined) out["--lu-marquee-loops"] = count;
    return out;
  };

  return (
    <MarqueeContext value={context}>
      <lu-marquee
        {...rest}
        ref={(element: MarqueeElement) => {
          hostRef(element);
          rest.ref?.(element);
        }}
        style={withStyle(style, vars())}
        lang={lang}
        side={side}
        speed={speed}
        spacing={spacing}
        auto-fill={autoFill ? "" : undefined}
        reverse={reverse ? "" : undefined}
        paused={isPaused() || undefined}
        pause-on-interaction={pauseOnInteraction === false ? "false" : undefined}
        pause-on-click={pauseOnClick === false ? "false" : undefined}
        loop-count={loops()}
        data-orientation={resolvedOrientation()}
        data-side={resolvedSide()}
        data-reverse={reverse ? "" : undefined}
        data-paused={isPaused() ? "" : undefined}
        data-user-paused={isPaused() ? "" : undefined}
        on:pausedchange={chained(rest["on:pausedchange"], (event: Event) => {
          const detail = (event as CustomEvent<MarqueePausedChangeDetail>).detail;
          if (!detail) return;
          if (detail.paused === untrack(currentPaused)) return;
          currentPaused.set(detail.paused);
          onPausedChange?.(detail.paused);
        })}
        on:loopcomplete={chained(rest["on:loopcomplete"], () => {
          onLoopComplete?.();
        })}
      >
        {pauseOnClick === false ? null : (
          // First in the tab order, clipped until focused; an author's Toggle hides it (CSS).
          <button
            type="button"
            data-focus-toggle=""
            aria-label={
              isPaused() ? marqueeLabels(context.lang()).play : marqueeLabels(context.lang()).pause
            }
          />
        )}
        {children}
      </lu-marquee>
    </MarqueeContext>
  );
}

function Viewport({ children, ...rest }: MarqueeViewportProps) {
  useMarquee("Viewport");
  return (
    <div {...rest} data-viewport="">
      {children}
    </div>
  );
}

function Content({ children, ...rest }: MarqueeContentProps) {
  useMarquee("Content");
  return (
    <div {...rest} data-content="">
      {children}
    </div>
  );
}

function Item({ children, ...rest }: MarqueeItemProps) {
  useMarquee("Item");
  return (
    <div {...rest} data-item="">
      {children}
    </div>
  );
}

function Edge({ side, children, ...rest }: MarqueeEdgeProps) {
  useMarquee("Edge");
  return (
    <div {...rest} data-edge="" data-side={side} aria-hidden="true">
      {children}
    </div>
  );
}

function Toggle({ pauseLabel, playLabel, children, ...rest }: MarqueeToggleProps) {
  const marquee = useMarquee("Toggle");
  const custom = () => rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
  const label = () => {
    if (custom() || children !== undefined) return undefined;
    const defaults = marqueeLabels(marquee.lang());
    return marquee.paused() ? (playLabel ?? defaults.play) : (pauseLabel ?? defaults.pause);
  };
  return (
    <button
      type="button"
      {...rest}
      data-toggle=""
      aria-label={rest["aria-label"] ?? label()}
      data-pause-label={pauseLabel}
      data-play-label={playLabel}
      data-custom-label={custom() ? "" : undefined}
    >
      {children}
    </button>
  );
}

/**
 * An accessible infinite-scroll strip for logo rows, tickers, and announcements. Uses
 * constant-speed compositor scrolling (`transform: translate3d`), marks cloned tracks
 * `aria-hidden="true"` and `inert`, pauses off-screen and on hover/focus-within, falls back to
 * native overflow scrolling under `prefers-reduced-motion: reduce` and without JavaScript, and
 * provides `Marquee.Toggle` for WCAG 2.2.2 Pause/Play control.
 *
 * @example
 * <Marquee.Root class="lu-marquee">
 *   <Marquee.Edge side="start" />
 *   <Marquee.Viewport>
 *     <Marquee.Content>
 *       <Marquee.Item>Acme</Marquee.Item>
 *       <Marquee.Item>Globex</Marquee.Item>
 *       <Marquee.Item>Initech</Marquee.Item>
 *     </Marquee.Content>
 *   </Marquee.Viewport>
 *   <Marquee.Edge side="end" />
 *   <Marquee.Toggle />
 * </Marquee.Root>
 */
export const Marquee = {
  Root,
  Viewport,
  Content,
  Item,
  Edge,
  Toggle,
};
