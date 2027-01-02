// Clipboard's client script (decision-62, decision-63, decision-92, TASK-644): upgrades
// `<lu-clipboard>` so clicking its trigger (or invoking `command="--copy"` via Invoker Commands
// when `target` is set) copies text to the system clipboard, reflects `data-copied` / `data-failed`
// state for `timeout` ms without ever disabling the trigger, emits `statuschange`, swaps
// `Clipboard.Indicator` slot accessibility state, and announces localized status text in an
// external `role="status"` live region (alternating trailing `\u00A0` on repeated identical
// announcements for VoiceOver). It must not import `lumiose`: server-rendered pages load it
// without the runtime.
import { clipboardLabels } from "../locale/labels.ts";

const TAG = "lu-clipboard";
const COPY_COMMAND = "--copy";
const DEFAULT_TIMEOUT = 2000;

const invokers =
  typeof HTMLButtonElement !== "undefined" && "command" in HTMLButtonElement.prototype;

/** Detail of `<lu-clipboard>`'s `statuschange` event. */
export interface ClipboardStatusChangeDetail {
  /** Whether the most recent copy succeeded and is still within `timeout`. */
  copied: boolean;
  /** Whether the most recent copy failed and is still within `timeout`. */
  failed: boolean;
}

function resolveLabels(host: HTMLElement): { copy: string; copied: string; failed: string } {
  const lang = host.getAttribute("lang") ?? undefined;
  return clipboardLabels(lang);
}

function readElementText(element: Element): string {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return element.value;
  }
  const inner = element instanceof HTMLElement ? element.innerText : undefined;
  if (typeof inner === "string" && inner.length > 0) {
    return inner.trim();
  }
  return (element.textContent ?? "").trim();
}

function hasAccessibleText(node: Node): boolean {
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      if ((child.textContent ?? "").trim().length > 0) return true;
      continue;
    }
    if (!(child instanceof Element)) continue;
    if (child.hasAttribute("hidden") || child.getAttribute("aria-hidden") === "true") {
      continue;
    }
    if (
      child.hasAttribute("aria-label") ||
      child.hasAttribute("aria-labelledby") ||
      (child instanceof HTMLImageElement && child.alt.trim().length > 0)
    ) {
      return true;
    }
    if (hasAccessibleText(child)) return true;
  }
  return false;
}

export class ClipboardElement extends HTMLElement {
  static observedAttributes = ["value", "target", "timeout", "lang"];

  #value = "";
  #copied = false;
  #failed = false;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #token = 0;
  #lastAnnounced = "";

  /** The readonly (or editable) `<input>` inside `Clipboard.Input`, if rendered. */
  get input(): HTMLInputElement | null {
    return this.#own<HTMLInputElement>('input[data-input], input:not([type="hidden"])')[0] ?? null;
  }

  /** The copy button (`Clipboard.Trigger`), if rendered. */
  get trigger(): HTMLButtonElement | null {
    return this.#own<HTMLButtonElement>("[data-trigger]")[0] ?? null;
  }

  /** Whether copied feedback is currently active. */
  get copied(): boolean {
    return this.#copied;
  }

  /** Whether failed feedback is currently active. */
  get failed(): boolean {
    return this.#failed;
  }

  /** The text value held by this clipboard element (or its `Clipboard.Input`). */
  get value(): string {
    return this.input ? this.input.value : this.#value;
  }

  set value(next: string) {
    const str = next ?? "";
    this.#value = str;
    const input = this.input;
    if (input && input.value !== str) input.value = str;
    for (const node of this.#own<HTMLElement>("[data-value][data-auto-value]")) {
      // Replacing identical text would remove an island's hydration markers.
      if (node.textContent !== str) node.textContent = str;
    }
  }

  /** Optional target element id to copy from instead of `value` / `Clipboard.Input`. */
  get target(): string | null {
    return this.getAttribute("target");
  }

  set target(next: string | null) {
    if (next == null || next === "") this.removeAttribute("target");
    else this.setAttribute("target", next);
  }

  /** Feedback duration in milliseconds before returning to idle. Default `2000`. */
  get timeout(): number {
    const raw = this.getAttribute("timeout");
    if (raw === null || raw === "") return DEFAULT_TIMEOUT;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_TIMEOUT;
  }

  set timeout(next: number) {
    this.setAttribute("timeout", String(next));
  }

