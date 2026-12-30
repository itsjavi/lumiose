// @vitest-environment happy-dom
// DOM behaviour of `<lu-marquee>` (TASK-649): clone creation (`aria-hidden="true"`, `inert`,
// stripped duplicate `id`s), `autoFill` clone count calculation, constant-speed duration via
// `ResizeObserver`, `IntersectionObserver` off-screen pause, `Marquee.Toggle` click + `paused`
// property + `pausedchange` event + localized labels (no `aria-pressed`), `pauseOnInteraction`
// (hover & focus-within ignoring Toggle), finite `loopCount` + `loopcomplete` event + replay,
// and `prefers-reduced-motion: reduce` toggling.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "./marquee.script.ts";
import type { MarqueeElement, MarqueePausedChangeDetail } from "./marquee.script.ts";

let motionMatches = false;
let motionListeners: ((e: MediaQueryListEvent) => void)[] = [];
let resizeCallbacks: ResizeObserverCallback[] = [];
let intersectionCallbacks: IntersectionObserverCallback[] = [];

function setReducedMotion(matches: boolean) {
  motionMatches = matches;
  const event = { matches } as MediaQueryListEvent;
  for (const listener of motionListeners.slice()) listener(event);
}

function triggerResize() {
  for (const cb of resizeCallbacks.slice()) cb([], {} as ResizeObserver);
}

function triggerIntersection(isIntersecting: boolean) {
  for (const cb of intersectionCallbacks.slice()) {
    cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
  }
}

