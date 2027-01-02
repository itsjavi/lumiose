// Places an anchored popup next to its trigger where CSS anchor positioning is missing (Firefox
// before 147, Safari before 26): the same sides, alignment, offsets and flips as placement.css,
// from the popup's `data-side` and `data-align`. Client scripts call it while a popup is open. A
// popup taller than the room on both sides takes the roomier one, and `--lu-available-height`
// caps it there (placement.css lets it scroll, TASK-428). It also places, on opening, scroll and
// resize, a popup whose anchor sits in a fixed box (a submenu's, in its menu's popover) where the
// browser's anchor positioning misplaces it on a scrolled page (`misanchored`: Safari 27.0).
//
// It also watches the trigger of every open anchored popover (not a modal one): scrolled out of
// view, of the page or of a scroller around it, the popup gets `data-anchor-hidden`, which
// placement.css hides until the trigger is back (TASK-453 L28). CSS alone (`position-visibility:
// anchors-visible`) covers inner scrollers, and in Chromium only. The trigger is the element whose
// `anchor-name` the popup's `position-anchor` names, or the one `place` was given: under a strict
// CSP a browser without anchor positioning cannot read either name (TASK-475).
// It must not import `lumiose`: server-rendered pages load it without the runtime.

// The stylesheet starts at anchor-name, but a browser can parse that and still lack
// the alignment, named fallbacks or sizing needed near a viewport edge (TASK-686).
const anchorStyles = typeof CSS !== "undefined" && CSS.supports("anchor-name: --a");
export const anchoring =
  anchorStyles &&
  typeof CSSPositionTryRule !== "undefined" &&
  [
    "position-anchor: --a",
    "top: anchor(bottom)",
    "inset-inline-start: anchor(self-start)",
    "inset-inline-end: anchor(self-end)",
    "justify-self: anchor-center",
    "align-self: anchor-center",
    "position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --lu-fit-below",
    "position-visibility: anchors-visible",
    "min-inline-size: anchor-size(inline)",
  ].every((declaration) => CSS.supports(declaration));

/**
 * Whether the browser's anchor positioning misplaces a popup on a scrolled page when its anchor
 * sits in a fixed-position box: WebKit (Safari 27.0) subtracts the page's scroll a second time, so
 * a submenu, whose trigger is in its menu's popover, opens a scroll away, out of view. Unknown
 * until a probe can tell, with the page scrolled.
 */
let scrollMisplaces: boolean | undefined;

/** Whether `element` or an ancestor is fixed: a popover or a modal dialog, by the UA styles. */
function inFixed(element: Element): boolean {
  for (let each: Element | null = element; each; each = each.parentElement) {
    if (getComputedStyle(each).position === "fixed") return true;
  }
  return false;
}

/** An anchor in a fixed box and a box anchored to it: whether the box lands on the anchor. */
function probe(): boolean {
  const hidden =
    "position: fixed; top: 0; left: 0; width: 1px; height: 1px; visibility: hidden; pointer-events: none;";
  const host = document.createElement("div");
  const anchor = document.createElement("div");
  const box = document.createElement("div");
  host.style.cssText = hidden;
  anchor.style.cssText = "anchor-name: --lu-scroll-probe; width: 1px; height: 1px;";
  box.style.cssText = `${hidden} position-anchor: --lu-scroll-probe; top: anchor(top); left: anchor(left);`;
  host.append(anchor);
  document.body.append(host, box);
  const a = anchor.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  host.remove();
  box.remove();
  return Math.abs(a.top - b.top) > 1 || Math.abs(a.left - b.left) > 1;
}

/**
 * Whether CSS anchor positioning misplaces, right now, a popup anchored to `anchor`: then the
 * popup's script places it with `place`, as where anchor positioning is missing.
 */
export function misanchored(anchor: Element): boolean {
  if (!anchoring || scrollMisplaces === false || !inFixed(anchor)) return false;
  if (scrollMisplaces === undefined) {
    // At the top of the page the bug has no effect, and the probe cannot see it.
    if (!scrollX && !scrollY) return false;
    scrollMisplaces = probe();
  }
  return scrollMisplaces;
}

/** An offset property's length in pixels: custom properties compute to what was written. */
function px(style: CSSStyleDeclaration, name: string): number {
  const value = style.getPropertyValue(name).trim();
  const length = Number.parseFloat(value) || 0;
  if (value.endsWith("rem")) {
    return length * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  }
  if (value.endsWith("em")) return length * Number.parseFloat(style.fontSize);
  return length;
}

