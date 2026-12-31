// @vitest-environment happy-dom
// DOM behaviour of `<lu-marquee>` (TASK-649): clone creation (`aria-hidden="true"`, `inert`,
// stripped duplicate `id`s), `autoFill` clone count calculation, constant-speed duration via
// `ResizeObserver`, `IntersectionObserver` off-screen pause, `Marquee.Toggle` click + `paused`
// property + `pausedchange` event + localized labels (no `aria-pressed`), `pauseOnInteraction`
// (hover & focus-within ignoring Toggle), finite `loopCount` + `loopcomplete` event + replay,
// and `prefers-reduced-motion: reduce` toggling. TASK-662: `pauseOnClick` (clicks and taps on the
// strip, not on interactive content, drags or double-clicks), the focus-revealed Pause/Play button,
// and the seek that keeps a keyboard-focused element in view.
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

function click(target: Element, init: MouseEventInit = {}) {
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, ...init }),
  );
}

function press(target: Element, x: number, y: number) {
  // happy-dom has no PointerEvent constructor everywhere: a MouseEvent carries the coordinates.
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: x, clientY: y }));
}

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

function focus(link: HTMLElement) {
  link.focus();
  link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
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

  describe("pauseOnClick", () => {
    const STRIP = `
      <lu-marquee>
        <button type="button" data-focus-toggle aria-label="Pause"></button>
        <div data-viewport>
          <div data-content>
            <div data-item id="text">News</div>
            <div data-item><a id="link" href="#a"><span id="inner">Alpha</span></a></div>
            <div data-item><button id="button" type="button">Beta</button></div>
            <div data-item><span id="role" role="button">Gamma</span></div>
            <div data-item><label id="label">Label <input id="input" /></label></div>
            <div data-item><span id="tabindex" tabindex="0">Delta</span></div>
            <div data-item><span id="editable" contenteditable="true">Edit</span></div>
            <div data-item><span id="plain-editable" contenteditable="false">Plain</span></div>
          </div>
        </div>
      </lu-marquee>
    `;

    it("toggles a lasting pause on a click on the strip and emits pausedchange", async () => {
      const el = await mount(STRIP);
      const changes: boolean[] = [];
      el.addEventListener("pausedchange", (event) => {
        changes.push((event as CustomEvent<MarqueePausedChangeDetail>).detail.paused);
      });
      const text = el.querySelector("#text")!;

      click(text);
      expect(el.paused).toBe(true);
      expect(el.hasAttribute("data-user-paused")).toBe(true);
      expect(el.hasAttribute("data-paused")).toBe(true);
      expect(el.querySelector("[data-focus-toggle]")!.getAttribute("aria-label")).toBe("Play");

      // Clicks on an inert clone (the copy users see) count too.
      const clone = el.querySelector("[data-clone] [data-item]")!;
      click(clone);
      expect(el.paused).toBe(false);
      expect(el.hasAttribute("data-paused")).toBe(false);
      expect(el.querySelector("[data-focus-toggle]")!.getAttribute("aria-label")).toBe("Pause");
      expect(changes).toEqual([true, false]);
    });

    it("leaves clicks on links, buttons and other interactive content alone", async () => {
      const el = await mount(STRIP);
      for (const id of [
        "link",
        "inner",
        "button",
        "role",
        "label",
        "input",
        "tabindex",
        "editable",
      ]) {
        click(el.querySelector(`#${id}`)!);
        expect(el.paused, id).toBe(false);
      }
      // Inert clones take no events: a click on a clone's link reaches the viewport. It still
      // leaves the pause alone.
      const cloneLink = el.querySelector<HTMLElement>("[data-clone] a")!;
      cloneLink.getBoundingClientRect = () =>
        ({ left: 100, right: 160, top: 0, bottom: 30, width: 60, height: 30 }) as DOMRect;
      click(el.viewport!, { clientX: 120, clientY: 10 });
      expect(el.paused).toBe(false);

      // contenteditable="false" is not editable: it toggles.
      click(el.querySelector("#plain-editable")!);
      expect(el.paused).toBe(true);
    });

    it("ignores drags, the second click of a double-click, other buttons and prevented clicks", async () => {
      const el = await mount(STRIP);
      const text = el.querySelector("#text")!;

      press(text, 10, 10);
      click(text, { clientX: 40, clientY: 12 });
      expect(el.paused).toBe(false);

      // A small wobble is still a click.
      press(text, 10, 10);
      click(text, { clientX: 14, clientY: 12 });
      expect(el.paused).toBe(true);

      click(text, { detail: 2 });
      expect(el.paused).toBe(true);
      click(text, { button: 1 });
      expect(el.paused).toBe(true);

      text.addEventListener("click", (event) => event.preventDefault(), { once: true });
      click(text);
      expect(el.paused).toBe(true);
    });

    it("only counts clicks inside Viewport", async () => {
      const el = await mount(`
        <lu-marquee>
          <span id="outside">Caption</span>
          <div data-viewport><div data-content><div data-item>One</div></div></div>
        </lu-marquee>
      `);
      click(el.querySelector("#outside")!);
      expect(el.paused).toBe(false);
    });

    it("does nothing with pause-on-click=false or under reduced motion", async () => {
      const el = await mount(STRIP.replace("<lu-marquee>", '<lu-marquee pause-on-click="false">'));
      expect(el.pauseOnClick).toBe(false);
      click(el.querySelector("#text")!);
      expect(el.paused).toBe(false);

      el.pauseOnClick = true;
      expect(el.hasAttribute("pause-on-click")).toBe(false);
      setReducedMotion(true);
      click(el.querySelector("#text")!);
      expect(el.paused).toBe(false);

      setReducedMotion(false);
      click(el.querySelector("#text")!);
      expect(el.paused).toBe(true);
    });

    it("resumes from the controlled paused attribute like Marquee.Toggle does", async () => {
      const el = await mount(STRIP.replace("<lu-marquee>", "<lu-marquee paused>"));
      const changes: boolean[] = [];
      el.addEventListener("pausedchange", (event) => {
        changes.push((event as CustomEvent<MarqueePausedChangeDetail>).detail.paused);
      });
      expect(el.paused).toBe(true);
      click(el.querySelector("#text")!);
      expect(el.paused).toBe(false);
      expect(changes).toEqual([false]);
    });

    it("moves at once when a click resumes it under the pointer, and hover pauses again after leaving", async () => {
      const el = await mount(STRIP);
      const text = el.querySelector("#text")!;
      el.dispatchEvent(new MouseEvent("mouseenter"));
      expect(el.hasAttribute("data-paused")).toBe(true);

      click(text);
      expect(el.hasAttribute("data-user-paused")).toBe(true);
      click(text);
      expect(el.hasAttribute("data-user-paused")).toBe(false);
      expect(el.hasAttribute("data-paused")).toBe(false);
      text.dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
      expect(el.hasAttribute("data-paused")).toBe(false);

      el.dispatchEvent(new MouseEvent("mouseleave"));
      el.dispatchEvent(new MouseEvent("mouseenter"));
      expect(el.hasAttribute("data-paused")).toBe(true);
    });

    it("toggles from the focus-revealed button, whose focus does not pause the strip", async () => {
      document.documentElement.lang = "es";
      try {
        const el = await mount(STRIP);
        const button = el.querySelector<HTMLButtonElement>("[data-focus-toggle]")!;
        expect(button.getAttribute("aria-label")).toBe("Pausar");

        button.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        expect(el.hasAttribute("data-paused")).toBe(false);

        click(button);
        expect(el.paused).toBe(true);
        expect(button.getAttribute("aria-label")).toBe("Reproducir");
        expect(button.hasAttribute("aria-pressed")).toBe(false);
        click(button);
        expect(el.paused).toBe(false);
        expect(button.getAttribute("aria-label")).toBe("Pausar");
      } finally {
        document.documentElement.lang = "";
      }
    });
  });

  describe("keeping a focused element in view", () => {
    interface FakeTiming {
      duration: number;
      progress: number;
      currentIteration: number;
      direction: PlaybackDirection;
      delay: number;
    }

    async function setup(options: {
      side?: string;
      name?: string;
      timing?: Partial<FakeTiming>;
      linkRect: DOMRect;
      edges?: boolean;
    }) {
      const vertical = options.side === "top" || options.side === "bottom";
      const el = await mount(`
        <lu-marquee${options.side ? ` side="${options.side}"` : ""}>
          ${options.edges ? '<div data-edge data-side="start"></div>' : ""}
          <div data-viewport>
            <div data-content>
              <div data-item><a id="link" href="#a">Alpha</a></div>
            </div>
          </div>
          ${options.edges ? '<div data-edge data-side="end"></div>' : ""}
        </lu-marquee>
      `);
      const primary = el.content!;
      const viewport = el.viewport!;
      const link = el.querySelector<HTMLAnchorElement>("#link")!;
      Object.defineProperty(primary, "offsetWidth", { value: 600 });
      Object.defineProperty(primary, "offsetHeight", { value: 600 });
      viewport.getBoundingClientRect = () =>
        vertical ? rect(0, 0, 200, 300) : rect(0, 0, 300, 40);
      link.getBoundingClientRect = () => options.linkRect;
      if (options.edges) {
        const [start, end] = el.querySelectorAll<HTMLElement>("lu-marquee > [data-edge]");
        start!.getBoundingClientRect = () => (vertical ? rect(0, 0, 200, 40) : rect(0, 0, 40, 40));
        end!.getBoundingClientRect = () =>
          vertical ? rect(0, 260, 200, 40) : rect(260, 0, 40, 40);
      }
      const timing: FakeTiming = {
        duration: 12000,
        progress: 0.8,
        currentIteration: 3,
        direction: "normal",
        delay: 0,
        ...options.timing,
      };
      const animations: { currentTime: number | null }[] = [];
      for (const track of el.querySelectorAll<HTMLElement>("[data-content]")) {
        const animation = {
          animationName: options.name ?? "lu-marquee-x",
          currentTime: null as number | null,
          effect: { target: track, getComputedTiming: () => timing },
        };
        animations.push(animation);
        track.getAnimations = () => [animation as unknown as Animation];
      }
      return { el, link, animations };
    }

    it("seeks a paused strip so a focused link outside the viewport shows (doc-14 finding 4)", async () => {
      const { el, link, animations } = await setup({ linkRect: rect(-330, 0, 100, 40) });
      focus(link);
      expect(el.hasAttribute("data-paused")).toBe(true);
      // Shift +330 px of a 600 px track: progress 0.8 -> 0.25, iteration 3 of 12 s.
      expect(animations.map((a) => a.currentTime)).toEqual([39000, 39000]);
    });

    it("keeps clear of the edge fades", async () => {
      const { link, animations } = await setup({ linkRect: rect(-330, 0, 100, 40), edges: true });
      focus(link);
      // Shift +370 px: progress 0.8 -> 0.18333.
      expect(animations[0]!.currentTime).toBeCloseTo(38200, 0);
    });

    it("leaves a link that is already in view alone", async () => {
      const { link, animations } = await setup({ linkRect: rect(100, 0, 100, 40) });
      focus(link);
      expect(animations[0]!.currentTime).toBeNull();
    });

    it("handles reverse, right-to-left and vertical loops", async () => {
      const reverse = await setup({
        linkRect: rect(-330, 0, 100, 40),
        timing: { direction: "reverse" },
      });
      focus(reverse.link);
      // Same progress 0.25, counted from the end of the iteration.
      expect(reverse.animations[0]!.currentTime).toBe(36000 + 9000);

      const rtl = await setup({ linkRect: rect(400, 0, 100, 40), name: "lu-marquee-x-rtl" });
      focus(rtl.link);
      // Shift -200 px toward +100%: progress 0.8 -> 0.4667.
      expect(rtl.animations[0]!.currentTime).toBeCloseTo(41600, 0);

      const vertical = await setup({
        side: "top",
        linkRect: rect(0, 320, 200, 40),
        name: "lu-marquee-y",
      });
      focus(vertical.link);
      // Shift -60 px: progress 0.8 -> 0.9.
      expect(vertical.animations[0]!.currentTime).toBeCloseTo(36000 + 10800, 0);
    });

    it("never seeks past the iteration, and leaves a running strip alone", async () => {
      const edge = await setup({ linkRect: rect(-30, 0, 100, 40), timing: { progress: 0.01 } });
      focus(edge.link);
      // Would need progress < 0: stays 1 ms after this iteration's start, which WebKit would
      // otherwise round back to the previous iteration's end.
      expect(edge.animations[0]!.currentTime).toBe(36001);

      const running = await setup({ linkRect: rect(-330, 0, 100, 40) });
      running.el.pauseOnInteraction = false;
      focus(running.link);
      expect(running.el.hasAttribute("data-paused")).toBe(false);
      expect(running.animations[0]!.currentTime).toBeNull();
    });
  });
});