  #own<T extends Element>(selector: string): T[] {
    return [...this.querySelectorAll<T>(selector)].filter((node) => node.closest(TAG) === this);
  }

  connectedCallback(): void {
    this.addEventListener("click", this.#onClick);
    this.addEventListener("input", this.#onInput);
    if (this.childNodes.length > 0) {
      this.#settle();
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("input", this.#onInput);
    this.#clearTimer();
    this.#token++;
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (!this.isConnected) return;
    if (name === "value") {
      this.value = newValue ?? "";
    } else if (name === "target") {
      this.#syncTarget();
    } else if (name === "lang") {
      this.#syncTriggerLabel();
    }
  }

  /** Copies the resolved text (or `explicitTarget`'s text) to `navigator.clipboard`. */
  async copy(explicitTarget?: Element | null): Promise<boolean> {
    let text: string;
    const targetId = this.target;
    if (explicitTarget) {
      text = readElementText(explicitTarget);
    } else if (targetId) {
      const targetEl = document.getElementById(targetId);
      if (!targetEl) {
        this.#setStatus(false, true);
        return false;
      }
      text = readElementText(targetEl);
    } else if (this.input) {
      text = this.input.value;
    } else {
      text = this.#value;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      this.#setStatus(false, true);
      return false;
    }

    const token = ++this.#token;
    try {
      await navigator.clipboard.writeText(text);
      if (!this.isConnected || token !== this.#token) return false;
      this.#setStatus(true, false);
      return true;
    } catch {
      if (!this.isConnected || token !== this.#token) return false;
      this.#setStatus(false, true);
      return false;
    }
  }

  #settle(): void {
    const initial = this.getAttribute("value");
    if (initial !== null) {
      this.#value = initial;
    } else if (this.input) {
      this.#value = this.input.value;
    }
    this.#syncLabel();
    this.#syncTarget();
    this.#syncTriggerLabel();
    this.#syncIndicators();
    this.#ensureLiveRegion();
  }

  #syncLabel(): void {
    const labels = this.#own<HTMLLabelElement>("label[data-label][data-auto-for]");
    if (labels.length === 0) return;
    const input = this.input;
    for (const label of labels) {
      if (input && input.id) {
        label.htmlFor = input.id;
      } else {
        const currentFor = label.getAttribute("for");
        if (currentFor && !document.getElementById(currentFor)) {
          label.removeAttribute("for");
        }
      }
    }
  }

  #syncTarget(): void {
    const targetId = this.target;
    for (const trigger of this.#own<HTMLButtonElement>("[data-trigger]")) {
      if (targetId) {
        trigger.setAttribute("command", COPY_COMMAND);
        trigger.setAttribute("commandfor", targetId);
      } else if (trigger.getAttribute("command") === COPY_COMMAND) {
        trigger.removeAttribute("command");
        trigger.removeAttribute("commandfor");
      }
    }
  }

  #syncTriggerLabel(): void {
    const label = resolveLabels(this).copy;
    for (const trigger of this.#own<HTMLButtonElement>("[data-trigger]")) {
      if (trigger.hasAttribute("data-custom-label") || trigger.hasAttribute("aria-labelledby")) {
        continue;
      }
      if (!hasAccessibleText(trigger)) {
        trigger.setAttribute("aria-label", label);
      }
    }
  }

  #syncIndicators(): void {
    for (const indicator of this.#own<HTMLElement>("[data-indicator]")) {
      const idle = indicator.querySelector<HTMLElement>(":scope > [data-indicator-idle]");
      const copied = indicator.querySelector<HTMLElement>(":scope > [data-indicator-copied]");
      const failed = indicator.querySelector<HTMLElement>(":scope > [data-indicator-failed]");
      if (!idle && !copied && !failed) continue;
      const showCopied = this.#copied && copied !== null;
      const showFailed = this.#failed && failed !== null;
      const showIdle = !showCopied && !showFailed;
      if (idle) {
        if (showIdle) idle.removeAttribute("aria-hidden");
        else idle.setAttribute("aria-hidden", "true");
      }
      if (copied) {
        if (showCopied) copied.removeAttribute("aria-hidden");
        else copied.setAttribute("aria-hidden", "true");
      }
      if (failed) {
        if (showFailed) failed.removeAttribute("aria-hidden");
        else failed.setAttribute("aria-hidden", "true");
      }
    }
  }

  #explicitStatus(): HTMLElement | null {
    return (
      this.#own<HTMLElement>("[data-status]").find((node) => !node.closest("[data-trigger]")) ??
      null
    );
  }

  #ensureLiveRegion(): HTMLElement | null {
    const explicit = this.#explicitStatus();
    const existingLive = [...this.children].find(
      (child): child is HTMLSpanElement =>
        child instanceof HTMLSpanElement && child.hasAttribute("data-live"),
    );
    // Clipboard.Root renders [data-live]; removing it before an island hydrates would break the
    // hydration, so an explicit Clipboard.Status only takes its role away.
    if (explicit) {
      if (existingLive) {
        existingLive.removeAttribute("role");
        if (existingLive.textContent !== "") existingLive.textContent = "";
      }
      return explicit.hasAttribute("data-auto-status") ? explicit : null;
    }
    if (existingLive) {
      if (existingLive.getAttribute("role") !== "status")
        existingLive.setAttribute("role", "status");
      return existingLive;
    }
    const live = document.createElement("span");
    live.setAttribute("role", "status");
    live.setAttribute("data-live", "");
    this.append(live);
    return live;
  }

  #clearTimer(): void {
    if (this.#timer !== undefined) {
      clearTimeout(this.#timer);
      this.#timer = undefined;
    }
  }

  #setStatus(copied: boolean, failed: boolean): void {
    this.#clearTimer();
    this.#copied = copied;
    this.#failed = failed;
    this.toggleAttribute("data-copied", copied);
    this.toggleAttribute("data-failed", failed);
    this.#syncIndicators();

    const region = this.#ensureLiveRegion();
    if (region) {
      if (copied || failed) {
        const labels = resolveLabels(this);
        const base = copied ? labels.copied : labels.failed;
        // Alternate a trailing non-breaking space when the exact same message repeats so
        // VoiceOver still announces consecutive copy actions.
        const text = base === this.#lastAnnounced ? `${base}\u00A0` : base;
        this.#lastAnnounced = text;
        region.textContent = text;
      } else {
        region.textContent = "";
      }
    }

    this.dispatchEvent(
      new CustomEvent<ClipboardStatusChangeDetail>("statuschange", {
        bubbles: false,
        detail: { copied, failed },
      }),
    );

    if (copied || failed) {
      const ms = this.timeout;
      if (ms > 0) {
        this.#timer = setTimeout(() => {
          this.#timer = undefined;
          if (!this.isConnected) return;
          if (this.#copied || this.#failed) {
            this.#setStatus(false, false);
          }
        }, ms);
      }
    }
  }

  #onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("[data-trigger]");
    if (
      !button ||
      button.disabled ||
      button.getAttribute("aria-disabled") === "true" ||
      button.closest(TAG) !== this
    ) {
      return;
    }
    // When Invoker Commands are supported and `commandfor` resolves to an HTMLElement, let the
    // native `command` event on that target invoke `copy()` so we do not double-copy.
    if (invokers && button.getAttribute("command") === COPY_COMMAND) {
      const targetId = button.getAttribute("commandfor");
      if (targetId && document.getElementById(targetId) instanceof HTMLElement) {
        return;
      }
    }
    void this.copy();
  };

  #onInput = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target !== this.input) return;
    this.#value = target.value;
    for (const node of this.#own<HTMLElement>("[data-value][data-auto-value]")) {
      if (node.textContent !== target.value) node.textContent = target.value;
    }
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, ClipboardElement);
  // Custom Invoker Command (`command="--copy"`) fires a non-bubbling `CommandEvent` directly on
  // the `commandfor` target element; capture phase on `document` receives it cleanly.
  if (typeof document !== "undefined") {
    document.addEventListener(
      "command",
      (event) => {
        const commandEvent = event as Event & { command?: string; source?: Element | null };
        if (commandEvent.command !== COPY_COMMAND) return;
        const source = commandEvent.source;
        if (!(source instanceof HTMLElement) || !source.matches("[data-trigger]")) {
          return;
        }
        if (source.matches(":disabled") || source.getAttribute("aria-disabled") === "true") return;
        const host = source.closest(TAG);
        if (!(host instanceof ClipboardElement)) return;
        const target = event.target instanceof Element ? event.target : null;
        void host.copy(target);
      },
      true,
    );
  }
}
