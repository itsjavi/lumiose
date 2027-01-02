// @vitest-environment happy-dom
// Scroll Area's client script: stick-to-bottom auto-scroll mode (TASK-638).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ScrollAreaElement } from "./scroll-area.script.ts";

let reduceMotion = false;

beforeEach(async () => {
  reduceMotion = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce") ? reduceMotion : false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  );
  await import("./scroll-area.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function metrics(el: HTMLElement, state: { scrollHeight: number; clientHeight: number }) {
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => state.scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => state.clientHeight });
  Object.defineProperty(el, "scrollWidth", { configurable: true, get: () => 200 });
  Object.defineProperty(el, "clientWidth", { configurable: true, get: () => 200 });
}

async function setup(options: {
  initialTop?: number;
  stickToBottom?: boolean;
  stickThreshold?: number;
  scrollHeight?: number;
  clientHeight?: number;
}) {
  const state = {
    scrollHeight: options.scrollHeight ?? 500,
    clientHeight: options.clientHeight ?? 200,
  };
  const root = document.createElement("lu-scroll-area") as ScrollAreaElement;
  root.id = "area-" + Math.random().toString(36).slice(2);
  if (options.stickToBottom) root.setAttribute("stick-to-bottom", "");
  if (options.stickThreshold !== undefined) {
    root.setAttribute("stick-threshold", String(options.stickThreshold));
  }

  const viewport = document.createElement("div");
  viewport.setAttribute("data-viewport", "");
  metrics(viewport, state);
  viewport.scrollTop = options.initialTop ?? 0;

  const calls: (ScrollToOptions | undefined)[] = [];
  viewport.scrollTo = ((arg?: ScrollToOptions | number, y?: number) => {
    if (typeof arg === "number") {
      calls.push({ top: y ?? 0 });
      viewport.scrollTop = y ?? 0;
    } else {
      calls.push(arg);
      if (arg?.top !== undefined) viewport.scrollTop = arg.top;
    }
  }) as typeof viewport.scrollTo;

  const content = document.createElement("div");
  viewport.append(content);
  root.append(viewport);

  const jump = document.createElement("button");
  jump.type = "button";
  jump.setAttribute("data-jump-to-bottom", "");
  jump.setAttribute("command", "--scroll-to-bottom");
  jump.setAttribute("commandfor", root.id);
  root.append(jump);

  const events: boolean[] = [];
  root.addEventListener("atbottomchange", (event) => {
    events.push((event as CustomEvent<{ atBottom: boolean }>).detail.atBottom);
  });

  document.body.append(root);
  // Let connectedCallback's microtask settle.
  await Promise.resolve();
  await Promise.resolve();

  const append = (text: string, heightDelta = 40) => {
    state.scrollHeight += heightDelta;
    const line = document.createElement("p");
    line.textContent = text;
    content.append(line);
  };

  return { root, viewport, content, jump, state, calls, events, append };
}

function touch(y: number): Touch {
  return { clientY: y } as Touch;
}

