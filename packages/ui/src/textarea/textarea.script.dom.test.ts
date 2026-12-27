// @vitest-environment happy-dom
// Unit tests for Textarea's progressive-enhancement `autoResize` fallback (TASK-629).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  resizeAll,
  resizeTextarea,
  setupAutoResize,
  supportsFieldSizing,
} from "./textarea.script.ts";

describe("Textarea autoResize fallback", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("detects CSS field-sizing: content support", () => {
    const spy = vi.spyOn(Object.getPrototypeOf(CSS), "supports").mockReturnValue(true);
    expect(supportsFieldSizing()).toBe(true);
    expect(spy).toHaveBeenCalledWith("field-sizing", "content");

    spy.mockReturnValue(false);
    expect(supportsFieldSizing()).toBe(false);
  });

  it("grows and shrinks to match scrollHeight with border-box and respects max-block-size", () => {
    const area = document.createElement("textarea");
    area.setAttribute("data-auto-resize", "");
    area.style.boxSizing = "border-box";
    area.style.borderTopWidth = "1px";
    area.style.borderBottomWidth = "1px";
    area.style.maxBlockSize = "120px";
    document.body.append(area);

    let scrollHeight = 60;
    Object.defineProperty(area, "scrollHeight", {
      configurable: true,
      get: () => scrollHeight,
    });

    resizeTextarea(area);
    expect(area.style.resize).toBe("none");
    expect(area.style.blockSize).toBe("62px");
    expect(area.style.overflowY).toBe("hidden");

    // Exceeds max-block-size: switches overflow-y to auto so the user can scroll.
    scrollHeight = 180;
    resizeTextarea(area);
    expect(area.style.blockSize).toBe("182px");
    expect(area.style.overflowY).toBe("auto");

    // Shrinks back down when lines are removed.
    scrollHeight = 44;
    resizeTextarea(area);
    expect(area.style.blockSize).toBe("46px");
    expect(area.style.overflowY).toBe("hidden");
  });

  it("subtracts vertical padding for content-box and skips hidden textareas (scrollHeight 0)", () => {
    const area = document.createElement("textarea");
    area.style.boxSizing = "content-box";
    area.style.paddingTop = "8px";
    area.style.paddingBottom = "8px";
    document.body.append(area);

    let scrollHeight = 0;
    Object.defineProperty(area, "scrollHeight", {
      configurable: true,
      get: () => scrollHeight,
    });

    resizeTextarea(area);
    // Skipped when hidden: stays auto rather than collapsing to 0px.
    expect(area.style.blockSize).toBe("auto");

    scrollHeight = 80;
    resizeTextarea(area);
    expect(area.style.blockSize).toBe("64px");
  });

  it("installs no listeners when field-sizing: content is supported", () => {
    vi.spyOn(Object.getPrototypeOf(CSS), "supports").mockReturnValue(true);
    const addSpy = vi.spyOn(document, "addEventListener");
    const stop = setupAutoResize();
    expect(addSpy).not.toHaveBeenCalled();
    stop();
  });

  it("resizes on input, form reset and window resize when field-sizing is unsupported", async () => {
    vi.spyOn(Object.getPrototypeOf(CSS), "supports").mockReturnValue(false);
    const form = document.createElement("form");
    const area = document.createElement("textarea");
    area.setAttribute("data-auto-resize", "");
    area.style.boxSizing = "border-box";
    const plain = document.createElement("textarea");
    form.append(area, plain);
    document.body.append(form);

    let height = 50;
    Object.defineProperty(area, "scrollHeight", {
      configurable: true,
      get: () => height,
    });
    Object.defineProperty(plain, "scrollHeight", {
      configurable: true,
      get: () => 99,
    });

    const stop = setupAutoResize();
    try {
      await Promise.resolve();
      expect(area.style.blockSize).toBe("50px");
      expect(plain.style.blockSize).toBe("");

      height = 110;
      area.dispatchEvent(new Event("input", { bubbles: true }));
      expect(area.style.blockSize).toBe("110px");

      height = 50;
      form.dispatchEvent(new Event("reset", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(area.style.blockSize).toBe("50px");

      height = 76;
      window.dispatchEvent(new Event("resize"));
      expect(area.style.blockSize).toBe("76px");

      height = 90;
      resizeAll(form);
      expect(area.style.blockSize).toBe("90px");
    } finally {
      stop();
    }
  });
});
