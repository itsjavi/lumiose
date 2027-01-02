// Popover (decision-62, TASK-356): a native `popover="auto"` opened and closed by its trigger's
// `popovertarget`, so it works in server HTML with no JavaScript, placed next to the trigger with
// CSS anchor positioning (placement.css). The popup is a non-modal dialog (`role="dialog"`), as in
// Base UI and Zag. The popup element is the only state: the trigger, a close button, Escape, a
// click outside and the `open` prop all end in its `toggle` event, the single source of
// `onOpenChange`. Ported from Timeless's approach (https://timeless.build).
//
// TASK-394: a trigger may open the popover on hover (`openOnHover`, after `delay`, closing
// `closeDelay` after the pointer leaves both), which popover-hover.script.ts times (only hover
// triggers load it, TASK-541) and popover.script.ts follows. A `modal` popover is a
// modal `<dialog>` instead, opened by the trigger's `command="show-modal"`: the page behind it is
// inert and does not scroll, focus stays inside, and a press outside or Escape closes it.
import { NativeButton, type NativeProps } from "../native.tsx";
import { liveProps, Heading, TextPart, type PartProps } from "../render.tsx";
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
import dialogScript from "../dialog/dialog.script.ts?client";
import {
  anchorName,
  placement,
  withStyle,
  type CenteredPlacementProps,
} from "../placement/placement.ts";
import popoverScript from "./popover.script.ts?client";
import popoverHoverScript from "./popover-hover.script.ts?client";
import { OUTSIDE_TOOLBAR, ToolbarContext } from "../toolbar/context.ts";
import { chained } from "../batched.ts";
import { notInside } from "../not-inside.ts";
import type { Without } from "../without.ts";

/**
 * `Popover.Root` renders no element: it holds the ids its parts share. `bind:open={signal}`
 * stands in for `open` and `onOpenChange`.
 */
export interface PopoverRootProps {
  /**
   * Opens (`true`) or closes (`false`) the popover when it changes, in the browser. Pair it with
   * `onOpenChange` to keep a signal in sync; leave both out and the popover keeps its own state.
   * Server HTML always starts closed: a popover only opens from script or its trigger.
   */
  open?: boolean;
  /** Called after the popover opens or closes, whatever opened or closed it. */
  onOpenChange?: (open: boolean) => void;
  /**
   * A modal popover: the rest of the page is inert and does not scroll, focus stays in the popup,
   * and a press outside or Escape closes it. The popup is then a modal `<dialog>`. With
   * `"trap-focus"`, only Tab and Shift+Tab stay in the popup: the page still scrolls and takes
   * presses (one outside closes it).
   */
  modal?: boolean | "trap-focus";
  /** The other parts: a `Popover.Trigger` and the `Popover.Popup`, anywhere inside. */
  children?: JSX.Element;
}

/**
 * A `<button>` that opens and closes the popover (`popovertarget`, or `command="show-modal"` when
 * modal), and its anchor.
 */
export type PopoverTriggerProps = NativeProps<"button"> & {
  /**
   * Hovering the trigger with a mouse or a pen opens the popover too, and it closes once the
   * pointer has left the trigger and the popup. A click keeps it open; touch and the keyboard
   * open it with a click, as without. Not for a modal popover.
   */
  openOnHover?: boolean;
  /** With `openOnHover`: how long the pointer rests on the trigger before it opens, in ms. Default `300`. */
  delay?: number;
  /** With `openOnHover`: how long it stays open after the pointer leaves, in ms. Default `0`. */
  closeDelay?: number;
};
/** The popup: a `<div popover role="dialog">` (a modal `<dialog>`), placed next to the trigger. */
export type PopoverPopupProps = Without<JSX.IntrinsicElements["div"], "id"> &
  CenteredPlacementProps;
/** The `<h2>` that names the popover. */
export type PopoverTitleProps = PartProps<"Title", "h2">;
/** The `<p>` that describes the popover. */
export type PopoverDescriptionProps = PartProps<"Text", "p">;
/** A `<button>` that closes the popover (`popovertargetaction="hide"`, or `command="close"`). */
export type PopoverCloseProps = NativeProps<"button">;

interface PopoverContextValue {
  id: string;
  modal: boolean;
  trapFocus: boolean;
  trigger: JSX.Ref<HTMLButtonElement>;
  popup: JSX.Ref<HTMLElement>;
  onToggle: (open: boolean) => void;
  popupId: string;
  titleId: string;
  descriptionId: string;
  /** How many Title and Description parts are rendered: the popup references only those. */
  titles: Signal<number>;
  descriptions: Signal<number>;
}