describe("ScrollArea stick-to-bottom", () => {
  it.each([0, 83, 295])(
    "preserves a history position of %i through the first append",
    async (initialTop) => {
      vi.spyOn(performance, "getEntriesByType").mockReturnValue([
        { type: "back_forward" } as PerformanceNavigationTiming,
      ]);
      const { viewport, calls, append } = await setup({ stickToBottom: true, initialTop });
      append("More");
      await Promise.resolve();
      expect(viewport.scrollTop).toBe(initialTop);
      expect(calls).toEqual([]);
    },
  );

  it("respects a scroll before upgrade and follows an existing end position", async () => {
    for (const initialTop of [83, 300]) {
      const { viewport, calls, append } = await setup({ stickToBottom: true, initialTop });
      expect(calls).toEqual([]);
      append("More");
      await Promise.resolve();
      expect(viewport.scrollTop).toBe(initialTop === 300 ? 340 : initialTop);
    }
  });

  it("pins to the bottom on mount and follows appended content", async () => {
    const { root, viewport, append, events } = await setup({
      stickToBottom: true,
      scrollHeight: 500,
      clientHeight: 200,
    });
    expect(viewport.scrollTop).toBe(300);
    expect(root.hasAttribute("data-at-bottom")).toBe(true);
    expect(root.atBottom).toBe(true);
    expect(events).toEqual([]);

    append("New line");
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(340);
    expect(root.hasAttribute("data-at-bottom")).toBe(true);
    expect(events).toEqual([]);
  });

  it("pauses immediately on wheel up and stops following appended content", async () => {
    const { root, viewport, append, events } = await setup({
      stickToBottom: true,
      stickThreshold: 24,
      scrollHeight: 500,
      clientHeight: 200,
    });
    expect(viewport.scrollTop).toBe(300);

    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -40, bubbles: true }));
    viewport.scrollTop = 200;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));

    expect(root.hasAttribute("data-at-bottom")).toBe(false);
    expect(events).toEqual([false]);

    append("Another line", 60);
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(200);
    expect(root.hasAttribute("data-at-bottom")).toBe(false);
  });

  it("pauses immediately on upward key navigation and resumes when back within threshold", async () => {
    const { root, viewport, append, events } = await setup({
      stickToBottom: true,
      stickThreshold: 30,
      scrollHeight: 500,
      clientHeight: 200,
    });

    viewport.dispatchEvent(new KeyboardEvent("keydown", { key: "PageUp", bubbles: true }));
    append("Streamed while paused", 50);
    await Promise.resolve();
    // Paused even before a scroll event fired!
    expect(viewport.scrollTop).toBe(300);
    expect(root.hasAttribute("data-at-bottom")).toBe(false);
    expect(events).toEqual([false]);

    // Scroll back within threshold (350 - 20 = 330 >= 350 - 30).
    viewport.scrollTop = 330;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(root.hasAttribute("data-at-bottom")).toBe(true);
    expect(events).toEqual([false, true]);

    append("Resumed line", 40);
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(390);
  });

  it("pauses immediately on touch drag scrolling upward", async () => {
    const { root, viewport, append } = await setup({
      stickToBottom: true,
      scrollHeight: 500,
      clientHeight: 200,
    });
    const start = new Event("touchstart", { bubbles: true }) as Event & { touches: Touch[] };
    Object.defineProperty(start, "touches", { value: [touch(100)] });
    const move = new Event("touchmove", { bubbles: true }) as Event & { touches: Touch[] };
    Object.defineProperty(move, "touches", { value: [touch(130)] });
    viewport.dispatchEvent(start);
    viewport.dispatchEvent(move);

    append("Should not jump", 80);
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(300);
    expect(root.hasAttribute("data-at-bottom")).toBe(false);
  });

  it("handles scrollToBottom() and respects prefers-reduced-motion", async () => {
    const { root, viewport, calls, events } = await setup({
      stickToBottom: true,
      scrollHeight: 500,
      clientHeight: 200,
    });
    viewport.scrollTop = 50;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(root.atBottom).toBe(false);

    calls.length = 0;
    root.scrollToBottom();
    expect(calls.at(-1)).toEqual({ top: 300, behavior: "smooth" });
    expect(viewport.scrollTop).toBe(300);
    expect(root.atBottom).toBe(true);
    expect(events).toEqual([false, true]);

    viewport.scrollTop = 50;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    reduceMotion = true;
    calls.length = 0;
    root.scrollToBottom();
    expect(calls.at(-1)).toEqual({ top: 300, behavior: "instant" });
    expect(viewport.scrollTop).toBe(300);
  });

  it("handles --scroll-to-bottom invoker command and click fallback", async () => {
    const { root, viewport, jump, append } = await setup({
      stickToBottom: true,
      scrollHeight: 500,
      clientHeight: 200,
    });
    viewport.scrollTop = 40;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(root.atBottom).toBe(false);

    // Native CommandEvent shape.
    const commandEvent = new Event("command") as Event & { command: string; source: Element };
    commandEvent.command = "--scroll-to-bottom";
    commandEvent.source = jump;
    root.dispatchEvent(commandEvent);
    expect(viewport.scrollTop).toBe(300);
    expect(root.atBottom).toBe(true);

    // Disabled or aria-disabled buttons are ignored by the fallback listener.
    viewport.scrollTop = 20;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    jump.disabled = true;
    jump.click();
    expect(viewport.scrollTop).toBe(20);
    jump.disabled = false;
    jump.setAttribute("aria-disabled", "true");
    jump.click();
    expect(viewport.scrollTop).toBe(20);
    jump.removeAttribute("aria-disabled");

    // Fallback click when HTMLButtonElement lacks `.command` (happy-dom).
    jump.click();
    expect(viewport.scrollTop).toBe(300);
    expect(root.atBottom).toBe(true);

    // Stays stuck after resuming via JumpToBottom.
    append("After jump", 50);
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(350);
  });

  it("tracks data-at-bottom even when stickToBottom is false without auto-scrolling", async () => {
    const { root, viewport, append, events } = await setup({
      stickToBottom: false,
      scrollHeight: 500,
      clientHeight: 200,
    });
    expect(viewport.scrollTop).toBe(0);
    expect(root.atBottom).toBe(false);

    append("More content", 100);
    await Promise.resolve();
    expect(viewport.scrollTop).toBe(0);
    expect(root.atBottom).toBe(false);

    viewport.scrollTop = 400;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(root.atBottom).toBe(true);
    expect(events).toEqual([true]);
  });

  it("does not re-pin when an unchanged stick-to-bottom attribute is re-applied during hydration", async () => {
    const { root, viewport } = await setup({
      stickToBottom: true,
      scrollHeight: 500,
      clientHeight: 200,
    });
    expect(viewport.scrollTop).toBe(300);

    // User scrolls up to pause stick-to-bottom.
    viewport.scrollTop = 0;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(root.atBottom).toBe(false);

    // Re-setting the same attribute value (as hydration does) must leave scrollTop alone.
    root.setAttribute("stick-to-bottom", "");
    expect(viewport.scrollTop).toBe(0);
    expect(root.atBottom).toBe(false);
  });

  it("exposes stickToBottom and stickThreshold properties synced with attributes", () => {
    const el = document.createElement("lu-scroll-area") as ScrollAreaElement;
    expect(el.stickToBottom).toBe(false);
    expect(el.stickThreshold).toBe(24);
    el.stickToBottom = true;
    el.stickThreshold = 48;
    expect(el.hasAttribute("stick-to-bottom")).toBe(true);
    expect(el.getAttribute("stick-threshold")).toBe("48");
    expect(el.stickToBottom).toBe(true);
    expect(el.stickThreshold).toBe(48);
  });

  it("skips rewriting unchanged custom properties on scroll (Base UI #6390)", async () => {
    const { root, viewport } = await setup({
      stickToBottom: false,
      scrollHeight: 500,
      clientHeight: 200,
    });
    const rootSet = vi.spyOn(root.style, "setProperty");
    const vpSet = vi.spyOn(viewport.style, "setProperty");

    viewport.scrollTop = 50;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));

    // Corner width/height and horizontal overflow distances did not change -> not rewritten.
    expect(rootSet).not.toHaveBeenCalled();
    expect(vpSet.mock.calls.map(([name]) => name)).toEqual([
      "--lu-scroll-area-overflow-y-start",
      "--lu-scroll-area-overflow-y-end",
    ]);
  });

  it("defers layout measurements while mounted inside a closed <details> or hidden subtree (Base UI #6485)", async () => {
    let resizeCb: ((entries: Partial<ResizeObserverEntry>[]) => void) | undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: (entries: Partial<ResizeObserverEntry>[]) => void) {
          resizeCb = cb;
        }
        observe() {}
        disconnect() {}
      },
    );

    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Logs";
    details.append(summary);

    const root = document.createElement("lu-scroll-area") as ScrollAreaElement;
    root.setAttribute("stick-to-bottom", "");
    const viewport = document.createElement("div");
    viewport.setAttribute("data-viewport", "");
    const content = document.createElement("div");
    viewport.append(content);
    root.append(viewport);
    details.append(root);

    const reads = { scrollHeight: 0, clientHeight: 0, scrollWidth: 0, clientWidth: 0 };
    Object.defineProperty(viewport, "scrollHeight", {
      configurable: true,
      get: () => {
        reads.scrollHeight++;
        return 500;
      },
    });
    Object.defineProperty(viewport, "clientHeight", {
      configurable: true,
      get: () => {
        reads.clientHeight++;
        return 200;
      },
    });
    Object.defineProperty(viewport, "scrollWidth", {
      configurable: true,
      get: () => {
        reads.scrollWidth++;
        return 200;
      },
    });
    Object.defineProperty(viewport, "clientWidth", {
      configurable: true,
      get: () => {
        reads.clientWidth++;
        return 200;
      },
    });
    viewport.scrollTo = ((arg?: ScrollToOptions) => {
      if (arg?.top !== undefined) viewport.scrollTop = arg.top;
    }) as typeof viewport.scrollTo;

    document.body.append(details);
    await Promise.resolve();
    await Promise.resolve();

    // Closed <details>: zero layout getter reads on mount.
    expect(reads).toEqual({ scrollHeight: 0, clientHeight: 0, scrollWidth: 0, clientWidth: 0 });
    expect(viewport.style.getPropertyValue("--lu-scroll-area-overflow-y-end")).toBe("");

    // Mutating content while still closed also performs zero layout reads.
    content.append(document.createElement("p"));
    await Promise.resolve();
    expect(reads).toEqual({ scrollHeight: 0, clientHeight: 0, scrollWidth: 0, clientWidth: 0 });

    // Opening <details> and receiving a non-zero resize initializes layout and pins to bottom.
    details.setAttribute("open", "");
    resizeCb!([{ target: viewport, contentRect: new DOMRect(0, 0, 200, 200) }]);
    expect(reads.scrollHeight).toBeGreaterThan(0);
    expect(viewport.scrollTop).toBe(300);
    expect(root.hasAttribute("data-at-bottom")).toBe(true);
  });

  it("still updates overflow state when a visible content child collapses to 0x0", async () => {
    let resizeCb: ((entries: Partial<ResizeObserverEntry>[]) => void) | undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: (entries: Partial<ResizeObserverEntry>[]) => void) {
          resizeCb = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    const { root, content, state } = await setup({
      stickToBottom: false,
      scrollHeight: 500,
      clientHeight: 200,
    });
    expect(root.hasAttribute("data-has-overflow-y")).toBe(true);

    // Content child shrinks to 0x0 while the viewport remains visible and fixed-size.
    state.scrollHeight = 200;
    resizeCb!([{ target: content, contentRect: new DOMRect(0, 0, 0, 0) }]);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(root.hasAttribute("data-has-overflow-y")).toBe(false);
  });
});
