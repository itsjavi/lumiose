// @vitest-environment happy-dom
// Splitter in the browser build (TASK-637): `bind:sizes` and `bind:collapsed` stay in sync both
// ways with `<lu-splitter>`.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, expect, it } from "vitest";
import { Splitter } from "./splitter.tsx";

let dispose: (() => void) | undefined;

beforeAll(async () => {
  await import("./splitter.script.ts");
});

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

it("keeps bind:sizes and bind:collapsed in sync both ways", async () => {
  const sizes = signal([30, 70]);
  const collapsed = signal(false);
  const container = document.body.appendChild(document.createElement("div"));

  dispose = render(
    () => (
      <Splitter.Root bind:sizes={sizes}>
        <Splitter.Panel id="side" minSize={15} collapsible bind:collapsed={collapsed}>
          Sidebar
        </Splitter.Panel>
        <Splitter.ResizeTrigger aria-label="Resize sidebar" />
        <Splitter.Panel id="main" minSize={30}>
          <Splitter.CollapseTrigger panel="side">Toggle</Splitter.CollapseTrigger>
          Main
        </Splitter.Panel>
      </Splitter.Root>
    ),
    container,
  );
  flush();
  await Promise.resolve();

  const handle = container.querySelector("[role='separator']")!;
  const side = document.getElementById("side")!;
  const toggle = container.querySelector("button")!;

  // Keyboard resize updates bound sizes signal.
  handle.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
  );
  flush();
  expect(sizes()).toEqual([35, 65]);

  // Setting sizes signal updates the DOM.
  sizes.set([25, 75]);
  flush();
  expect(handle.getAttribute("aria-valuenow")).toBe("25");

  // CollapseTrigger updates bound collapsed signal and sizes.
  toggle.click();
  flush();
  expect(collapsed()).toBe(true);
  expect(sizes()).toEqual([0, 100]);
  expect(side.hasAttribute("data-collapsed")).toBe(true);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");

  // Setting collapsed signal back to false restores panel and updates aria-expanded.
  collapsed.set(false);
  flush();
  expect(side.hasAttribute("data-collapsed")).toBe(false);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(sizes()).toEqual([25, 75]);

  // Setting collapsed=false and new sizes together keeps the requested sizes instead of overwriting
  // them with the remembered pre-collapse size.
  toggle.click();
  flush();
  expect(collapsed()).toBe(true);
  expect(sizes()).toEqual([0, 100]);
  collapsed.set(false);
  sizes.set([45, 55]);
  flush();
  expect(collapsed()).toBe(false);
  expect(sizes()).toEqual([45, 55]);
  expect(handle.getAttribute("aria-valuenow")).toBe("45");
});