const PopoverContext = createContext<PopoverContextValue>();

function usePopover(): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (!context) throw notInside("Popover parts", "<Popover.Root>");
  return context;
}

function Root(props: PopoverRootProps) {
  // Focus on open and its return, `aria-expanded`, and placement without anchor positioning; the
  // page loads it once (decision-63).
  popoverScript();
  const modal = untrack(() => props.modal === true);
  // A modal popover is a modal <dialog>: Dialog's script closes its gaps (invoker commands where
  // missing, light dismiss, focus return, scroll lock).
  if (modal) dialogScript();
  const id = useId();
  const trigger = ref<HTMLButtonElement>();
  const popup = ref<HTMLElement>();
  const context: PopoverContextValue = {
    id,
    modal,
    trapFocus: untrack(() => props.modal === "trap-focus"),
    trigger,
    popup,
    onToggle: (next) => props.onOpenChange?.(next),
    popupId: `${id}-popup`,
    titleId: `${id}-title`,
    descriptionId: `${id}-description`,
    titles: signal(0),
    descriptions: signal(0),
  };

  // The `open` prop drives the native state; the popup's `toggle` event reports back, so a signal
  // written by `onOpenChange` sees the same value again and nothing loops.
  effect(() => {
    const element = popup();
    const wanted = props.open;
    if (!element?.isConnected || wanted === undefined) return;
    if (element instanceof HTMLDialogElement) {
      if (wanted && !element.open) element.showModal();
      else if (!wanted && element.open) element.close();
      return;
    }
    const shown = element.matches(":popover-open");
    // A manual popover, as the client script makes it on a trigger's click: the script's shared
    // dismissal closes it. `source` makes the trigger the popover's invoker, as a click on it
    // does: focus order and nesting follow it.
    if (wanted && !shown) {
      element.popover = "manual";
      (element.showPopover as (options?: { source?: HTMLElement }) => void)({
        source: trigger(),
      });
    } else if (!wanted && shown) element.hidePopover();
  });

  return <PopoverContext value={context}>{props.children}</PopoverContext>;
}

// Each part spreads the caller's props first, so they override the defaults (`type`, the label
// references), and sets the wiring last, so `id` and `popovertarget` stay consistent.

function Trigger({
  children,
  ref: forwarded,
  openOnHover,
  delay,
  closeDelay,
  ...rest
}: PopoverTriggerProps) {
  const popover = usePopover();
  // A disabled Toolbar disables it: focusable, it opens nothing (TASK-437 M13).
  const toolbar = useContext(ToolbarContext);
  const off = untrack(() => toolbar?.disabled() === true);
  // A modal popover opens with an invoker command; the others with `popovertarget`.
  const opens = off
    ? { "aria-disabled": "true" as const, "data-lu-disabled": "" as const }
    : popover.modal
      ? { command: "show-modal", commandfor: popover.popupId, "aria-expanded": "false" as const }
      : { popovertarget: popover.popupId };
  // A function, so hover opening and its delays follow the props: the script reads them from
  // the trigger at each hover (TASK-477). Only a hover trigger loads the hover timing (TASK-541),
  // on a server page or in an island, once `openOnHover` is on: the call is conditional, so an
  // island loads the script when it is made (TASK-551).
  const hover = () => {
    if (openOnHover && !popover.modal && !off) {
      popoverHoverScript();
      return { "data-open-on-hover": "", "data-delay": delay, "data-close-delay": closeDelay };
    }
    return {
      "data-open-on-hover": undefined,
      "data-delay": undefined,
      "data-close-delay": undefined,
    };
  };
  return (
    <NativeButton
      type="button"
      aria-haspopup="dialog"
      {...rest}
      {...liveProps(hover)}
      ref={(element: HTMLButtonElement) => {
        popover.trigger(element);
        forwarded?.(element);
      }}
      style={withStyle(rest.style, { "anchor-name": anchorName(popover.id) })}
      {...opens}
    >
      {children}
    </NativeButton>
  );
}

