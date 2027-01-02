// Scroll Area's client script (decision-62, decision-63): it defines `<lu-scroll-area>`, the
// light-DOM element ScrollArea.Root renders, after Base UI's ScrollArea. Scrolling stays native:
// the `[data-viewport]` scrolls with the wheel, touch, the keyboard (it is focusable while it
// overflows) and find-in-page, and nothing traps focus. CSS alone can only recolour and thin the
// native scrollbar (`scrollbar-color`, `scrollbar-width`, `scrollbar-gutter`), not shape it, lay it
// over the content or show it on hover; so the element hides the native scrollbar once it runs
// (scroll-area.css) and draws its own, which are pointer conveniences (`aria-hidden`). Without
// JavaScript the native scrollbars show.
//
// - On every scroll and resize: `data-has-overflow-x` and `-y`, `data-overflow-{x,y}-{start,end}`
//   (more than `overflow-edge-threshold` px of content past that edge) on the element and the
//   viewport; the distances as `--lu-scroll-area-overflow-{x,y}-{start,end}` on the viewport; each
//   `[data-scrollbar]` hidden while its axis does not overflow (unless `data-keep-mounted`), its
//   `[data-thumb]` sized (`--lu-scroll-area-thumb-height` or `-width`) and moved with `transform`;
//   the `[data-corner]` shown when both overflow, its size as `--lu-scroll-area-corner-width` and
//   `-height` on the element.
// - `data-scrolling` while scrolling (and 500 ms after), `data-hovering` on the scrollbars while
//   the pointer is over the area.
// - Dragging a thumb scrolls with it; a press on a scrollbar's track scrolls there. The wheel over
//   a scrollbar scrolls the viewport (which the scrollbar is not inside), and the page only once
//   the viewport cannot scroll that way (TASK-437 M18); a pinch zoom (Ctrl) is the page's.
// - Right to left, a horizontal thumb runs from the right.
// - Stick-to-bottom (TASK-638): with `stick-to-bottom`, appended or resized content (via
//   MutationObserver and ResizeObserver) stays pinned to the bottom, pausing immediately when the
//   user scrolls up (wheel, touch, keyboard, thumb drag, track press or programmatic scroll) and
//   resuming once back within `stick-threshold` (default 24px) or via `scrollToBottom()` /
//   `command="--scroll-to-bottom"`. Exposes `data-at-bottom` and fires `atbottomchange`.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.

/** The smallest thumb, in px, so it stays easy to grab. */
const MIN_THUMB = 16;
/** How long `data-scrolling` stays after the last scroll. */
const SCROLLING = 500;
/** Default distance from the bottom (px) that still counts as at the bottom. */
const DEFAULT_STICK_THRESHOLD = 24;
/** Invoker command that scrolls the viewport to the bottom and re-engages stick-to-bottom. */
const SCROLL_TO_BOTTOM_COMMAND = "--scroll-to-bottom";

/** Detail of `<lu-scroll-area>`'s `atbottomchange` event. */
export interface ScrollAreaAtBottomChangeDetail {
  atBottom: boolean;
}

/** Options for `ScrollAreaElement.scrollToBottom()`. */
export interface ScrollAreaScrollToBottomOptions {
  /** `"smooth"` (default unless `prefers-reduced-motion: reduce`) or `"instant"`. */
  behavior?: ScrollBehavior;
}

type Axis = "x" | "y";

const invokers =
  typeof HTMLButtonElement !== "undefined" && "command" in HTMLButtonElement.prototype;