function mockSize(el: HTMLElement, width: number, height: number) {
  el.getBoundingClientRect = () =>
    ({
      width,
      height,
      top: 0,
      left: 0,
      right: width,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
}

async function mount(html: string): Promise<MarqueeElement> {
  document.body.innerHTML = html;
  await Promise.resolve();
  return document.querySelector("lu-marquee") as MarqueeElement;
}

beforeEach(() => {
  motionMatches = false;
  motionListeners = [];
  resizeCallbacks = [];
  intersectionCallbacks = [];

  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return query.includes("prefers-reduced-motion") ? motionMatches : false;
    },
    addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => {
      motionListeners.push(fn);
    },
    removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => {
      motionListeners = motionListeners.filter((l) => l !== fn);
    },
  }));

  vi.stubGlobal(
    "ResizeObserver",
    class MockResizeObserver {
      #cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.#cb = cb;
        resizeCallbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {
        resizeCallbacks = resizeCallbacks.filter((c) => c !== this.#cb);
      }
    },
  );

  vi.stubGlobal(
    "IntersectionObserver",
    class MockIntersectionObserver {
      #cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.#cb = cb;
        intersectionCallbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {
        intersectionCallbacks = intersectionCallbacks.filter((c) => c !== this.#cb);
      }
    },
  );
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("<lu-marquee>", () => {
  it("clones Content with aria-hidden, inert, and stripped IDs, and computes constant-speed duration", async () => {
    const el = await mount(`
      <lu-marquee speed="50" spacing="1rem">
        <div data-viewport>
          <div data-content id="track-1">
            <div data-item><a id="link-1" href="#a">Alpha</a></div>
            <div data-item><a id="link-2" href="#b">Beta</a></div>
          </div>
        </div>
        <button type="button" data-toggle></button>
      </lu-marquee>
    `);

    const clones = el.querySelectorAll("[data-content][data-clone]");
    expect(clones).toHaveLength(1);
    const clone = clones[0] as HTMLElement;
    expect(clone.getAttribute("aria-hidden")).toBe("true");
    expect(clone.hasAttribute("inert")).toBe(true);
    expect(clone.inert).toBe(true);
    expect(clone.hasAttribute("id")).toBe(false);
    expect(clone.querySelectorAll("[id]")).toHaveLength(0);

    // Measure primary width = 250px at speed = 50px/s -> 5s
    mockSize(el.content!, 250, 40);
    mockSize(el.viewport!, 400, 40);
    triggerResize();
    expect(el.style.getPropertyValue("--lu-marquee-duration")).toBe("5s");

    // Changing speed updates duration cleanly.
    el.speed = 100;
    expect(el.style.getPropertyValue("--lu-marquee-duration")).toBe("2.5s");
  });

  it("autoFill clones enough copies to cover viewport seamlessly", async () => {
    const el = await mount(`
      <lu-marquee auto-fill>
        <div data-viewport>
          <div data-content>
            <div data-item>Logo</div>
          </div>
        </div>
      </lu-marquee>
    `);

    mockSize(el.content!, 120, 40);
    mockSize(el.viewport!, 500, 40);
    triggerResize();
    // ceil(500 / 120) = 5 clones
    expect(el.querySelectorAll("[data-content][data-clone]")).toHaveLength(5);

    // Shrinking viewport reduces excess clones cleanly.
    mockSize(el.viewport!, 200, 40);
    triggerResize();
    // ceil(200 / 120) = 2 clones
    expect(el.querySelectorAll("[data-content][data-clone]")).toHaveLength(2);
  });

  it("toggles user pause via Marquee.Toggle, swaps localized aria-label without aria-pressed, and emits pausedchange", async () => {
    const el = await mount(`
      <lu-marquee lang="de">
        <div data-viewport>
          <div data-content><div data-item>A</div></div>
        </div>
        <button type="button" data-toggle></button>
      </lu-marquee>
    `);

    const toggle = el.toggleButton!;
    const events: boolean[] = [];
    el.addEventListener("pausedchange", (e) => {
      events.push((e as CustomEvent<MarqueePausedChangeDetail>).detail.paused);
    });

    expect(el.paused).toBe(false);
    expect(el.hasAttribute("data-paused")).toBe(false);
    expect(el.hasAttribute("data-user-paused")).toBe(false);
    expect(toggle.getAttribute("aria-label")).toBe("Pausieren");
    expect(toggle.hasAttribute("aria-pressed")).toBe(false);

    toggle.click();
    expect(el.paused).toBe(true);
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.hasAttribute("data-user-paused")).toBe(true);
    expect(toggle.getAttribute("aria-label")).toBe("Abspielen");
    expect(toggle.hasAttribute("aria-pressed")).toBe(false);
    expect(events).toEqual([true]);

    toggle.click();
    expect(el.paused).toBe(false);
    expect(el.hasAttribute("data-paused")).toBe(false);
    expect(el.hasAttribute("data-user-paused")).toBe(false);
    expect(toggle.getAttribute("aria-label")).toBe("Pausieren");
    expect(events).toEqual([true, false]);

    // Controlled property assignment syncs state silently without duplicate events.
    el.paused = true;
    expect(el.hasAttribute("data-user-paused")).toBe(true);
    expect(toggle.getAttribute("aria-label")).toBe("Abspielen");
    expect(events).toEqual([true, false]);
  });

  it("pauses on hover and focus-within inside Viewport without flipping Toggle or user-paused", async () => {
    const el = await mount(`
      <lu-marquee>
        <div data-viewport>
          <div data-content>
            <div data-item><a href="#item">Link</a></div>
          </div>
        </div>
        <button type="button" data-toggle></button>
      </lu-marquee>
    `);

    const link = el.querySelector("a")!;
    const toggle = el.toggleButton!;

    // Hover viewport pauses effectively, without setting data-user-paused or swapping Toggle label.
    el.dispatchEvent(new MouseEvent("mouseenter"));
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.hasAttribute("data-user-paused")).toBe(false);
    expect(toggle.getAttribute("aria-label")).toBe("Pause");

    el.dispatchEvent(new MouseEvent("mouseleave"));
    expect(el.hasAttribute("data-paused")).toBe(false);

    // Focus inside viewport pauses; focusing Toggle itself does not hold interaction pause.
    link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.hasAttribute("data-user-paused")).toBe(false);

    link.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: toggle }));
    expect(el.hasAttribute("data-paused")).toBe(false);

    // Disabled pauseOnInteraction ignores hover and focus.
    el.pauseOnInteraction = false;
    el.dispatchEvent(new MouseEvent("mouseenter"));
    link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(el.hasAttribute("data-paused")).toBe(false);
  });

  it("pauses when off-screen via IntersectionObserver and resumes when visible again", async () => {
    const el = await mount(`
      <lu-marquee>
        <div data-viewport>
          <div data-content><div data-item>Item</div></div>
        </div>
      </lu-marquee>
    `);

    triggerIntersection(false);
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.hasAttribute("data-user-paused")).toBe(false);

    triggerIntersection(true);
    expect(el.hasAttribute("data-paused")).toBe(false);

    // If user paused while off-screen, coming back on-screen stays paused.
    el.pause();
    triggerIntersection(false);
    triggerIntersection(true);
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.hasAttribute("data-user-paused")).toBe(true);
  });

  it("supports finite loopCount, emits loopcomplete once, and replays on play()", async () => {
    const el = await mount(`
      <lu-marquee loop-count="2">
        <div data-viewport>
          <div data-content><div data-item>Item</div></div>
        </div>
        <button type="button" data-toggle></button>
      </lu-marquee>
    `);

    expect(el.style.getPropertyValue("--lu-marquee-loops")).toBe("2");
    let completed = 0;
    el.addEventListener("loopcomplete", () => {
      completed++;
    });

    // Clone animationend is ignored; only primary content completes the loop.
    const clone = el.querySelector("[data-clone]")!;
    clone.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(completed).toBe(0);

    el.content!.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(completed).toBe(1);
    expect(el.hasAttribute("data-complete")).toBe(true);
    expect(el.hasAttribute("data-paused")).toBe(true);

    // Clicking play() clears data-complete and resumes.
    el.play();
    expect(el.hasAttribute("data-complete")).toBe(false);
    expect(el.hasAttribute("data-paused")).toBe(false);
  });

  it("keeps ended loops ended when loop-count is set to the same value, restarts them on a new one", async () => {
    const el = await mount(`
      <lu-marquee loop-count="1">
        <div data-viewport>
          <div data-content><div data-item>Item</div></div>
        </div>
      </lu-marquee>
    `);
    el.content!.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(el.hasAttribute("data-complete")).toBe(true);

    // Hydrating an island writes the same count again, possibly after the loop ended.
    el.setAttribute("loop-count", "1");
    expect(el.hasAttribute("data-complete")).toBe(true);
    expect(el.hasAttribute("data-paused")).toBe(true);

    el.setAttribute("loop-count", "3");
    expect(el.hasAttribute("data-complete")).toBe(false);
    expect(el.hasAttribute("data-paused")).toBe(false);
    expect(el.style.getPropertyValue("--lu-marquee-loops")).toBe("3");
  });

  it("stops animation and removes clones under prefers-reduced-motion: reduce, restoring when motion returns", async () => {
    motionMatches = true;
    const el = await mount(`
      <lu-marquee auto-fill>
        <div data-viewport>
          <div data-content><div data-item>Static item</div></div>
        </div>
        <button type="button" data-toggle></button>
      </lu-marquee>
    `);

    expect(el.hasAttribute("data-reduced-motion")).toBe(true);
    expect(el.hasAttribute("data-paused")).toBe(true);
    expect(el.querySelectorAll("[data-clone]")).toHaveLength(0);

    // Dynamic switch back to motion restores clones and clears reduced-motion pause.
    setReducedMotion(false);
    expect(el.hasAttribute("data-reduced-motion")).toBe(false);
    expect(el.hasAttribute("data-paused")).toBe(false);
    expect(el.querySelectorAll("[data-clone]").length).toBeGreaterThanOrEqual(1);

    // Switching back to reduce removes clones again.
    setReducedMotion(true);
    expect(el.hasAttribute("data-reduced-motion")).toBe(true);
    expect(el.querySelectorAll("[data-clone]")).toHaveLength(0);
  });

  it("sets vertical orientation for side=top/bottom and measures height", async () => {
    const el = await mount(`
      <lu-marquee side="top" speed="25">
        <div data-viewport>
          <div data-content><div data-item>Row 1</div></div>
        </div>
      </lu-marquee>
    `);

    expect(el.getAttribute("data-orientation")).toBe("vertical");
    expect(el.getAttribute("data-side")).toBe("top");

    mockSize(el.content!, 300, 100);
    mockSize(el.viewport!, 300, 200);
    triggerResize();
    expect(el.style.getPropertyValue("--lu-marquee-duration")).toBe("4s");

    el.side = "end";
    expect(el.getAttribute("data-orientation")).toBe("horizontal");
    expect(el.getAttribute("data-side")).toBe("end");
    expect(el.style.getPropertyValue("--lu-marquee-duration")).toBe("12s");
  });
});
