// @vitest-environment happy-dom
// Toast viewport client script regressions (Base UI 1.10 parity: #5972, #6352).
import { afterEach, beforeAll, expect, it } from "vitest";
import type { ToastViewportElement } from "./toast.script.ts";

beforeAll(async () => {
  await import("./toast.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

it("returns focus to the previous element when F6 is pressed inside the viewport (#5972)", () => {
  document.body.innerHTML = `
    <button id="origin" type="button">Origin</button>
    <lu-toast-viewport tabindex="-1">
      <div id="t1" data-timeout="0"><h2>Saved</h2><button id="close-1" type="button">Close</button></div>
    </lu-toast-viewport>`;
  const origin = document.getElementById("origin") as HTMLButtonElement;
  const viewport = document.querySelector("lu-toast-viewport") as ToastViewportElement;

  origin.focus();
  viewport.focusFromHotkey();
  expect(document.activeElement).toBe(viewport);

  // Pressing F6 again while focus is inside the viewport returns focus to origin.
  viewport.focusFromHotkey();
  expect(document.activeElement).toBe(origin);
});

it("returns focus to the previous element when a toast is closed by pointer instead of focusing the next toast (#6352)", async () => {
  document.body.innerHTML = `
    <button id="origin" type="button">Origin</button>
    <lu-toast-viewport tabindex="-1">
      <div id="t1" data-timeout="0"><h2>One</h2><button id="c1" type="button">Close 1</button></div>
      <div id="t2" data-timeout="0"><h2>Two</h2><button id="c2" type="button">Close 2</button></div>
    </lu-toast-viewport>`;
  const origin = document.getElementById("origin") as HTMLButtonElement;
  const c1 = document.getElementById("c1") as HTMLButtonElement;
  const c2 = document.getElementById("c2") as HTMLButtonElement;
  const t1 = document.getElementById("t1") as HTMLElement;

  // Pointer close: focus moves from origin to close button with :focus-visible false.
  const origMatches = c1.matches.bind(c1);
  c1.matches = ((selector: string) =>
    selector === ":focus-visible" ? false : origMatches(selector)) as HTMLElement["matches"];
  origin.focus();
  c1.focus();
  c1.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: origin }));
  t1.remove();
  await Promise.resolve();
  expect(document.activeElement).toBe(origin);
  expect(document.activeElement).not.toBe(c2);
});

it("moves focus to the next toast when a toast is closed via keyboard focus", async () => {
  document.body.innerHTML = `
    <button id="origin" type="button">Origin</button>
    <lu-toast-viewport tabindex="-1">
      <div id="t1" data-timeout="0"><h2>One</h2><button id="c1" type="button">Close 1</button></div>
      <div id="t2" data-timeout="0"><h2>Two</h2><button id="c2" type="button">Close 2</button></div>
    </lu-toast-viewport>`;
  const origin = document.getElementById("origin") as HTMLButtonElement;
  const c1 = document.getElementById("c1") as HTMLButtonElement;
  const c2 = document.getElementById("c2") as HTMLButtonElement;
  const t1 = document.getElementById("t1") as HTMLElement;

  const origMatches = c1.matches.bind(c1);
  c1.matches = ((selector: string) =>
    selector === ":focus-visible" ? true : origMatches(selector)) as HTMLElement["matches"];
  origin.focus();
  c1.focus();
  c1.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: origin }));
  // Browsers may fire focusout(relatedTarget: null) synchronously during toast removal before the
  // MutationObserver microtask runs #removed.
  c1.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null }));
  t1.remove();
  await Promise.resolve();
  expect(document.activeElement).toBe(c2);
});