function Popup({
  children,
  ref: forwarded,
  side,
  align,
  sideOffset,
  alignOffset,
  "on:toggle": nativeToggle,
  ...rest
}: PopoverPopupProps) {
  const popover = usePopover();
  // The server writes the attributes before it renders the children, so it renders them first to
  // know which Title and Description exist (as Dialog.Popup does), once.
  // Its content is not a surrounding toolbar's (TASK-413).
  const inside = () => <ToolbarContext value={OUTSIDE_TOOLBAR}>{children}</ToolbarContext>;
  const content = isServer ? untrack(inside) : undefined;
  const attach = (element: HTMLElement) => {
    popover.popup(element);
    forwarded?.(element as HTMLDivElement);
  };
  // The same listener serves the default div and the modal dialog.
  const handleToggle = chained(
    () => nativeToggle as JSX.HTMLProps<HTMLElement>["on:toggle"],
    (event: ToggleEvent) => popover.onToggle(event.newState === "open"),
  );

  // Modal: a <dialog> that a press outside closes (`closedby="any"`), as Base UI's does.
  return popover.modal ? (
    <dialog
      aria-labelledby={popover.titles() > 0 ? popover.titleId : undefined}
      aria-describedby={popover.descriptions() > 0 ? popover.descriptionId : undefined}
      {...(rest as JSX.IntrinsicElements["dialog"])}
      {...placement(
        { side, align, sideOffset, alignOffset, style: rest.style },
        popover.id,
        "bottom",
      )}
      ref={attach}
      id={popover.popupId}
      closedby="any"
      on:toggle={handleToggle}
    >
      {isServer ? content : inside()}
    </dialog>
  ) : (
    <div
      role="dialog"
      aria-labelledby={popover.titles() > 0 ? popover.titleId : undefined}
      aria-describedby={popover.descriptions() > 0 ? popover.descriptionId : undefined}
      {...rest}
      {...placement(
        { side, align, sideOffset, alignOffset, style: rest.style },
        popover.id,
        "bottom",
      )}
      ref={attach}
      id={popover.popupId}
      popover="auto"
      data-trap-focus={popover.trapFocus ? "" : undefined}
      on:toggle={handleToggle}
    >
      {isServer ? content : inside()}
    </div>
  );
}

/** Counts a rendered part in `count` while it is mounted. */
function register(count: Signal<number>) {
  count.update((n) => n + 1);
  onCleanup(() => count.update((n) => n - 1));
}

function Title({ children, ...rest }: PopoverTitleProps) {
  const popover = usePopover();
  // A caller's `id` names it: the Popup renders its parts before its own attributes on the server,
  // and follows them in the browser (TASK-441 M39).
  if (rest.id) popover.titleId = rest.id;
  register(popover.titles);
  return (
    <Heading {...rest} data-title="" id={popover.titleId}>
      {children}
    </Heading>
  );
}

function Description({ children, ...rest }: PopoverDescriptionProps) {
  const popover = usePopover();
  // As Title's.
  if (rest.id) popover.descriptionId = rest.id;
  register(popover.descriptions);
  return (
    <TextPart {...rest} data-description="" id={popover.descriptionId}>
      {children}
    </TextPart>
  );
}

function Close({ children, ...rest }: PopoverCloseProps) {
  const popover = usePopover();
  const closes = popover.modal
    ? { command: "close", commandfor: popover.popupId }
    : { popovertarget: popover.popupId, popovertargetaction: "hide" as const };
  return (
    <NativeButton type="button" {...rest} {...closes}>
      {children}
    </NativeButton>
  );
}

/**
 * A popup anchored to its trigger: a non-modal dialog that a click outside, Escape or a close
 * button dismisses; or opened on hover (`openOnHover`); or modal (`modal`). No JavaScript needed
 * to open and close it: the native popover and `popovertarget` (a modal `<dialog>` and invoker
 * commands) do the work, in server HTML too. Unstyled: style the parts through `class` and native
 * state (`:popover-open`, `[open]`, `[aria-expanded]`, `[data-side]`).
 *
 * @example
 * <Popover.Root>
 *   <Popover.Trigger>Notifications</Popover.Trigger>
 *   <Popover.Popup side="bottom" align="start" sideOffset={8}>
 *     <Popover.Title>Notifications</Popover.Title>
 *     <Popover.Description>You are all caught up.</Popover.Description>
 *     <Popover.Close>Close</Popover.Close>
 *   </Popover.Popup>
 * </Popover.Root>
 */
export const Popover = { Root, Trigger, Popup, Title, Description, Close };
