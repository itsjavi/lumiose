// @vitest-environment happy-dom
// Input Group's client script (TASK-630): pointer click focus transfer on non-interactive addons
// without stealing clicks from interactive addon controls, and dynamic invalid/disabled state sync.
import { afterEach, describe, expect, it, vi } from "vitest";
import "./input-group.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

function mount(html: string): HTMLElement {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
}

describe("InputGroup client script", () => {
  it("focuses the inner input when clicking a non-interactive addon or nested icon/kbd", () => {
    const group = mount(`
      <lu-input-group>
        <div data-align="inline-start"><svg><circle cx="6" cy="6" r="5" /></svg></div>
        <input type="search" aria-label="Search" />
        <div data-align="inline-end"><kbd>/</kbd></div>
      </lu-input-group>
    `);
    const input = group.querySelector("input")!;
    const icon = group.querySelector("circle")!;
    const kbd = group.querySelector("kbd")!;

    icon.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.activeElement).toBe(input);

    input.blur();
    expect(document.activeElement).not.toBe(input);

    kbd.click();
    expect(document.activeElement).toBe(input);
  });

  it("focuses an inner textarea when clicking non-interactive block-end toolbar space", () => {
    const group = mount(`
      <lu-input-group>
        <textarea aria-label="Message"></textarea>
        <div data-align="block-end">
          <span class="count">0 / 280</span>
          <button type="button">Send</button>
        </div>
      </lu-input-group>
    `);
    const textarea = group.querySelector("textarea")!;
    const count = group.querySelector<HTMLElement>(".count")!;
    count.click();
    expect(document.activeElement).toBe(textarea);
  });

  it("does not steal clicks or focus from interactive addon buttons or links", () => {
    const group = mount(`
      <lu-input-group>
        <input type="text" aria-label="API key" value="secret" />
        <div data-align="inline-end">
          <button type="button"><span>Copy</span></button>
          <a href="#help">Help</a>
        </div>
      </lu-input-group>
    `);
    const input = group.querySelector("input")!;
    const button = group.querySelector("button")!;
    const span = button.querySelector("span")!;
    const link = group.querySelector("a")!;
    const clicked = vi.fn();
    button.addEventListener("click", clicked);

    button.focus();
    span.click();
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(button);
    expect(document.activeElement).not.toBe(input);

    link.focus();
    link.click();
    expect(document.activeElement).toBe(link);
  });

  it("prevents mousedown blur when clicking a non-interactive addon while the control is focused", () => {
    const group = mount(`
      <lu-input-group>
        <div data-align="inline-start">$</div>
        <input type="text" aria-label="Amount" />
      </lu-input-group>
    `);
    const input = group.querySelector("input")!;
    const addon = group.querySelector<HTMLElement>('[data-align="inline-start"]')!;

    input.focus();
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0 });
    addon.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
  });

  it("does not focus a disabled control when clicking an addon", () => {
    const group = mount(`
      <lu-input-group>
        <div data-align="inline-start">@</div>
        <input type="text" aria-label="Username" disabled />
      </lu-input-group>
    `);
    const input = group.querySelector("input")!;
    const addon = group.querySelector<HTMLElement>('[data-align="inline-start"]')!;
    addon.click();
    expect(document.activeElement).not.toBe(input);
  });

  it("syncs data-invalid and data-disabled when the inner control mutates, ignoring addon buttons", async () => {
    const group = mount(`
      <lu-input-group>
        <input type="text" aria-label="Email" />
        <div data-align="inline-end"><button type="button">Send</button></div>
      </lu-input-group>
    `);
    const input = group.querySelector("input")!;
    const button = group.querySelector("button")!;

    input.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(group.hasAttribute("data-invalid")).toBe(true);

    input.removeAttribute("aria-invalid");
    await Promise.resolve();
    expect(group.hasAttribute("data-invalid")).toBe(false);

    // Disabling an addon button must not mark the whole input group disabled.
    button.disabled = true;
    await Promise.resolve();
    expect(group.hasAttribute("data-disabled")).toBe(false);

    input.disabled = true;
    await Promise.resolve();
    expect(group.hasAttribute("data-disabled")).toBe(true);

    input.disabled = false;
    await Promise.resolve();
    expect(group.hasAttribute("data-disabled")).toBe(false);
  });
});
