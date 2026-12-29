// @vitest-environment happy-dom
// Client DOM of circular Progress (TASK-643): verifies SVG namespaces on CircleTrack and
// CircleRange, HTML namespace and aria-hidden on nested Progress.Value, Label-to-progress binding,
// and reactive signal updates between determinate, zero and indeterminate states.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, describe, expect, it } from "vitest";
import { Progress } from "./progress.tsx";

const SVG_NS = "http://www.w3.org/2000/svg";
const HTML_NS = "http://www.w3.org/1999/xhtml";

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.innerHTML = "";
});

describe("circular Progress in the DOM", () => {
  it("creates SVG circles in the SVG namespace and keeps nested Value in HTML", () => {
    const container = document.createElement("div");
    document.body.append(container);
    dispose = render(
      () => (
        <Progress.Root value={40} class="lu-progress-circle">
          <Progress.Label>Syncing</Progress.Label>
          <Progress.Circle>
            <Progress.CircleTrack />
            <Progress.CircleRange />
            <Progress.Value />
          </Progress.Circle>
        </Progress.Root>
      ),
      container,
    );

    const track = container.querySelector("[data-circle-track]")!;
    const range = container.querySelector("[data-circle-range]")!;
    const label = container.querySelector("label")!;
    const native = container.querySelector("progress")!;
    const value = container.querySelector("[data-circle] > span")!;

    expect(track.namespaceURI).toBe(SVG_NS);
    expect(range.namespaceURI).toBe(SVG_NS);
    expect(track.parentElement?.namespaceURI).toBe(SVG_NS);
    expect(range.parentElement?.namespaceURI).toBe(SVG_NS);
    expect(value.namespaceURI).toBe(HTML_NS);
    expect(value.closest("svg")).toBeNull();
    expect(value.getAttribute("aria-hidden")).toBe("true");
    expect(value.textContent).toBe("40%");
    expect(label.getAttribute("for")).toBe(native.id);
    expect(native.getAttribute("value")).toBe("40");
    expect(native.getAttribute("aria-valuetext")).toBe("40%");
  });

  it("updates reactively across determinate, zero and indeterminate values", () => {
    const done = signal<number | null>(0);
    const container = document.createElement("div");
    document.body.append(container);
    dispose = render(
      () => (
        <Progress.Root value={done()}>
          <Progress.Circle aria-label="Task">
            <Progress.CircleTrack />
            <Progress.CircleRange />
            <Progress.Value />
          </Progress.Circle>
        </Progress.Root>
      ),
      container,
    );

    const root = container.firstElementChild as HTMLElement;
    const circle = container.querySelector("[data-circle]") as HTMLElement;
    const native = container.querySelector("progress") as HTMLProgressElement;
    const range = container.querySelector("[data-circle-range]") as SVGCircleElement;
    const value = container.querySelector("[data-circle] > span") as HTMLSpanElement;

    expect(circle.style.getPropertyValue("--lu-percent")).toBe("0");
    expect(range.hasAttribute("data-empty")).toBe(true);
    expect(value.textContent).toBe("0%");

    done.set(75);
    flush();
    expect(root.style.getPropertyValue("--lu-value")).toBe("75%");
    expect(circle.style.getPropertyValue("--lu-percent")).toBe("75");
    expect(range.hasAttribute("data-empty")).toBe(false);
    expect(native.getAttribute("value")).toBe("75");
    expect(native.getAttribute("aria-valuetext")).toBe("75%");
    expect(value.textContent).toBe("75%");

    done.set(null);
    flush();
    expect(root.hasAttribute("data-indeterminate")).toBe(true);
    expect(circle.hasAttribute("data-indeterminate")).toBe(true);
    expect(range.hasAttribute("data-empty")).toBe(false);
    expect(native.hasAttribute("value")).toBe(false);
    expect(native.hasAttribute("aria-valuetext")).toBe(false);
    expect(value.textContent).toBe("");
  });
});