/** WebKit can apply CSS zoom without exposing currentCSSZoom. Each ancestor's zoom compounds. */
function popupZoom(popup: HTMLElement): number {
  if (popup.currentCSSZoom) return popup.currentCSSZoom;
  let zoom = 1;
  for (let node: Element | null = popup; node; node = node.parentElement) {
    zoom *= Number(getComputedStyle(node).zoom) || 1;
  }
  return zoom;
}

/**
 * Sets the popup's position from its trigger's box, in viewport pixels. An open popover also
 * starts watching the trigger, which its `anchor-name` may not name where the browser lacks
 * anchor positioning and a strict CSP moved `style` into a stylesheet (TASK-475).
 */
export function place(popup: HTMLElement, trigger: Element) {
  if (trigger instanceof Element && popup.matches("[popover][data-side]:popover-open")) {
    watch(popup, trigger);
  }
  const style = getComputedStyle(popup);
  const rtl = style.direction === "rtl";
  const gap = px(style, "--lu-side-offset");
  const shift = px(style, "--lu-align-offset");
  const align = popup.dataset.align ?? "center";
  let side = popup.dataset.side ?? "bottom";
  if (side === "inline-start") side = rtl ? "right" : "left";
  if (side === "inline-end") side = rtl ? "left" : "right";

  // Rects and the viewport include CSS zoom. Insets, offsets and offsetWidth/Height
  // are in the popup's own CSS pixels, even when its trigger has a different zoom.
  const rect = trigger.getBoundingClientRect();
  const zoom = popupZoom(popup);
  const a = {
    left: rect.left / zoom,
    right: rect.right / zoom,
    top: rect.top / zoom,
    bottom: rect.bottom / zoom,
    width: rect.width / zoom,
    height: rect.height / zoom,
  };
  // Measured at its full height: the room it is given below comes from where it goes.
  popup.style.removeProperty("--lu-available-height");
  const { offsetWidth: w } = popup;
  let h = popup.offsetHeight;
  const vw = window.innerWidth / zoom;
  const vh = window.innerHeight / zoom;
  const below = vh - a.bottom - gap;
  const above = a.top - gap;
  // Flip to the opposite side when the popup does not fit and fits there, or has more room.
  if (side === "bottom" && h > below && (h <= above || above > below)) side = "top";
  else if (side === "top" && h > above && (h <= below || below > above)) side = "bottom";
  else if (side === "right" && a.right + gap + w > vw && a.left - gap - w >= 0) side = "left";
  else if (side === "left" && a.left - gap - w < 0 && a.right + gap + w <= vw) side = "right";
  // Beside the trigger on neither side: below it, or above it, centred.
  let centred = align === "center";
  if ((side === "left" || side === "right") && a.left - gap - w < 0 && a.right + gap + w > vw) {
    side = a.bottom + gap + h <= vh || a.top - gap - h < 0 ? "bottom" : "top";
    centred = true;
  }

  let x: number;
  let y: number;
  if (side === "top" || side === "bottom") {
    const room = side === "bottom" ? below : above;
    if (h > room) {
      popup.style.setProperty("--lu-available-height", `${Math.max(room, 0)}px`);
      h = popup.offsetHeight;
    }
    y = side === "bottom" ? a.bottom + gap : a.top - gap - h;
    const start = rtl ? a.right - w - shift : a.left + shift;
    const end = rtl ? a.left + shift : a.right - w - shift;
    x = centred ? a.left + (a.width - w) / 2 + shift : align === "start" ? start : end;
    x = Math.min(Math.max(x, 0), vw - w);
  } else {
    x = side === "right" ? a.right + gap : a.left - gap - w;
    y =
      align === "start"
        ? a.top + shift
        : align === "end"
          ? a.bottom - h - shift
          : a.top + (a.height - h) / 2 + shift;
    if (h > vh) {
      popup.style.setProperty("--lu-available-height", `${vh}px`);
      h = popup.offsetHeight;
    }
    y = Math.min(Math.max(y, 0), vh - h);
  }
  Object.assign(popup.style, { inset: "auto", margin: "0", left: `${x}px`, top: `${y}px` });
  // Partial support and misanchored fixed triggers still match placement.css. Avoid
  // applying its alignment, offsets and flips a second time.
  if (anchorStyles) {
    Object.assign(popup.style, { justifySelf: "normal", alignSelf: "normal", translate: "none" });
    popup.style.setProperty("position-try-fallbacks", "none");
  }
  if (popup.matches("[popover]:popover-open, dialog[open]")) watchSize(popup, trigger);
}

/** Open popups placed by script: re-placed when their size changes after opening (Base UI #6046). */
const placed = new Map<HTMLElement, { trigger: Element; w: number; h: number }>();
let resizer: ResizeObserver | undefined;

