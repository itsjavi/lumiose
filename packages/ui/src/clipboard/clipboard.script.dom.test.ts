// @vitest-environment happy-dom
// Clipboard's client script (TASK-644): copying from `value`, `Clipboard.Input`, and `target`
// (input, textarea, `<pre><code>` via click fallback and `CommandEvent`), timed `data-copied` /
// `data-failed` state without disabling the trigger, repeat-click timer reset, `statuschange`
// events, indicator slot accessibility syncing, localized external `role="status"` announcements
// with VoiceOver `\u00A0` repeat disambiguation, and graceful failure when clipboard rejects or is
// unavailable.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClipboardElement, type ClipboardStatusChangeDetail } from "./clipboard.script.ts";

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
  vi.useFakeTimers();
  writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

async function mount(html: string): Promise<ClipboardElement> {
  document.body.innerHTML = html;
  await Promise.resolve();
  return document.body.querySelector("lu-clipboard") as ClipboardElement;
}

describe("Clipboard client script", () => {
  it("copies from Clipboard.Input, sets data-copied, announces status, and resets after timeout", async () => {
    const host = await mount(`
      <lu-clipboard value="initial" timeout="1500">
        <div data-control>
          <input type="text" readonly data-input value="pnpm add @lumiose/ui" />
          <button type="button" data-trigger aria-label="Copy"></button>
        </div>
      </lu-clipboard>
    `);
    const trigger = host.trigger!;
    const events: ClipboardStatusChangeDetail[] = [];
    host.addEventListener("statuschange", (event) => {
      events.push((event as CustomEvent<ClipboardStatusChangeDetail>).detail);
    });

    // External live region is created on connect, outside the button.
    const live = host.querySelector<HTMLElement>('[role="status"][data-live]')!;
    expect(live).not.toBeNull();
    expect(live.closest("button")).toBeNull();

    trigger.click();
    await Promise.resolve();

    expect(writeText).toHaveBeenCalledWith("pnpm add @lumiose/ui");
    expect(host.copied).toBe(true);
    expect(host.failed).toBe(false);
    expect(host.hasAttribute("data-copied")).toBe(true);
    expect(host.hasAttribute("data-failed")).toBe(false);
    // Trigger must NEVER be disabled while showing copied feedback.
    expect(trigger.disabled).toBe(false);
    expect(live.textContent).toBe("Copied");
    expect(events).toEqual([{ copied: true, failed: false }]);

    vi.advanceTimersByTime(1500);
    expect(host.copied).toBe(false);
    expect(host.hasAttribute("data-copied")).toBe(false);
    expect(live.textContent).toBe("");
    expect(events).toEqual([
      { copied: true, failed: false },
      { copied: false, failed: false },
    ]);
  });

  it("resets the pending timer on repeat clicks and alternates trailing \\u00A0 for VoiceOver", async () => {
    const host = await mount(`
      <lu-clipboard value="secret-token" timeout="1000">
        <button type="button" data-trigger aria-label="Copy"></button>
      </lu-clipboard>
    `);
    const trigger = host.trigger!;
    const live = host.querySelector<HTMLElement>('[role="status"][data-live]')!;

    trigger.click();
    await Promise.resolve();
    expect(live.textContent).toBe("Copied");

    // Advance 700ms and click again: timer must reset for a full 1000ms.
    vi.advanceTimersByTime(700);
    trigger.click();
    await Promise.resolve();
    expect(live.textContent).toBe("Copied\u00A0");

    // 700ms after second click (1400ms total): still copied!
    vi.advanceTimersByTime(700);
    expect(host.hasAttribute("data-copied")).toBe(true);

    // Remaining 300ms expires: resets to idle.
    vi.advanceTimersByTime(300);
    expect(host.hasAttribute("data-copied")).toBe(false);
    expect(live.textContent).toBe("");

    // Third click alternates back to clean "Copied" (never grows unboundedly).
    trigger.click();
    await Promise.resolve();
    expect(live.textContent).toBe("Copied");
  });

  it("copies from target elements (<pre><code>, <input>, <textarea>) via click fallback and CommandEvent", async () => {
    document.body.innerHTML = `
      <pre id="code-target"><code>  npx create-lumiose app  </code></pre>
      <lu-clipboard target="code-target">
        <button type="button" data-trigger command="--copy" commandfor="code-target" aria-label="Copy"></button>
      </lu-clipboard>
    `;
    const host = document.querySelector("lu-clipboard") as ClipboardElement;
    host.trigger!.click();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith("npx create-lumiose app");
    expect(host.hasAttribute("data-copied")).toBe(true);

    // Input target via CommandEvent dispatched on the target element.
    document.body.innerHTML = `
      <textarea id="ta-target">line one\nline two</textarea>
      <lu-clipboard target="ta-target">
        <button type="button" data-trigger command="--copy" commandfor="ta-target" aria-label="Copy"></button>
      </lu-clipboard>
    `;
    const ta = document.getElementById("ta-target")!;
    const host2 = document.querySelector("lu-clipboard") as ClipboardElement;
    const cmd = new Event("command", { bubbles: false }) as Event & {
      command: string;
      source: Element;
    };
    cmd.command = "--copy";
    cmd.source = host2.trigger!;
    ta.dispatchEvent(cmd);
    await Promise.resolve();
    expect(writeText).toHaveBeenLastCalledWith("line one\nline two");
    expect(host2.hasAttribute("data-copied")).toBe(true);
  });

  it("enters data-failed on rejection or missing navigator.clipboard without disabling the trigger", async () => {
    writeText.mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
    const host = await mount(`
      <lu-clipboard value="denied" lang="de" timeout="500">
        <button type="button" data-trigger>
          <span data-indicator data-has-failed>
            <span data-indicator-idle>Copy</span>
            <span data-indicator-copied aria-hidden="true">Copied</span>
            <span data-indicator-failed aria-hidden="true">Failed</span>
          </span>
        </button>
        <span role="status" data-status data-auto-status></span>
      </lu-clipboard>
    `);
    const status = host.querySelector<HTMLElement>("[data-status]")!;
    const trigger = host.trigger!;
    const events: ClipboardStatusChangeDetail[] = [];
    host.addEventListener("statuschange", (event) => {
      events.push((event as CustomEvent<ClipboardStatusChangeDetail>).detail);
    });

    // An explicit Clipboard.Status replaces the [data-live] region.
    expect(host.querySelector("[data-live]")).toBeNull();

    trigger.click();
    await Promise.resolve();
    await Promise.resolve();

    expect(host.copied).toBe(false);
    expect(host.failed).toBe(true);
    expect(host.hasAttribute("data-failed")).toBe(true);
    expect(host.hasAttribute("data-copied")).toBe(false);
    expect(trigger.disabled).toBe(false);
    expect(status.textContent).toBe("Kopieren fehlgeschlagen");
    expect(host.querySelector("[data-indicator-idle]")!.getAttribute("aria-hidden")).toBe("true");
    expect(host.querySelector("[data-indicator-failed]")!.hasAttribute("aria-hidden")).toBe(false);
    expect(events).toEqual([{ copied: false, failed: true }]);

    vi.advanceTimersByTime(500);
    expect(host.hasAttribute("data-failed")).toBe(false);
    expect(status.textContent).toBe("");
    expect(host.querySelector("[data-indicator-idle]")!.hasAttribute("aria-hidden")).toBe(false);
    expect(host.querySelector("[data-indicator-failed]")!.getAttribute("aria-hidden")).toBe("true");

    // Unavailable navigator.clipboard also sets data-failed cleanly.
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    trigger.click();
    await Promise.resolve();
    expect(host.hasAttribute("data-failed")).toBe(true);
    expect(status.textContent).toBe("Kopieren fehlgeschlagen\u00A0");
  });

  it("applies localized aria-label to icon-only triggers and cleans dangling auto-for labels", async () => {
    const host = await mount(`
      <lu-clipboard lang="fr" value="bonjour">
        <label data-label data-auto-for for="missing-input">Token</label>
        <button type="button" data-trigger>
          <span data-indicator aria-hidden="true"></span>
        </button>
      </lu-clipboard>
    `);
    expect(host.trigger!.getAttribute("aria-label")).toBe("Copier");
    expect(host.querySelector("label")!.hasAttribute("for")).toBe(false);
  });

  // Clipboard.Root renders [data-live]: adding or removing a node before an island hydrates would
  // break the hydration (LUM4006).
  it("announces through the server-rendered [data-live] without adding a node", async () => {
    const host = await mount(`
      <lu-clipboard value="token"><button type="button" data-trigger></button><span role="status" data-live></span></lu-clipboard>
    `);
    const live = host.querySelector<HTMLElement>("[data-live]")!;
    expect(host.children).toHaveLength(2);

    host.trigger!.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(host.querySelectorAll("[data-live]")).toHaveLength(1);
    expect(live.textContent).toBe("Copied");
  });

  it("keeps the server-rendered [data-live] but takes its role away when there is a Clipboard.Status", async () => {
    const host = await mount(`
      <lu-clipboard value="token"><button type="button" data-trigger></button><span role="status" data-status data-auto-status></span><span role="status" data-live></span></lu-clipboard>
    `);
    const live = host.querySelector<HTMLElement>("[data-live]")!;
    expect(live.isConnected).toBe(true);
    expect(live.hasAttribute("role")).toBe(false);

    host.trigger!.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(live.textContent).toBe("");
    expect(host.querySelector("[data-status]")!.textContent).toBe("Copied");
  });
});
