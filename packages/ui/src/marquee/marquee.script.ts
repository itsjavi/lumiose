// Marquee's client script (decision-62, decision-63, decision-92, TASK-649): upgrades
// `<lu-marquee>` with constant-speed compositor scrolling (`ResizeObserver` duration calculation),
// accessible cloned tracks (`aria-hidden="true"` + `inert` + stripped duplicate IDs), optional
// `autoFill`, `IntersectionObserver` off-screen pausing, hover/focus-within interaction pausing
// (excluding `Marquee.Toggle` so toggling Play/Pause responds immediately), finite `loopCount`
// with `loopcomplete` event, localized `Marquee.Toggle` Pause/Play labels (without `aria-pressed`),
// and full `prefers-reduced-motion: reduce` support (stops animation, removes clones, enables
// native scrolling). Must not import `lumiose`: server-rendered pages load it without the runtime.
import { marqueeLabels } from "../locale/labels.ts";

const TAG = "lu-marquee";
const DEFAULT_SPEED = 50;
const MAX_CLONES = 32;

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
  const lang =
    host.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
  return marqueeLabels(lang || undefined);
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
    "loop-count",
    "lang",
  ];

  #userPaused = false;
  #hoverPaused = false;
  #focusPaused = false;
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
    this.#focusPaused = false;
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
    for (const button of this.#own<HTMLButtonElement>("button[data-toggle]")) {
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
    const toggle = target.closest("button[data-toggle]");
    return toggle !== null && toggle.closest(TAG) === this;
  }

  #onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("button[data-toggle]");
    if (!button || button.closest(TAG) !== this || button.disabled) return;
    this.#hoverPaused = false;
    this.toggle();
  };

  #onMouseEnter = (event: MouseEvent): void => {
    if (!this.pauseOnInteraction) return;
    if (this.#isInsideToggle(event.target)) return;
    if (this.#own<HTMLButtonElement>("button[data-toggle]").some((btn) => btn.matches(":hover"))) {
      return;
    }
    this.#hoverPaused = true;
    this.#syncPausedState();
  };

  #onPointerOver = (event: PointerEvent): void => {
    if (!this.pauseOnInteraction) return;
    if (event.pointerType === "touch") return;
    const next = !this.#isInsideToggle(event.target);
    if (next !== this.#hoverPaused) {
      this.#hoverPaused = next;
      this.#syncPausedState();
    }
  };

  #onMouseLeave = (): void => {
    if (!this.#hoverPaused) return;
    this.#hoverPaused = false;
    this.#syncPausedState();
  };

  #onFocusIn = (event: FocusEvent): void => {
    if (!this.pauseOnInteraction) return;
    if (!(event.target instanceof Element) || event.target.closest(TAG) !== this) return;
    const next = !this.#isInsideToggle(event.target);
    if (next !== this.#focusPaused) {
      this.#focusPaused = next;
      this.#syncPausedState();
    }
  };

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
