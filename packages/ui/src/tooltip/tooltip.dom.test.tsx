// @vitest-environment happy-dom
// Tooltip in the browser build (TASK-356): `open` and `bind:open` drive the native popover, and
// its `toggle` event drives `onOpenChange`, whatever opened it (hover, focus, the prop).
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, expect, it } from "vitest";
import { installPopovers, toggled } from "../test/popover.ts";
import { Tooltip } from "./tooltip.tsx";

let dispose: (() => void) | undefined;

beforeAll(installPopovers);

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

it("keeps a signal in sync with bind:open", () => {
  const open = signal(false);
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Tooltip.Root bind:open={open}>
        <Tooltip.Trigger>Help</Tooltip.Trigger>
        <Tooltip.Popup>Bound</Tooltip.Popup>
      </Tooltip.Root>
    ),
    container,
  );
  flush();
  const tip = container.querySelector("[role=tooltip]")!;
  open.set(true);
  flush();
  expect(tip.matches(":popover-open")).toBe(true);
  // Hover or focus ends, the client script hides it.
  toggled(tip, "closed");
  flush();
  expect(open()).toBe(false);
  toggled(tip, "open");
  flush();
  expect(open()).toBe(true);
  open.set(false);
  flush();
  expect(tip.matches(":popover-open")).toBe(false);
});

it("closes an open tooltip when disabled turns true", () => {
  const disabled = signal(false);
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Tooltip.Root disabled={disabled()}>
        <Tooltip.Trigger>Help</Tooltip.Trigger>
        <Tooltip.Popup>Tip</Tooltip.Popup>
      </Tooltip.Root>
    ),
    container,
  );
  flush();
  const tip = container.querySelector<HTMLElement>("[role=tooltip]")!;
  const trigger = container.querySelector<HTMLButtonElement>("button")!;

  // Open as hover/focus would, then disable the root.
  toggled(tip, "open");
  expect(tip.matches(":popover-open")).toBe(true);
  expect(trigger.hasAttribute("data-trigger-disabled")).toBe(false);

  disabled.set(true);
  flush();
  expect(trigger.hasAttribute("data-trigger-disabled")).toBe(true);
  expect(tip.matches(":popover-open")).toBe(false);
});

it("keeps a disabled tooltip closed even when open starts true or turns true while disabled", () => {
  const open = signal(true);
  const disabled = signal(true);
  const changes: boolean[] = [];
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Tooltip.Root open={open()} disabled={disabled()} onOpenChange={(next) => changes.push(next)}>
        <Tooltip.Trigger>Help</Tooltip.Trigger>
        <Tooltip.Popup>Tip</Tooltip.Popup>
      </Tooltip.Root>
    ),
    container,
  );
  flush();
  const tip = container.querySelector<HTMLElement>("[role=tooltip]")!;
  expect(tip.matches(":popover-open")).toBe(false);
  expect(changes).toEqual([]);

  open.set(false);
  flush();
  open.set(true);
  flush();
  expect(tip.matches(":popover-open")).toBe(false);
  expect(changes).toEqual([]);

  disabled.set(false);
  flush();
  expect(tip.matches(":popover-open")).toBe(true);
});
