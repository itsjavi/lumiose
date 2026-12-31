// Marquee's client script (decision-62, decision-63, decision-92, TASK-649): upgrades
// `<lu-marquee>` with constant-speed compositor scrolling (`ResizeObserver` duration calculation),
// accessible cloned tracks (`aria-hidden="true"` + `inert` + stripped duplicate IDs), optional
// `autoFill`, `IntersectionObserver` off-screen pausing, hover/focus-within interaction pausing
// (excluding `Marquee.Toggle` so toggling Play/Pause responds immediately), finite `loopCount`
// with `loopcomplete` event, localized `Marquee.Toggle` Pause/Play labels (without `aria-pressed`),
// and full `prefers-reduced-motion: reduce` support (stops animation, removes clones, enables
// native scrolling). TASK-662 (decision-99): `pauseOnClick` toggles the pause on a click or tap
// outside interactive content, the focus-revealed Pause button toggles it like `Marquee.Toggle`,
// and keyboard focus on an element of a paused strip seeks the loop so the element is in view.
// Must not import `lumiose`: server-rendered pages load it without the runtime.
import { marqueeLabels } from "../locale/labels.ts";

const TAG = "lu-marquee";
const DEFAULT_SPEED = 50;
const MAX_CLONES = 32;
/** The author's `Marquee.Toggle` and the focus-revealed button Root renders without one. */
const TOGGLES = "button[data-toggle], button[data-focus-toggle]";
/** A pointer that moved this far between press and release was dragging or scrolling. */
const DRAG_DISTANCE = 8;
/** Content inside the strip whose clicks keep their own meaning (`pauseOnClick` skips them). */
const INTERACTIVE = [
  "a[href]",
  "area[href]",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "details",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
  "[draggable='true']",
  ...[
    "button",
    "link",
    "checkbox",
    "radio",
    "switch",
    "tab",
    "menuitem",
    "menuitemcheckbox",
    "menuitemradio",
    "option",
    "slider",
    "spinbutton",
    "textbox",
    "combobox",
    "searchbox",
    "treeitem",
    "gridcell",
  ].map((role) => `[role='${role}']`),
].join(", ");

/** Direction the marquee scrolls toward (logical inline sides for RTL, or vertical sides). */
export type MarqueeSide = "start" | "end" | "top" | "bottom";

/** Edge fade mask side (logical inline-start/end when horizontal, block-start/end when vertical). */
export type MarqueeEdgeSide = "start" | "end";

/** Scroll axis derived from `side`. */
export type MarqueeOrientation = "horizontal" | "vertical";

/** Detail of `<lu-marquee>`'s `pausedchange` event. */
export interface MarqueePausedChangeDetail {
  /** Whether the marquee is paused by the user or controlled `paused` prop. */
  paused: boolean;
}

function parseSide(raw: string | null): MarqueeSide {
  if (raw === "end" || raw === "top" || raw === "bottom") return raw;
  return "start";
}

function orientationOf(side: MarqueeSide): MarqueeOrientation {
  return side === "top" || side === "bottom" ? "vertical" : "horizontal";
}

function parseSpeed(raw: string | null): number {
  if (raw === null || raw.trim() === "") return DEFAULT_SPEED;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : DEFAULT_SPEED;
}

function parseLoopCount(raw: string | null): number {
  if (raw === null || raw.trim() === "") return 0;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.floor(num);
}

function resolveLabels(host: HTMLElement): { pause: string; play: string } {
  const lang = host.getAttribute("lang") ?? undefined;
  return marqueeLabels(lang);
}

function hasAccessibleText(node: Node): boolean {
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      if ((child.textContent ?? "").trim().length > 0) return true;
      continue;
    }
    if (!(child instanceof Element)) continue;
    if (child.hasAttribute("hidden") || child.getAttribute("aria-hidden") === "true") {
      continue;
    }
    if (
      child.hasAttribute("aria-label") ||
      child.hasAttribute("aria-labelledby") ||
      (child instanceof HTMLImageElement && child.alt.trim().length > 0)
    ) {
      return true;
    }
    if (hasAccessibleText(child)) return true;
  }
  return false;
}