const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export class ScrollAreaElement extends HTMLElement {
  static observedAttributes = ["overflow-edge-threshold", "stick-to-bottom", "stick-threshold"];

  #resize: ResizeObserver | undefined;
  #mutation: MutationObserver | undefined;
  #observed: Element[] = [];
  #scrolling: ReturnType<typeof setTimeout> | undefined;
  #frame = 0;
  /** The scrollbars that listen to the wheel. */
  #wheeled = new WeakSet<HTMLElement>();
  /** Last written custom property values per element, to avoid redundant style mutations on scroll. */
  #vars = new WeakMap<HTMLElement, Map<string, string>>();
  #settled = false;
  #measured = false;
  #stuck = false;
  #scrollingToBottom = false;
  #atBottom: boolean | undefined;
  #lastScrollTop = 0;
  #lastScrollHeight = 0;
  #touchY: number | undefined;

  /** The scrolling element. */
  get viewport(): HTMLElement | null {
    return this.#own<HTMLElement>("[data-viewport]")[0] ?? null;
  }

  /** Whether stick-to-bottom auto-scroll mode is enabled (`stick-to-bottom` attribute). */
  get stickToBottom(): boolean {
    return this.hasAttribute("stick-to-bottom");
  }

  set stickToBottom(value: boolean) {
    this.toggleAttribute("stick-to-bottom", Boolean(value));
  }

  /** Distance from the bottom (px) that still counts as at the bottom (`stick-threshold`). */
  get stickThreshold(): number {
    const raw = this.getAttribute("stick-threshold");
    if (raw === null || raw === "") return DEFAULT_STICK_THRESHOLD;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : DEFAULT_STICK_THRESHOLD;
  }

  set stickThreshold(value: number) {
    this.setAttribute("stick-threshold", String(value));
  }

  /** Whether the viewport is currently within `stickThreshold` of the bottom. */
  get atBottom(): boolean {
    return this.hasAttribute("data-at-bottom");
  }

  #own<T extends Element>(selector: string): T[] {
    return [...this.querySelectorAll<T>(selector)].filter(
      (node) => node.closest("lu-scroll-area") === this,
    );
  }

  #scrollbar(axis: Axis): HTMLElement | undefined {
    const orientation = axis === "y" ? "vertical" : "horizontal";
    return this.#own<HTMLElement>(`[data-scrollbar][data-orientation="${orientation}"]`)[0];
  }

  connectedCallback(): void {
    this.addEventListener("scroll", this.#onScroll, true);
    this.addEventListener("scrollend", this.#onScrollEnd, true);
    this.addEventListener("wheel", this.#onAreaWheel, { capture: true, passive: true });
    this.addEventListener("touchstart", this.#onTouchStart, { capture: true, passive: true });
    this.addEventListener("touchmove", this.#onTouchMove, { capture: true, passive: true });
    this.addEventListener("touchend", this.#onTouchEnd, { capture: true, passive: true });
    this.addEventListener("touchcancel", this.#onTouchEnd, { capture: true, passive: true });
    this.addEventListener("keydown", this.#onKeyDown, true);
    this.addEventListener("command", this.#onCommand);
    this.addEventListener("pointerdown", this.#onPress);
    this.addEventListener("pointerenter", this.#onHover);
    this.addEventListener("pointerleave", this.#onHover);
    this.#resize ??= new ResizeObserver((entries) => {
      const viewport = this.viewport;
      if (!viewport || !this.#visible(viewport)) return;
      if (!this.#measured) {
        if (
          entries.length > 0 &&
          entries.every((entry) => entry.contentRect.width === 0 && entry.contentRect.height === 0)
        ) {
          return;
        }
        this.#initViewport(viewport);
        return;
      }
      if (this.stickToBottom && this.#stuck) this.#onContentChange();
      else this.#schedule();
    });
    const settle = () => {
      if (!this.isConnected) return;
      this.#settled = true;
      this.#observe();
      this.#observeMutations();
      const viewport = this.viewport;
      if (viewport && this.#visible(viewport)) this.#initViewport(viewport);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", settle, { once: true });
    } else queueMicrotask(settle);
  }

  disconnectedCallback(): void {
    this.removeEventListener("scroll", this.#onScroll, true);
    this.removeEventListener("scrollend", this.#onScrollEnd, true);
    this.removeEventListener("wheel", this.#onAreaWheel, true);
    this.removeEventListener("touchstart", this.#onTouchStart, true);
    this.removeEventListener("touchmove", this.#onTouchMove, true);
    this.removeEventListener("touchend", this.#onTouchEnd, true);
    this.removeEventListener("touchcancel", this.#onTouchEnd, true);
    this.removeEventListener("keydown", this.#onKeyDown, true);
    this.removeEventListener("command", this.#onCommand);
    this.removeEventListener("pointerdown", this.#onPress);
    this.removeEventListener("pointerenter", this.#onHover);
    this.removeEventListener("pointerleave", this.#onHover);
    this.#resize?.disconnect();
    this.#mutation?.disconnect();
    this.#observed = [];
    clearTimeout(this.#scrolling);
    cancelAnimationFrame(this.#frame);
    this.#settled = false;
    this.#measured = false;
    this.#vars = new WeakMap();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (!this.#settled || oldValue === newValue) return;
    const viewport = this.viewport;
    if (name === "stick-to-bottom") {
      this.#observeMutations();
      if (!viewport || !this.#visible(viewport)) {
        this.#stuck = false;
        if (this.stickToBottom) this.#measured = false;
        return;
      }
      if (this.stickToBottom) {
        this.#stuck = true;
        this.#followBottom();
      } else {
        this.#stuck = false;
      }
      this.#update(true);
    } else if (name === "stick-threshold" || name === "overflow-edge-threshold") {
      if (viewport && this.#visible(viewport)) this.#update(true);
    }
  }

  /**
   * Scrolls the viewport to the bottom and re-engages `stickToBottom` when enabled. Respects
   * `prefers-reduced-motion: reduce` by falling back to `"instant"`.
   */
  scrollToBottom(options?: ScrollAreaScrollToBottomOptions): void {
    const viewport = this.viewport;
    if (!viewport) return;
    if (this.stickToBottom) this.#stuck = true;
    const max = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    const behavior: ScrollBehavior = reducedMotion() ? "instant" : (options?.behavior ?? "smooth");
    if (behavior === "instant" || max - viewport.scrollTop <= 0.5) {
      this.#scrollingToBottom = false;
      this.#scrollInstant(viewport, max);
      this.#lastScrollTop = viewport.scrollTop;
      this.#lastScrollHeight = viewport.scrollHeight;
      this.#update(true);
      return;
    }
    this.#scrollingToBottom = true;
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top: max, behavior: "smooth" });
    } else {
      viewport.scrollTop = max;
      this.#scrollingToBottom = false;
    }
    this.#lastScrollTop = viewport.scrollTop;
    this.#lastScrollHeight = viewport.scrollHeight;
    if (Math.max(0, max - viewport.scrollTop) <= 0.5) this.#scrollingToBottom = false;
    this.#update(true);
  }

  /** Handles an invoker command (native or click fallback) from `source`. */
  invokeScrollToBottom(source: HTMLElement | null): void {
    const viewport = this.viewport;
    const ownJump =
      source !== null &&
      source.hasAttribute("data-jump-to-bottom") &&
      source.closest("lu-scroll-area") === this;
    const keyboardFocus = ownJump && source.matches(":focus-visible");
    this.scrollToBottom();
    if (ownJump && document.activeElement === source) {
      if (keyboardFocus && viewport) viewport.focus({ preventScroll: true });
      else source.blur();
    }
  }

  /** Watches the viewport and its content for size changes. */
  #observe(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const targets = [viewport, ...viewport.children];
    if (
      targets.length === this.#observed.length &&
      targets.every((t, i) => t === this.#observed[i])
    ) {
      return;
    }
    this.#resize?.disconnect();
    for (const target of targets) this.#resize?.observe(target);
    this.#observed = targets;
  }

  /** Watches DOM mutations inside the viewport while `stickToBottom` is enabled. */
  #observeMutations(): void {
    this.#mutation?.disconnect();
    if (!this.stickToBottom) return;
    const viewport = this.viewport;
    if (!viewport) return;
    this.#mutation ??= new MutationObserver(() => this.#onContentChange());
    this.#mutation.observe(viewport, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  /**
   * Whether `viewport` is outside closed `<details>` and visible, so layout reads do not force
   * synchronous layout of hidden or `content-visibility: hidden` subtrees (Base UI #6485).
   */
  #visible(viewport: HTMLElement): boolean {
    for (let node: Element | null = viewport; node; node = node.parentElement) {
      if (node.localName === "details" && !node.hasAttribute("open")) {
        const summary = node.querySelector(":scope > summary");
        if (!summary?.contains(viewport)) return false;
      }
    }
    if (typeof viewport.checkVisibility === "function" && !viewport.checkVisibility()) return false;
    return true;
  }

  #initViewport(viewport: HTMLElement): void {
    this.#measured = true;
    this.#observe();
    if (this.stickToBottom) {
      // Respect an earlier scroll, including a history entry restored at the very top.
      // Re-reading the position also keeps the first resize from undoing restoration.
      const navigation = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const distance = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop;
      this.#stuck = distance <= 1;
      if (!this.#stuck && viewport.scrollTop === 0 && navigation?.type !== "back_forward") {
        this.#stuck = true;
        this.#followBottom();
      }
    }
    this.#lastScrollTop = viewport.scrollTop;
    this.#lastScrollHeight = viewport.scrollHeight;
    this.#update(false);
  }

  #setVar(element: HTMLElement, name: string, value: string): void {
    let cache = this.#vars.get(element);
    if (!cache) {
      cache = new Map();
      this.#vars.set(element, cache);
    }
    if (cache.get(name) === value) return;
    cache.set(name, value);
    element.style.setProperty(name, value);
  }

  #onContentChange(): void {
    this.#observe();
    const viewport = this.viewport;
    if (!viewport || !this.#visible(viewport)) return;
    if (!this.#measured) {
      this.#initViewport(viewport);
      return;
    }
    if (this.stickToBottom && this.#stuck) {
      if (this.#scrollingToBottom) {
        const max = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        if (typeof viewport.scrollTo === "function") {
          viewport.scrollTo({ top: max, behavior: reducedMotion() ? "instant" : "smooth" });
        } else {
          viewport.scrollTop = max;
        }
      } else {
        this.#followBottom();
      }
    }
    this.#update(this.#settled);
  }

  #pauseStick(): void {
    this.#stuck = false;
    this.#scrollingToBottom = false;
  }

  #scrollInstant(viewport: HTMLElement, top: number): void {
    const before = viewport.scrollTop;
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top, behavior: "instant" });
    }
    if (viewport.scrollTop === before && before !== top) {
      viewport.scrollTop = top;
    }
  }

  #followBottom(): void {
    const viewport = this.viewport;
    if (!viewport || !this.stickToBottom || !this.#stuck) return;
    const max = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    if (viewport.scrollTop < max) this.#scrollInstant(viewport, max);
    this.#lastScrollTop = viewport.scrollTop;
    this.#lastScrollHeight = viewport.scrollHeight;
  }

  #schedule(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => {
      this.#observe();
      const viewport = this.viewport;
      if (viewport && this.#visible(viewport)) this.#update(this.#settled);
    });
  }

  /** Whether a horizontal scroll position counts from the right (right to left). */
  #rtl(viewport: HTMLElement): boolean {
    return getComputedStyle(viewport).direction === "rtl";
  }

  /** Writes the overflow state, the thumbs and the corner from the viewport's scroll position. */
  #update(report = true): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const threshold = Number(this.getAttribute("overflow-edge-threshold")) || 0;
    const { scrollWidth, scrollHeight, clientWidth, clientHeight } = viewport;
    const left = Math.abs(viewport.scrollLeft);
    const top = viewport.scrollTop;
    const distances = {
      "x-start": left,
      "x-end": Math.max(0, scrollWidth - clientWidth - left),
      "y-start": top,
      "y-end": Math.max(0, scrollHeight - clientHeight - top),
    };
    const has = { x: scrollWidth > clientWidth + 1, y: scrollHeight > clientHeight + 1 };
    for (const target of [this, viewport]) {
      target.toggleAttribute("data-has-overflow-x", has.x);
      target.toggleAttribute("data-has-overflow-y", has.y);
      for (const [edge, distance] of Object.entries(distances)) {
        target.toggleAttribute(`data-overflow-${edge}`, distance > threshold);
      }
    }
    const atBottom = distances["y-end"] <= this.stickThreshold + 0.5;
    this.toggleAttribute("data-at-bottom", atBottom);
    if (!has.y && this.stickToBottom) this.#stuck = true;
    if (this.#atBottom !== atBottom) {
      const previous = this.#atBottom;
      this.#atBottom = atBottom;
      if (report && previous !== undefined) {
        this.dispatchEvent(
          new CustomEvent<ScrollAreaAtBottomChangeDetail>("atbottomchange", {
            detail: { atBottom },
          }),
        );
      }
    }
    for (const [edge, distance] of Object.entries(distances)) {
      this.#setVar(viewport, `--lu-scroll-area-overflow-${edge}`, `${Math.round(distance)}px`);
    }
    // Focusable while there is something to scroll with the keyboard.
    const scrollable = has.x || has.y;
    if (viewport.tabIndex !== (scrollable ? 0 : -1)) viewport.tabIndex = scrollable ? 0 : -1;
    for (const axis of ["x", "y"] as const) this.#thumb(axis, viewport, has[axis]);
    const vertical = this.#scrollbar("y");
    const horizontal = this.#scrollbar("x");
    for (const corner of this.#own<HTMLElement>("[data-corner]")) corner.hidden = !(has.x && has.y);
    this.#setVar(
      this,
      "--lu-scroll-area-corner-width",
      `${has.x && has.y && vertical ? vertical.offsetWidth : 0}px`,
    );
    this.#setVar(
      this,
      "--lu-scroll-area-corner-height",
      `${has.x && has.y && horizontal ? horizontal.offsetHeight : 0}px`,
    );
  }

  /** Inner track length and end paddings along the scrollbar's axis. */
  #track(scrollbar: HTMLElement, vertical: boolean) {
    const style = getComputedStyle(scrollbar);
    const start = Number.parseFloat(vertical ? style.paddingTop : style.paddingLeft) || 0;
    const end = Number.parseFloat(vertical ? style.paddingBottom : style.paddingRight) || 0;
    const raw = vertical ? scrollbar.clientHeight : scrollbar.clientWidth;
    return { start, end, length: Math.max(0, raw - start - end) };
  }

  /** Sizes and moves `axis`'s thumb, and shows its scrollbar while that axis overflows. */
  #thumb(axis: Axis, viewport: HTMLElement, overflows: boolean): void {
    const scrollbar = this.#scrollbar(axis);
    if (!scrollbar) return;
    if (!this.#wheeled.has(scrollbar)) {
      // Not passive: a wheel the viewport takes must not scroll the page too.
      scrollbar.addEventListener("wheel", this.#onWheel, { passive: false });
      this.#wheeled.add(scrollbar);
    }
    scrollbar.hidden = !overflows && !scrollbar.hasAttribute("data-keep-mounted");
    const thumb = scrollbar.querySelector<HTMLElement>("[data-thumb]");
    if (!thumb || scrollbar.hidden) return;
    const vertical = axis === "y";
    const { length: track } = this.#track(scrollbar, vertical);
    const view = vertical ? viewport.clientHeight : viewport.clientWidth;
    const content = vertical ? viewport.scrollHeight : viewport.scrollWidth;
    const position = vertical ? viewport.scrollTop : Math.abs(viewport.scrollLeft);
    const size = content > 0 ? Math.max(MIN_THUMB, Math.min(track, (view / content) * track)) : 0;
    const room = Math.max(0, content - view);
    const offset = room > 0 ? (position / room) * (track - size) : 0;
    const name = vertical ? "--lu-scroll-area-thumb-height" : "--lu-scroll-area-thumb-width";
    const value = `${size}px`;
    this.#setVar(scrollbar, name, value);
    this.#setVar(thumb, name, value);
    const rtl = !vertical && this.#rtl(viewport);
    thumb.style.transform = vertical
      ? `translate3d(0, ${offset}px, 0)`
      : `translate3d(${rtl ? -offset : offset}px, 0, 0)`;
  }

  #onScroll = (event: Event) => {
    const viewport = this.viewport;
    if (event.target !== viewport || !viewport) return;
    const top = viewport.scrollTop;
    const distance = Math.max(0, viewport.scrollHeight - viewport.clientHeight - top);
    const atBottom = distance <= this.stickThreshold + 0.5;
    // Content shrinking clamps scrollTop down while staying pinned at the bottom: not a user scroll.
    const shrunk = viewport.scrollHeight < this.#lastScrollHeight && distance <= 1;
    if (top < this.#lastScrollTop - 0.5 && !shrunk) {
      this.#pauseStick();
    } else if (atBottom && !this.#scrollingToBottom) {
      if (this.stickToBottom) this.#stuck = true;
    } else if (atBottom && this.#scrollingToBottom) {
      if (this.stickToBottom) this.#stuck = true;
      if (distance <= 1) this.#scrollingToBottom = false;
    } else if (!atBottom && !this.#scrollingToBottom) {
      if (viewport.scrollHeight === this.#lastScrollHeight) this.#stuck = false;
    }
    this.#lastScrollTop = top;
    this.#lastScrollHeight = viewport.scrollHeight;

    this.#update(true);
    this.toggleAttribute("data-scrolling", true);
    for (const scrollbar of this.#own<HTMLElement>("[data-scrollbar]")) {
      scrollbar.toggleAttribute("data-scrolling", true);
    }
    clearTimeout(this.#scrolling);
    this.#scrolling = setTimeout(() => {
      this.removeAttribute("data-scrolling");
      for (const scrollbar of this.#own<HTMLElement>("[data-scrollbar]")) {
        scrollbar.removeAttribute("data-scrolling");
      }
    }, SCROLLING);
  };

  #onScrollEnd = (event: Event) => {
    const viewport = this.viewport;
    if (event.target !== viewport || !viewport) return;
    if (this.#scrollingToBottom) {
      this.#scrollingToBottom = false;
      if (this.stickToBottom && this.#stuck) this.#followBottom();
      this.#update(true);
    }
  };

  #onAreaWheel = (event: WheelEvent) => {
    if (event.deltaY >= 0 || event.ctrlKey) return;
    const viewport = this.viewport;
    if (!viewport) return;
    const target = event.target as Element | null;
    if (target?.closest?.("lu-scroll-area") !== this) return;
    if (viewport.scrollHeight > viewport.clientHeight + 1) this.#pauseStick();
  };

  #onTouchStart = (event: TouchEvent) => {
    const target = event.target as Element | null;
    if (target?.closest?.("lu-scroll-area") !== this) return;
    this.#touchY = event.touches[0]?.clientY;
  };

  #onTouchMove = (event: TouchEvent) => {
    if (this.#touchY === undefined) return;
    const y = event.touches[0]?.clientY;
    if (y === undefined) return;
    // Finger moving down scrolls the viewport upward toward older content.
    if (y > this.#touchY + 2) {
      const viewport = this.viewport;
      if (viewport && viewport.scrollHeight > viewport.clientHeight + 1) this.#pauseStick();
    }
    this.#touchY = y;
  };

  #onTouchEnd = () => {
    this.#touchY = undefined;
  };

  #onKeyDown = (event: KeyboardEvent) => {
    const viewport = this.viewport;
    if (!viewport || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as Element | null;
    if (!target || !viewport.contains(target) || target.closest("lu-scroll-area") !== this) return;
    const up =
      event.key === "ArrowUp" ||
      event.key === "PageUp" ||
      event.key === "Home" ||
      (event.key === " " && event.shiftKey);
    if (up && viewport.scrollHeight > viewport.clientHeight + 1) this.#pauseStick();
  };

  #onCommand = (event: Event) => {
    const { command, source } = event as Event & { command?: string; source?: Element | null };
    if (command !== SCROLL_TO_BOTTOM_COMMAND) return;
    this.invokeScrollToBottom(source instanceof HTMLElement ? source : null);
  };

  /** The wheel over a scrollbar scrolls the viewport, in pixels, lines or pages. */
  #onWheel = (event: WheelEvent) => {
    const viewport = this.viewport;
    if (!viewport || event.ctrlKey) return;
    if (event.deltaY < 0 && viewport.scrollHeight > viewport.clientHeight + 1) this.#pauseStick();
    const line = Number.parseFloat(getComputedStyle(viewport).lineHeight) || 16;
    const [x, y] =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? [line, line]
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? [viewport.clientWidth, viewport.clientHeight]
          : [1, 1];
    const { scrollLeft, scrollTop } = viewport;
    // Instant even under `scroll-behavior: smooth`, so the new position can be read back.
    viewport.scrollBy({ left: event.deltaX * x, top: event.deltaY * y, behavior: "instant" });
    if (viewport.scrollLeft !== scrollLeft || viewport.scrollTop !== scrollTop) {
      event.preventDefault();
    }
  };

  #onHover = (event: PointerEvent) => {
    const over = event.type === "pointerenter";
    for (const scrollbar of this.#own<HTMLElement>("[data-scrollbar]")) {
      scrollbar.toggleAttribute("data-hovering", over);
    }
  };

  /** Dragging a thumb scrolls with it; a press on a track scrolls to put the thumb there. */
  #onPress = (event: PointerEvent) => {
    const viewport = this.viewport;
    const target = event.target as Element;
    const scrollbar = target.closest?.<HTMLElement>("[data-scrollbar]");
    if (!viewport || !scrollbar || !this.contains(scrollbar) || event.button !== 0) return;
    const thumb = scrollbar.querySelector<HTMLElement>("[data-thumb]");
    if (!thumb) return;
    event.preventDefault();
    const vertical = scrollbar.dataset.orientation === "vertical";
    if (vertical) this.#scrollingToBottom = false;
    const rtl = !vertical && this.#rtl(viewport);
    const sign = rtl ? -1 : 1;
    const { start: padStart, end: padEnd, length: track } = this.#track(scrollbar, vertical);
    const size = vertical ? thumb.offsetHeight : thumb.offsetWidth;
    const room = vertical
      ? viewport.scrollHeight - viewport.clientHeight
      : viewport.scrollWidth - viewport.clientWidth;
    const ratio = track > size ? room / (track - size) : 0;
    const coordinate = (e: PointerEvent) => (vertical ? e.clientY : e.clientX);
    const scrollTo = (position: number) => {
      const clamped = Math.max(0, Math.min(room, position));
      if (vertical) {
        if (clamped < viewport.scrollTop) this.#pauseStick();
        viewport.scrollTop = clamped;
      } else {
        viewport.scrollLeft = clamped * sign;
      }
    };
    if (!thumb.contains(target)) {
      // A press on the track: the thumb's middle goes under the pointer.
      const box = scrollbar.getBoundingClientRect();
      const from = vertical ? box.top + padStart : rtl ? box.right - padEnd : box.left + padStart;
      const along = (coordinate(event) - from) * sign;
      scrollTo((along - size / 2) * ratio);
      return;
    }
    const start = coordinate(event);
    const origin = vertical ? viewport.scrollTop : Math.abs(viewport.scrollLeft);
    thumb.setPointerCapture?.(event.pointerId);
    thumb.toggleAttribute("data-scrolling", true);
    const move = (next: PointerEvent) => {
      if (next.pointerId === event.pointerId) {
        scrollTo(origin + (coordinate(next) - start) * sign * ratio);
      }
    };
    const end = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      thumb.removeEventListener("pointermove", move);
      thumb.removeEventListener("pointerup", end);
      thumb.removeEventListener("pointercancel", end);
      thumb.removeAttribute("data-scrolling");
    };
    thumb.addEventListener("pointermove", move);
    thumb.addEventListener("pointerup", end);
    thumb.addEventListener("pointercancel", end);
  };
}

if (!customElements.get("lu-scroll-area")) {
  customElements.define("lu-scroll-area", ScrollAreaElement);
  // Invoker commands fallback where the browser lacks `HTMLButtonElement.prototype.command`.
  if (!invokers) {
    document.addEventListener("click", (event) => {
      const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>(
        `button[command="${SCROLL_TO_BOTTOM_COMMAND}"]`,
      );
      if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
      const targetId = button.getAttribute("commandfor");
      const target = targetId
        ? document.getElementById(targetId)
        : button.closest("lu-scroll-area");
      if (target instanceof ScrollAreaElement) target.invokeScrollToBottom(button);
    });
  }
}