function unplace(popup: HTMLElement): void {
  if (placed.delete(popup)) resizer?.unobserve(popup);
}

function watchSize(popup: HTMLElement, trigger: Element): void {
  if (typeof ResizeObserver !== "function") return;
  resizer ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement;
      const state = placed.get(target);
      if (!state) continue;
      if (!target.isConnected || !target.matches("[popover]:popover-open, dialog[open]")) {
        unplace(target);
        continue;
      }
      if (target.offsetWidth !== state.w || target.offsetHeight !== state.h) {
        place(target, state.trigger);
      }
    }
  });
  const observing = placed.has(popup);
  placed.set(popup, { trigger, w: popup.offsetWidth, h: popup.offsetHeight });
  if (!observing) resizer.observe(popup);
}

/** Open popups anchored in a fixed box, which `misanchored` may tell `place` to place. */
const fixedAnchored = new Map<HTMLElement, Element>();

/** On scroll and resize: places the open popups that anchor positioning misplaces. */
function replace(): void {
  if (scrollMisplaces === false) return follow(false);
  for (const [popup, anchor] of fixedAnchored) {
    if (misanchored(anchor)) place(popup, anchor);
  }
}

function follow(on: boolean): void {
  if (!on) fixedAnchored.clear();
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("scroll", replace, { capture: true, passive: true });
  window[method]("resize", replace);
}

/** The open popups that each watched trigger anchors. */
const anchored = new Map<Element, Set<HTMLElement>>();
let watcher: IntersectionObserver | undefined;

/** The value of `property` in `element`'s style attribute, read raw: a browser may not know it. */
const inline = (element: Element, property: string) =>
  new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`)
    .exec(element.getAttribute("style") ?? "")?.[1]
    ?.trim();

/**
 * The value of `property` on `element`: from its style attribute, else computed. Under a strict
 * CSP the server moves `style` into a stylesheet rule (`data-l-v`), which only a browser that
 * knows the property keeps (TASK-475).
 */
const declared = (element: Element, property: string) =>
  inline(element, property) || getComputedStyle(element).getPropertyValue(property).trim();

/** The trigger whose `anchor-name` the popup's `position-anchor` names. */
function anchorOf(popup: HTMLElement): Element | undefined {
  const name = declared(popup, "position-anchor");
  if (!name || name === "auto") return undefined;
  return [...document.querySelectorAll("[style*='anchor-name'], [data-l-v]")].find(
    (element) =>
      element !== popup &&
      declared(element, "anchor-name")
        .split(/\s*,\s*/)
        .includes(name),
  );
}

/** Watches `anchor` while `popup` is open: off screen, it hides the popup. */
function watch(popup: HTMLElement, anchor: Element): void {
  if (typeof IntersectionObserver !== "function" || anchored.get(anchor)?.has(popup)) return;
  watcher ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      for (const each of anchored.get(entry.target) ?? []) {
        each.toggleAttribute("data-anchor-hidden", !entry.isIntersecting);
      }
    }
  });
  const popups = anchored.get(anchor) ?? new Set();
  popups.add(popup);
  anchored.set(anchor, popups);
  watcher.observe(anchor);
}

function onToggle(event: Event): void {
  const popup = event.target;
  if (!(popup instanceof HTMLElement)) return;
  const open = (event as ToggleEvent).newState === "open";
  if (!open) unplace(popup);
  if (!popup.matches("[popover][data-side]")) return;
  if (open) {
    const anchor = anchorOf(popup);
    if (!anchor) return;
    watch(popup, anchor);
    if (anchoring && scrollMisplaces !== false && inFixed(anchor)) {
      if (fixedAnchored.size === 0) follow(true);
      fixedAnchored.set(popup, anchor);
      if (misanchored(anchor)) place(popup, anchor);
    }
    return;
  }
  if (fixedAnchored.delete(popup) && fixedAnchored.size === 0) follow(false);
  popup.removeAttribute("data-anchor-hidden");
  for (const [anchor, popups] of anchored) {
    if (!popups.delete(popup) || popups.size > 0) continue;
    anchored.delete(anchor);
    watcher?.unobserve(anchor);
  }
}

function onClose(event: Event): void {
  const popup = event.target;
  if (popup instanceof HTMLDialogElement) unplace(popup);
}

// `toggle` and `close` do not bubble: the capture phase sees every popup's.
if (typeof document !== "undefined") {
  document.addEventListener("toggle", onToggle, true);
  document.addEventListener("close", onClose, true);
}