function safeMatches(element: Element, selector: string): boolean {
  try {
    return element.matches(selector);
  } catch {
    // An engine without the selector: treat the focus as keyboard focus.
    return true;
  }
}

function createClone(primary: HTMLElement): HTMLElement {
  const clone = primary.cloneNode(true) as HTMLElement;
  clone.setAttribute("data-clone", "");
  clone.setAttribute("aria-hidden", "true");
  clone.setAttribute("inert", "");
  clone.inert = true;
  clone.removeAttribute("id");
  for (const el of clone.querySelectorAll("[id]")) {
    el.removeAttribute("id");
  }
  return clone;
}

function measureAxis(element: HTMLElement, orientation: MarqueeOrientation): number {
  const rect = element.getBoundingClientRect();
  if (orientation === "vertical") {
    return rect.height > 0 ? rect.height : element.scrollHeight || element.clientHeight || 0;
  }
  return rect.width > 0 ? rect.width : element.scrollWidth || element.clientWidth || 0;
}

export class MarqueeElement extends HTMLElement {
  static observedAttributes = [
    "side",
    "speed",
    "spacing",
    "auto-fill",
    "reverse",
    "paused",
    "pause-on-interaction",
    "pause-on-click",
    "loop-count",
    "lang",
  ];

  #userPaused = false;
  #hoverPaused = false;
  /** Set by a click that resumed the strip: hover can't pause it again until the pointer leaves. */
  #hoverSuppressed = false;
  #focusPaused = false;
  #pointerDown: { x: number; y: number } | null = null;
  #offscreen = false;
  #reducedMotion = false;
  #completed = false;
  #settled = false;
  #motionQuery: MediaQueryList | null = null;
  #resizeObserver: ResizeObserver | null = null;
  #intersectionObserver: IntersectionObserver | null = null;
  #contentObserver: MutationObserver | null = null;
  #observedPrimary: HTMLElement | null = null;
  #observedViewport: HTMLElement | null = null;

  /** The marquee viewport element (`Marquee.Viewport`), if rendered. */
  get viewport(): HTMLElement | null {
    return this.#own<HTMLElement>("[data-viewport]")[0] ?? null;
  }

  /** The primary (non-cloned) content track (`Marquee.Content`), if rendered. */
  get content(): HTMLElement | null {
    return this.#own<HTMLElement>("[data-content]:not([data-clone])")[0] ?? null;
  }

  /** The pause/play toggle button (`Marquee.Toggle`), if rendered. */
  get toggleButton(): HTMLButtonElement | null {
    return this.#own<HTMLButtonElement>("button[data-toggle]")[0] ?? null;
  }

  /** Direction the marquee scrolls toward (`"start"`, `"end"`, `"top"`, or `"bottom"`). */
  get side(): MarqueeSide {
    return parseSide(this.getAttribute("side") ?? this.getAttribute("data-side"));
  }

  set side(next: MarqueeSide) {
    const valid = parseSide(next);
    if (this.getAttribute("side") !== valid) this.setAttribute("side", valid);
    this.#syncSide();
    if (this.#settled) this.#syncLayout();
  }

  /** Scroll speed in pixels per second. Default `50`. */
  get speed(): number {
    return parseSpeed(this.getAttribute("speed"));
  }

  set speed(next: number) {
    const valid = Number.isFinite(next) && next > 0 ? next : DEFAULT_SPEED;
    this.setAttribute("speed", String(valid));
    if (this.#settled) this.#syncDuration();
  }

  /** Spacing between items and loop copies (`--lu-marquee-spacing`). Default `"1rem"`. */
  get spacing(): string {
    return this.getAttribute("spacing") ?? "";
  }

  set spacing(next: string) {
    if (next) {
      this.setAttribute("spacing", next);
      this.style.setProperty("--lu-marquee-spacing", next);
    } else {
      this.removeAttribute("spacing");
      this.style.removeProperty("--lu-marquee-spacing");
    }
    if (this.#settled) this.#syncLayout();
  }

  /** Whether enough clones are generated to fill the viewport seamlessly. Default `false`. */
  get autoFill(): boolean {
    return this.hasAttribute("auto-fill");
  }

  set autoFill(next: boolean) {
    this.toggleAttribute("auto-fill", Boolean(next));
    if (this.#settled) this.#syncLayout();
  }

  /** Whether the scroll direction is reversed. Default `false`. */
  get reverse(): boolean {
    return this.hasAttribute("reverse");
  }

  set reverse(next: boolean) {
    const want = Boolean(next);
    this.toggleAttribute("reverse", want);
    this.toggleAttribute("data-reverse", want);
  }

  /** Whether the marquee is paused by the user or controlled `paused` prop. */
  get paused(): boolean {
    return this.#userPaused;
  }

  set paused(next: boolean) {
    const want = Boolean(next);
    if (want === this.#userPaused) return;
    this.#setUserPaused(want, false);
  }

  /** Whether hovering or focusing items pauses the marquee. Default `true`. */
  get pauseOnInteraction(): boolean {
    return this.getAttribute("pause-on-interaction") !== "false";
  }

  set pauseOnInteraction(next: boolean) {
    if (next) this.removeAttribute("pause-on-interaction");
    else this.setAttribute("pause-on-interaction", "false");
    if (!next) {
      this.#hoverPaused = false;
      this.#focusPaused = false;
      this.#syncPausedState();
    }
  }

  /** Whether a click or tap on the strip toggles the pause. Default `true`. */
  get pauseOnClick(): boolean {
    return this.getAttribute("pause-on-click") !== "false";
  }

  set pauseOnClick(next: boolean) {
    if (next) this.removeAttribute("pause-on-click");
    else this.setAttribute("pause-on-click", "false");
  }

  /** Number of loops before stopping (`0` = infinite). Default `0`. */
  get loopCount(): number {
    return parseLoopCount(this.getAttribute("loop-count"));
  }

  set loopCount(next: number) {
    const count = Number.isFinite(next) && next > 0 ? Math.floor(next) : 0;
    if (count > 0) this.setAttribute("loop-count", String(count));
    else this.removeAttribute("loop-count");
    this.#syncLoopCount();
  }

  #own<T extends Element>(selector: string): T[] {
    return [...this.querySelectorAll<T>(selector)].filter((node) => node.closest(TAG) === this);
  }

  #clones(): HTMLElement[] {
    return this.#own<HTMLElement>("[data-content][data-clone]");
  }

  connectedCallback(): void {
    this.addEventListener("click", this.#onClick);
    this.addEventListener("pointerdown", this.#onPointerDown);
    this.addEventListener("mouseenter", this.#onMouseEnter);
    this.addEventListener("mouseleave", this.#onMouseLeave);
    this.addEventListener("pointerover", this.#onPointerOver);
    this.addEventListener("focusin", this.#onFocusIn);
    this.addEventListener("focusout", this.#onFocusOut);
    this.addEventListener("animationend", this.#onAnimationEnd);
    this.#bindReducedMotion();

    if (this.childNodes.length > 0) {
      this.#settle();
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("pointerdown", this.#onPointerDown);
    this.removeEventListener("mouseenter", this.#onMouseEnter);
    this.removeEventListener("mouseleave", this.#onMouseLeave);
    this.removeEventListener("pointerover", this.#onPointerOver);
    this.removeEventListener("focusin", this.#onFocusIn);
    this.removeEventListener("focusout", this.#onFocusOut);
    this.removeEventListener("animationend", this.#onAnimationEnd);
    this.#unbindReducedMotion();
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    this.#intersectionObserver?.disconnect();
    this.#intersectionObserver = null;
    this.#contentObserver?.disconnect();
    this.#contentObserver = null;
    this.#observedPrimary = null;
    this.#observedViewport = null;
    this.#hoverPaused = false;
    this.#hoverSuppressed = false;
    this.#focusPaused = false;
    this.#pointerDown = null;
    this.#offscreen = false;
    this.#settled = false;
  }

  attributeChangedCallback(name: string, previous: string | null, next: string | null): void {
    if (!this.isConnected || !this.#settled) return;
    if (name === "side") {
      this.#syncSide();
      this.#syncLayout();
    } else if (name === "speed") {
      this.#syncDuration();
    } else if (name === "spacing") {
      const val = this.getAttribute("spacing");
      if (val) this.style.setProperty("--lu-marquee-spacing", val);
      else this.style.removeProperty("--lu-marquee-spacing");
      this.#syncLayout();
    } else if (name === "auto-fill") {
      this.#syncLayout();
    } else if (name === "reverse") {
      this.toggleAttribute("data-reverse", this.hasAttribute("reverse"));
    } else if (name === "paused") {
      const want = this.hasAttribute("paused");
      if (want !== this.#userPaused) this.#setUserPaused(want, false);
    } else if (name === "pause-on-interaction") {
      if (!this.pauseOnInteraction) {
        this.#hoverPaused = false;
        this.#focusPaused = false;
        this.#syncPausedState();
      }
    } else if (name === "loop-count") {
      // Hydrating an island sets the same count again, maybe after the loops ended: keep them ended.
      if (previous !== next) this.#syncLoopCount();
    } else if (name === "lang") {
      this.#syncToggleLabels();
    }
  }

  /** Pauses the marquee and emits `pausedchange` if state changed. */
  pause(): void {
    if (this.#userPaused) return;
    this.#setUserPaused(true, true);
  }

  /** Resumes the marquee (restarting if a finite `loopCount` completed) and emits `pausedchange`. */
  play(): void {
    if (this.#completed) {
      this.#completed = false;
      this.removeAttribute("data-complete");
      this.#restartAnimations();
    }
    if (!this.#userPaused) {
      this.#syncPausedState();
      return;
    }
    this.#setUserPaused(false, true);
  }

  /** Toggles the user pause state and emits `pausedchange`. */
  toggle(): void {
    if (this.#userPaused || this.#completed) this.play();
    else this.pause();
  }

  #settle(): void {
    this.#userPaused = this.hasAttribute("paused") || this.hasAttribute("data-user-paused");
    this.#completed = false;
    this.removeAttribute("data-complete");
    this.#syncSide();
    this.toggleAttribute("data-reverse", this.hasAttribute("reverse"));
    const spacingAttr = this.getAttribute("spacing");
    if (spacingAttr) this.style.setProperty("--lu-marquee-spacing", spacingAttr);
    this.#syncLoopCount();
    this.#syncPausedState();
    this.#syncToggleLabels();
    this.#observeParts();
    this.#syncLayout();
    this.#settled = true;
  }

  #setUserPaused(want: boolean, notify: boolean): void {
    this.#userPaused = want;
    if (!want && this.#completed) {
      this.#completed = false;
      this.removeAttribute("data-complete");
      this.#restartAnimations();
    }
    this.#syncPausedState();
    this.#syncToggleLabels();
    if (notify) {
      this.dispatchEvent(
        new CustomEvent<MarqueePausedChangeDetail>("pausedchange", {
          bubbles: false,
          detail: { paused: want },
        }),
      );
    }
  }

  #syncSide(): void {
    const side = this.side;
    const orientation = orientationOf(side);
    if (this.getAttribute("data-side") !== side) this.setAttribute("data-side", side);
    if (this.getAttribute("data-orientation") !== orientation) {
      this.setAttribute("data-orientation", orientation);
    }
  }

  #syncLoopCount(): void {
    const count = this.loopCount;
    const completed = this.#completed;
    this.#completed = false;
    this.removeAttribute("data-complete");
    this.style.setProperty("--lu-marquee-loops", count > 0 ? String(count) : "infinite");
    // Ended loops do not run again by themselves when the count changes.
    if (completed) this.#restartAnimations();
    this.#syncPausedState();
  }

  #syncPausedState(): void {
    const effective =
      this.#userPaused ||
      this.#hoverPaused ||
      this.#focusPaused ||
      this.#offscreen ||
      this.#reducedMotion ||
      this.#completed;
    this.toggleAttribute("data-user-paused", this.#userPaused);
    this.toggleAttribute("data-paused", effective);
    this.toggleAttribute("data-reduced-motion", this.#reducedMotion);
  }

  #syncToggleLabels(): void {
    const labels = resolveLabels(this);
    const paused = this.#userPaused;
    for (const button of this.#own<HTMLButtonElement>(TOGGLES)) {
      // Never set aria-pressed when the accessible name swaps between Pause and Play (WCAG 2.2.2).
      if (button.hasAttribute("aria-pressed")) button.removeAttribute("aria-pressed");
      if (button.hasAttribute("data-custom-label") || button.hasAttribute("aria-labelledby")) {
        continue;
      }
      if (hasAccessibleText(button)) continue;
      const pauseLabel = button.getAttribute("data-pause-label") ?? labels.pause;
      const playLabel = button.getAttribute("data-play-label") ?? labels.play;
      const wanted = paused ? playLabel : pauseLabel;
      if (button.getAttribute("aria-label") !== wanted) {
        button.setAttribute("aria-label", wanted);
      }
    }
  }

  #bindReducedMotion(): void {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      this.#reducedMotion = false;
      return;
    }
    this.#motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.#reducedMotion = this.#motionQuery.matches;
    this.#motionQuery.addEventListener("change", this.#onMotionChange);
  }

  #unbindReducedMotion(): void {
    if (!this.#motionQuery) return;
    this.#motionQuery.removeEventListener("change", this.#onMotionChange);
    this.#motionQuery = null;
  }

  #onMotionChange = (event: MediaQueryListEvent): void => {
    this.#reducedMotion = event.matches;
    this.#syncPausedState();
    this.#syncLayout();
  };

  #observeParts(): void {
    const primary = this.content;
    const viewport = this.viewport;

    if (typeof ResizeObserver !== "undefined") {
      if (!this.#resizeObserver) {
        this.#resizeObserver = new ResizeObserver(() => {
          if (this.isConnected) this.#syncLayout();
        });
      }
      if (primary && primary !== this.#observedPrimary) {
        if (this.#observedPrimary) this.#resizeObserver.unobserve(this.#observedPrimary);
        this.#resizeObserver.observe(primary);
        this.#observedPrimary = primary;
      }
      if (viewport && viewport !== this.#observedViewport) {
        if (this.#observedViewport) this.#resizeObserver.unobserve(this.#observedViewport);
        this.#resizeObserver.observe(viewport);
        this.#observedViewport = viewport;
      }
    }

    if (typeof IntersectionObserver !== "undefined" && !this.#intersectionObserver) {
      this.#intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          const next = !entry.isIntersecting;
          if (next !== this.#offscreen) {
            this.#offscreen = next;
            this.#syncPausedState();
          }
        },
        { threshold: 0 },
      );
      this.#intersectionObserver.observe(this);
    }

    if (typeof MutationObserver !== "undefined" && primary && !this.#contentObserver) {
      this.#contentObserver = new MutationObserver(() => {
        if (!this.isConnected) return;
        this.#syncClones(true);
        this.#syncDuration();
      });
      this.#contentObserver.observe(primary, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  }

  #syncLayout(): void {
    this.#observeParts();
    this.#syncDuration();
    this.#syncClones(false);
  }

  #syncDuration(): void {
    const primary = this.content;
    if (!primary) return;
    const orientation = orientationOf(this.side);
    const primarySize = measureAxis(primary, orientation);
    if (primarySize <= 0) return;
    const duration = Number((primarySize / this.speed).toFixed(4));
    const value = `${duration}s`;
    if (this.style.getPropertyValue("--lu-marquee-duration") !== value) {
      this.style.setProperty("--lu-marquee-duration", value);
    }
  }

  #desiredCloneCount(primary: HTMLElement, viewport: HTMLElement): number {
    if (this.#reducedMotion) return 0;
    if (!this.autoFill) return 1;
    const orientation = orientationOf(this.side);
    const primarySize = measureAxis(primary, orientation);
    const viewportSize = measureAxis(viewport, orientation);
    if (primarySize <= 0 || viewportSize <= 0) return 1;
    return Math.min(MAX_CLONES, Math.max(1, Math.ceil(viewportSize / primarySize)));
  }

  #syncClones(forceRebuild: boolean): void {
    const primary = this.content;
    const viewport = this.viewport;
    if (!primary || !viewport) return;

    const desired = this.#desiredCloneCount(primary, viewport);
    let existing = this.#clones();

    if (forceRebuild || desired === 0) {
      for (const clone of existing) clone.remove();
      existing = [];
      if (desired === 0) return;
    }

    if (existing.length > desired) {
      for (const extra of existing.slice(desired)) extra.remove();
      return;
    }

    if (existing.length < desired) {
      let anchor: HTMLElement = existing[existing.length - 1] ?? primary;
      const primaryAnim = primary.getAnimations?.()[0];
      const startTime = primaryAnim?.startTime ?? null;
      for (let i = existing.length; i < desired; i++) {
        const clone = createClone(primary);
        anchor.after(clone);
        anchor = clone;
        if (startTime !== null) {
          for (const anim of clone.getAnimations?.() ?? []) {
            anim.startTime = startTime;
          }
        }
      }
    }
  }

  #restartAnimations(): void {
    const tracks = this.#own<HTMLElement>("[data-content]");
    for (const track of tracks) {
      track.style.animationName = "none";
    }
    // Force a reflow so clearing `animationName` restarts the CSS keyframe from iteration 0.
    void this.offsetWidth;
    for (const track of tracks) {
      track.style.removeProperty("animation-name");
    }
  }

  #isInsideToggle(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    const toggle = target.closest(TOGGLES);
    return toggle !== null && toggle.closest(TAG) === this;
  }

  #onPointerDown = (event: PointerEvent): void => {
    this.#pointerDown = { x: event.clientX, y: event.clientY };
  };

  #onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const down = this.#pointerDown;
    this.#pointerDown = null;
    const button = event.target.closest<HTMLButtonElement>(TOGGLES);
    if (button) {
      if (button.closest(TAG) !== this || button.disabled) return;
      this.#hoverPaused = false;
      this.toggle();
      return;
    }
    if (!this.#clickToggles(event, down)) return;
    this.toggle();
    if (!this.#userPaused && this.#hoverPaused) {
      // Resuming while the pointer is still over the strip: let it move until the pointer leaves.
      this.#hoverPaused = false;
      this.#hoverSuppressed = true;
      this.#syncPausedState();
    }
  };

  /** Whether a click on the strip itself (not a Toggle) toggles the pause (`pauseOnClick`). */
  #clickToggles(event: MouseEvent, down: { x: number; y: number } | null): boolean {
    if (!this.pauseOnClick || this.#reducedMotion || event.button !== 0) return false;
    // The second click of a double-click selects a word: leave the first click's pause alone.
    if (event.detail > 1) return false;
    const viewport = this.viewport;
    const target = event.target as Element;
    if (!viewport?.contains(target)) return false;
    const interactive = target.closest(INTERACTIVE);
    if (interactive && viewport.contains(interactive)) return false;
    if (this.#overCloneControl(event.clientX, event.clientY)) return false;
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > DRAG_DISTANCE) {
      return false;
    }
    const selection = document.getSelection?.();
    if (selection && !selection.isCollapsed && viewport.contains(selection.anchorNode)) {
      return false;
    }
    return true;
  }

  /**
   * Whether a point is over a link or other control in an inert clone. Clicks there reach the
   * viewport (inert content takes no events), yet the user aimed at a link: leave the pause alone.
   */
  #overCloneControl(x: number, y: number): boolean {
    for (const clone of this.#clones()) {
      for (const control of clone.querySelectorAll(INTERACTIVE)) {
        const box = control.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) continue;
        if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return true;
      }
    }
    return false;
  }

  #onMouseEnter = (event: MouseEvent): void => {
    if (!this.pauseOnInteraction || this.#hoverSuppressed) return;
    if (this.#isInsideToggle(event.target)) return;
    if (this.#own<HTMLButtonElement>("button[data-toggle]").some((btn) => btn.matches(":hover"))) {
      return;
    }
    this.#hoverPaused = true;
    this.#syncPausedState();
  };

  #onPointerOver = (event: PointerEvent): void => {
    if (!this.pauseOnInteraction) return;
    if (event.pointerType === "touch" || this.#hoverSuppressed) return;
    const next = !this.#isInsideToggle(event.target);
    if (next !== this.#hoverPaused) {
      this.#hoverPaused = next;
      this.#syncPausedState();
    }
  };

  #onMouseLeave = (): void => {
    this.#hoverSuppressed = false;
    if (!this.#hoverPaused) return;
    this.#hoverPaused = false;
    this.#syncPausedState();
  };

  #onFocusIn = (event: FocusEvent): void => {
    const target = event.target;
    if (!(target instanceof Element) || target.closest(TAG) !== this) return;
    if (this.pauseOnInteraction) {
      const next = !this.#isInsideToggle(target);
      if (next !== this.#focusPaused) {
        this.#focusPaused = next;
        this.#syncPausedState();
      }
    }
    this.#revealFocused(target);
  };

  /**
   * Keeps a keyboard-focused element inside a paused strip in view (doc-14 finding 4). Focus
   * cannot reach the inert clones, so when the focused original sits outside the viewport (or
   * under an edge fade), the loop's CSS animations seek by the smallest shift that brings it in.
   * Pointer focus is left alone: a click lands on what the user can already see.
   */
  #revealFocused(target: Element): void {
    if (!this.hasAttribute("data-paused") || this.#reducedMotion || this.#completed) return;
    const primary = this.content;
    const viewport = this.viewport;
    if (!primary || !viewport || !primary.contains(target)) return;
    if (!safeMatches(target, ":focus-visible")) return;
    const reveal = () => {
      if (document.activeElement !== target || !this.hasAttribute("data-paused")) return;
      // Focus scrolls the clipped viewport toward the element; the loop expects it unscrolled.
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
      this.#seekToShow(target, primary, viewport);
    };
    reveal();
    // Some engines scroll the focused element into view after `focusin`: check once more.
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(reveal);
  }

  #seekToShow(target: Element, primary: HTMLElement, viewport: HTMLElement): void {
    const animations = this.#loopAnimations();
    const lead = animations.find(
      (animation) => (animation.effect as KeyframeEffect | null)?.target === primary,
    );
    const timing = lead?.effect?.getComputedTiming();
    const duration = Number(timing?.duration);
    const progress = timing?.progress;
    if (!lead || !timing || !(duration > 0) || progress === null || progress === undefined) return;

    const vertical = orientationOf(this.side) === "vertical";
    const size = vertical ? primary.offsetHeight : primary.offsetWidth;
    if (!(size > 0)) return;
    // `lu-marquee-x` and `lu-marquee-y` translate toward -100%, `lu-marquee-x-rtl` toward +100%.
    const sign = (lead as CSSAnimation).animationName === "lu-marquee-x-rtl" ? 1 : -1;

    const box = target.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    const [low, high] = vertical ? [view.top, view.bottom] : [view.left, view.right];
    const [boxLow, boxHigh] = vertical ? [box.top, box.bottom] : [box.left, box.right];
    const [lowInset, highInset] = this.#edgeInsets(view, vertical);
    // Keep clear of the edge fades when the element fits between them.
    const fits = boxHigh - boxLow <= high - low - lowInset - highInset;
    const minLow = low + (fits ? lowInset : 0);
    const maxHigh = high - (fits ? highInset : 0);
    // The smallest shift (in px along the axis) that brings the element in.
    let shift = 0;
    if (boxHigh - boxLow > maxHigh - minLow) {
      // Too big to fit: show its logical start.
      shift = !vertical && sign === 1 ? maxHigh - boxHigh : minLow - boxLow;
    } else if (boxLow < minLow) {
      shift = minLow - boxLow;
    } else if (boxHigh > maxHigh) {
      shift = maxHigh - boxHigh;
    }
    if (Math.abs(shift) < 0.5) return;

    // The track's offset is sign * size * progress, so a shift is a change in progress.
    const nextProgress = Math.min(Math.max(progress + shift / (sign * size), 0), 1);
    const iteration = Math.max(0, Math.floor(timing.currentIteration ?? 0));
    const reverse =
      timing.direction === "reverse" ||
      (timing.direction === "alternate" && iteration % 2 === 1) ||
      (timing.direction === "alternate-reverse" && iteration % 2 === 0);
    // Stay inside this iteration, 1 ms clear of both ends: its end is the next one's start, the
    // other end of the loop, and WebKit rounds a time on its start back to the previous end.
    const local = Math.min(
      Math.max((reverse ? 1 - nextProgress : nextProgress) * duration, 1),
      duration - 1,
    );
    const delay = Number(timing.delay) || 0;
    const time = delay + iteration * duration + local;
    for (const animation of animations) animation.currentTime = time;
  }

  /** How far the visible `Marquee.Edge` fades reach into the viewport from its low and high side. */
  #edgeInsets(view: DOMRect, vertical: boolean): [number, number] {
    let low = 0;
    let high = 0;
    const [viewLow, viewHigh] = vertical ? [view.top, view.bottom] : [view.left, view.right];
    const middle = (viewLow + viewHigh) / 2;
    for (const edge of this.#own<HTMLElement>("[data-edge]")) {
      if (edge.closest("[data-clone]")) continue;
      const rect = edge.getBoundingClientRect();
      const [edgeLow, edgeHigh] = vertical ? [rect.top, rect.bottom] : [rect.left, rect.right];
      if (edgeHigh <= viewLow || edgeLow >= viewHigh || edgeHigh - edgeLow <= 0) continue;
      if ((edgeLow + edgeHigh) / 2 < middle) low = Math.max(low, edgeHigh - viewLow);
      else high = Math.max(high, viewHigh - edgeLow);
    }
    return [low, high];
  }

  /** The `lu-marquee-*` loop animations of every track (primary and clones). */
  #loopAnimations(): Animation[] {
    const out: Animation[] = [];
    for (const track of this.#own<HTMLElement>("[data-content]")) {
      for (const animation of track.getAnimations?.() ?? []) {
        const name = (animation as CSSAnimation).animationName;
        if (typeof name === "string" && name.startsWith("lu-marquee-")) out.push(animation);
      }
    }
    return out;
  }

  #onFocusOut = (event: FocusEvent): void => {
    const related = event.relatedTarget;
    if (
      related instanceof Element &&
      related.closest(TAG) === this &&
      !this.#isInsideToggle(related)
    ) {
      return;
    }
    if (!this.#focusPaused) return;
    this.#focusPaused = false;
    this.#syncPausedState();
  };

  #onAnimationEnd = (event: AnimationEvent): void => {
    if (event.target !== this.content) return;
    if (this.loopCount <= 0 || this.#completed) return;
    this.#completed = true;
    this.setAttribute("data-complete", "");
    this.#syncPausedState();
    this.dispatchEvent(new CustomEvent("loopcomplete", { bubbles: false }));
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, MarqueeElement);
}
