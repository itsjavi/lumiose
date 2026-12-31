// Steps' client script (decision-62, decision-63, decision-92, TASK-650): upgrades `<lu-steps>`
// to manage horizontal and vertical multi-step workflows (interactive client wizards, routed
// multi-page links, and progress-only trackers). Auto-derives step `count` from `[data-item]`
// elements when `count` is omitted, mirrors `data-state` (`complete` | `current` | `incomplete`)
// and boolean state attributes across item parts, toggles `hidden` on sibling or nested
// `[data-content]` panels and `[data-completed-content]`, enforces `linear` mode, manages
// `aria-current="step"` and localized visually-hidden `"Completed"` status text without
// clobbering user children, and adds orientation- and RTL-aware arrow/Home/End keyboard
// navigation across enabled triggers and links.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.
import type { RevealEvent } from "../field/reveal.ts";
import { stepsLabels } from "../locale/labels.ts";

const TAG = "lu-steps";

/** Layout direction of a `Steps` stepper. */
export type StepsOrientation = "horizontal" | "vertical";

/** Progress state of a single step relative to the active step index. */
export type StepsItemState = "complete" | "current" | "incomplete";

/** Detail payload of `<lu-steps>`'s `stepchange` and `stepcomplete` events. */
export interface StepsChangeDetail {
  /** The new 0-based active step index (`0..count`). */
  step: number;
}

function parseNonNegInt(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseOrientation(raw: string | null): StepsOrientation {
  return raw === "vertical" ? "vertical" : "horizontal";
}

function resolveLabels(host: HTMLElement): { completed: string; previous: string; next: string } {
  const lang =
    host.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
  return stepsLabels(lang || undefined);
}

function hasAccessibleText(node: Node): boolean {
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      if ((child.textContent ?? "").trim().length > 0) return true;
      continue;
    }
    if (!(child instanceof Element)) continue;
    if (
      child.hasAttribute("hidden") ||
      child.hasAttribute("data-sr-status") ||
      child.getAttribute("aria-hidden") === "true"
    ) {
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

function applyStateAttrs(el: Element, state: StepsItemState): void {
  el.setAttribute("data-state", state);
  el.toggleAttribute("data-complete", state === "complete");
  el.toggleAttribute("data-current", state === "current");
  el.toggleAttribute("data-incomplete", state === "incomplete");
}

function setSrStatus(container: HTMLElement, text: string | null): void {
  let span = container.querySelector<HTMLElement>(":scope > [data-sr-status]");
  if (text === null) {
    if (span) {
      if (span.textContent !== "") span.textContent = "";
      span.hidden = true;
    }
    return;
  }
  if (!span) {
    span = document.createElement("span");
    span.setAttribute("data-sr-status", "");
    container.append(span);
  }
  if (span.textContent !== text) span.textContent = text;
  span.hidden = false;
}

export class StepsElement extends HTMLElement {
  static observedAttributes = ["step", "count", "linear", "orientation", "lang"];

  #step = 0;
  #panelSteps = new WeakMap<HTMLElement, number>();
  #settled = false;
  #syncing = false;
  #observer: MutationObserver | null = null;

  /** Own step items (`<li data-item>`), excluding any nested `<lu-steps>`. */
  get items(): HTMLElement[] {
    return this.#own<HTMLElement>("[data-item]");
  }

  /** Own step content panels (`<div data-content>`), whether sibling or nested inside items. */
  get contents(): HTMLElement[] {
    return this.#own<HTMLElement>("[data-content]");
  }

  /** The `Steps.List` `<ol>` belonging to this element, if present. */
  get list(): HTMLElement | null {
    return this.#own<HTMLElement>("[data-list]")[0] ?? null;
  }

  /** Total number of steps: explicit `count` attribute when set, else rendered item count. */
  get count(): number {
    const explicit = parseNonNegInt(this.getAttribute("count"));
    return explicit ?? this.items.length;
  }

  set count(next: number | null | undefined) {
    if (next == null || !Number.isFinite(next) || next < 0) {
      this.removeAttribute("count");
    } else {
      this.setAttribute("count", String(Math.floor(next)));
    }
    if (this.#settled) this.#sync();
  }

  /** Current 0-based active step index (`0..count`, where `count` means all steps complete). */
  get step(): number {
    return this.#clamp(this.#step);
  }

  set step(next: number) {
    const parsed = Number.isFinite(next) ? Math.floor(next) : 0;
    this.#step = parsed;
    if (this.#settled) {
      const clamped = this.#clamp(parsed);
      this.#step = clamped;
      this.#sync();
    }
  }

  /** Whether jumping ahead to incomplete steps (`index > step`) is blocked. Default `false`. */
  get linear(): boolean {
    return this.hasAttribute("linear") && this.getAttribute("linear") !== "false";
  }

  set linear(next: boolean) {
    this.toggleAttribute("linear", Boolean(next));
    if (this.#settled) this.#sync();
  }

  /** Layout orientation (`"horizontal"` or `"vertical"`). Default `"horizontal"`. */
  get orientation(): StepsOrientation {
    return parseOrientation(
      this.getAttribute("orientation") ?? this.getAttribute("data-orientation"),
    );
  }

  set orientation(next: StepsOrientation) {
    const normalized = parseOrientation(next);
    this.setAttribute("orientation", normalized);
    this.setAttribute("data-orientation", normalized);
    if (this.#settled) this.#sync();
  }

  #own<T extends Element>(selector: string): T[] {
    return [...this.querySelectorAll<T>(selector)].filter((node) => node.closest(TAG) === this);
  }

  #clamp(value: number): number {
    const max = this.count;
    if (max <= 0) return Math.max(0, value);
    return Math.min(max, Math.max(0, value));
  }

  #itemIndex(item: HTMLElement, fallback: number): number {
    return parseNonNegInt(item.getAttribute("data-index")) ?? fallback;
  }

  #itemControl(item: HTMLElement): HTMLElement | null {
    for (const el of item.querySelectorAll<HTMLElement>("[data-trigger], [data-link]")) {
      if (el.closest(TAG) === this && el.closest("[data-item]") === item) return el;
    }
    return null;
  }

  #isControlDisabled(el: HTMLElement): boolean {
    return (
      (el instanceof HTMLButtonElement && el.disabled) ||
      el.getAttribute("aria-disabled") === "true"
    );
  }

  connectedCallback(): void {
    this.addEventListener("click", this.#guardNavigation, true);
    this.addEventListener("click", this.#onClick);
    this.addEventListener("lu-field-reveal", this.#onReveal);
    this.addEventListener("keydown", this.#onKeyDown);
    if (this.childNodes.length > 0) {
      this.#settle();
    } else if (document.readyState === "loading") {
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          if (this.isConnected) this.#settle();
        },
        { once: true },
      );
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#guardNavigation, true);
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("lu-field-reveal", this.#onReveal);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.#observer?.disconnect();
    this.#observer = null;
    this.#settled = false;
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (!this.isConnected || !this.#settled || this.#syncing) return;
    if (name === "step") {
      const parsed = parseNonNegInt(newValue);
      if (parsed !== null) {
        this.#step = this.#clamp(parsed);
        this.#sync();
      }
    } else if (name === "count" || name === "linear" || name === "orientation" || name === "lang") {
      this.#sync();
    }
  }

  /** Moves to `index` (clamped to `0..count`) and dispatches `stepchange` / `stepcomplete`. */
  goTo(index: number): void {
    if (!Number.isFinite(index)) return;
    const prev = this.step;
    const next = this.#clamp(Math.floor(index));
    if (next === prev) return;
    this.#step = next;
    this.#sync();
    this.dispatchEvent(
      new CustomEvent<StepsChangeDetail>("stepchange", {
        bubbles: false,
        detail: { step: next },
      }),
    );
    const total = this.count;
    if (total > 0 && next === total && prev < total) {
      this.dispatchEvent(
        new CustomEvent<StepsChangeDetail>("stepcomplete", {
          bubbles: false,
          detail: { step: next },
        }),
      );
    }
  }

  /** Advances to the next step (`step + 1`), up to `count`. */
  next(): void {
    this.goTo(this.step + 1);
  }

  /** Steps back to the previous step (`step - 1`), down to `0`. */
  prev(): void {
    this.goTo(this.step - 1);
  }

  #settle(): void {
    const attrStep = parseNonNegInt(this.getAttribute("step"));
    if (attrStep !== null) {
      this.#step = attrStep;
    }
    this.#step = this.#clamp(this.#step);
    this.#settled = true;
    this.#sync();

    if (typeof MutationObserver !== "undefined" && !this.#observer) {
      this.#observer = new MutationObserver(() => {
        if (this.#syncing || !this.isConnected) return;
        this.#step = this.#clamp(this.#step);
        this.#sync();
      });
      this.#observer.observe(this, { childList: true, subtree: true });
    }
  }

  #sync(): void {
    this.#syncing = true;
    try {
      const total = this.count;
      const current = this.#clamp(this.#step);
      this.#step = current;
      const linear = this.linear;
      const orientation = this.orientation;
      const labels = resolveLabels(this);
      const completed = total > 0 && current >= total;

      if (this.getAttribute("data-orientation") !== orientation) {
        this.setAttribute("data-orientation", orientation);
      }
      this.toggleAttribute("data-linear", linear);
      this.toggleAttribute("data-complete", completed);

      const list = this.list;
      if (list && list.getAttribute("data-orientation") !== orientation) {
        list.setAttribute("data-orientation", orientation);
      }

      const items = this.items;
      const itemIndexMap = new Map<HTMLElement, number>();
      items.forEach((item, pos) => {
        const idx = this.#itemIndex(item, pos);
        itemIndexMap.set(item, idx);
        const state: StepsItemState =
          idx < current ? "complete" : idx === current ? "current" : "incomplete";
        applyStateAttrs(item, state);

        const control = this.#itemControl(item);
        const srText = state === "complete" ? `, ${labels.completed}` : null;

        if (control) {
          setSrStatus(item, null);
          applyStateAttrs(control, state);
          if (state === "current") control.setAttribute("aria-current", "step");
          else control.removeAttribute("aria-current");
          item.removeAttribute("aria-current");

          const locked = control.hasAttribute("data-locked");
          const blocked = locked || (linear && idx > current);
          if (control instanceof HTMLButtonElement) {
            control.disabled = blocked;
          } else if (control instanceof HTMLAnchorElement) {
            if (blocked) {
              const href = control.getAttribute("href");
              if (href !== null) {
                control.setAttribute("data-href", href);
                control.removeAttribute("href");
              }
              if (!control.hasAttribute("role")) control.setAttribute("role", "link");
              control.setAttribute("aria-disabled", "true");
            } else {
              const saved = control.getAttribute("data-href");
              if (saved !== null && !control.hasAttribute("href")) {
                control.setAttribute("href", saved);
                control.removeAttribute("data-href");
              }
              if (control.getAttribute("role") === "link") control.removeAttribute("role");
              control.removeAttribute("aria-disabled");
            }
          }
          setSrStatus(control, srText);
        } else {
          // Progress-only item without interactive Trigger/Link: carry aria-current and SR status on the <li>.
          if (state === "current") item.setAttribute("aria-current", "step");
          else item.removeAttribute("aria-current");
          setSrStatus(item, srText);
        }

        for (const indicator of item.querySelectorAll<HTMLElement>("[data-indicator]")) {
          if (indicator.closest(TAG) !== this || indicator.closest("[data-item]") !== item) {
            continue;
          }
          applyStateAttrs(indicator, state);
          if (!indicator.hasAttribute("data-step")) {
            indicator.setAttribute("data-step", String(idx + 1));
          }
        }

        for (const separator of item.querySelectorAll<HTMLElement>("[data-separator]")) {
          if (separator.closest(TAG) !== this || separator.closest("[data-item]") !== item) {
            continue;
          }
          applyStateAttrs(separator, state);
          if (separator.getAttribute("data-orientation") !== orientation) {
            separator.setAttribute("data-orientation", orientation);
          }
        }
      });

      // Content panels: works both as siblings of Steps.List and nested inside Steps.Item.
      let siblingPos = 0;
      for (const content of this.contents) {
        const explicit = parseNonNegInt(content.getAttribute("data-index"));
        let idx: number;
        if (explicit !== null) {
          idx = explicit;
        } else {
          const parentItem = content.closest<HTMLElement>("[data-item]");
          if (parentItem && itemIndexMap.has(parentItem)) {
            idx = itemIndexMap.get(parentItem)!;
          } else {
            idx = siblingPos++;
          }
        }
        const state: StepsItemState =
          idx < current ? "complete" : idx === current ? "current" : "incomplete";
        applyStateAttrs(content, state);
        this.#panelSteps.set(content, idx);
        content.hidden = idx !== current;
      }

      for (const done of this.#own<HTMLElement>("[data-completed-content]")) {
        this.#panelSteps.set(done, total);
        done.hidden = !completed;
      }

      for (const prevBtn of this.#own<HTMLButtonElement>("button[data-prev]")) {
        if (current <= 0) prevBtn.setAttribute("aria-disabled", "true");
        else prevBtn.removeAttribute("aria-disabled");
        if (
          !prevBtn.hasAttribute("data-custom-label") &&
          !prevBtn.hasAttribute("aria-labelledby") &&
          !hasAccessibleText(prevBtn)
        ) {
          prevBtn.setAttribute("aria-label", labels.previous);
        }
      }

      for (const nextBtn of this.#own<HTMLButtonElement>("button[data-next]")) {
        if (completed) nextBtn.setAttribute("aria-disabled", "true");
        else nextBtn.removeAttribute("aria-disabled");
        if (
          !nextBtn.hasAttribute("data-custom-label") &&
          !nextBtn.hasAttribute("aria-labelledby") &&
          !hasAccessibleText(nextBtn)
        ) {
          nextBtn.setAttribute("aria-label", labels.next);
        }
      }
    } finally {
      this.#syncing = false;
    }
  }

  #onReveal = (event: RevealEvent) => {
    for (const node of event.composedPath()) {
      if (node === this) break;
      if (!(node instanceof HTMLElement)) continue;
      const index = this.#panelSteps.get(node);
      if (index === undefined) continue;
      // Like next(), validation can move past a linear trigger to reach a required field.
      if (index !== this.step) event.registerPanel?.(this, () => this.goTo(index));
      return;
    }
  };

  // Keep the focused button in the tab order at either end. Capture before the
  // caller's click handler or the default action of a submit/reset button can run.
  #guardNavigation = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-prev], button[data-next]");
    if (button?.closest(TAG) !== this || button.getAttribute("aria-disabled") !== "true") return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this) return;

    const prevBtn = event.target.closest<HTMLButtonElement>("button[data-prev]");
    if (prevBtn && prevBtn.closest(TAG) === this) {
      if (!prevBtn.disabled) this.prev();
      return;
    }

    const nextBtn = event.target.closest<HTMLButtonElement>("button[data-next]");
    if (nextBtn && nextBtn.closest(TAG) === this) {
      if (!nextBtn.disabled) this.next();
      return;
    }

    const trigger = event.target.closest<HTMLElement>("[data-trigger]");
    if (trigger && trigger.closest(TAG) === this) {
      if (this.#isControlDisabled(trigger)) return;
      const item = trigger.closest<HTMLElement>("[data-item]");
      if (!item || item.closest(TAG) !== this) return;
      const pos = this.items.indexOf(item);
      if (pos === -1) return;
      const idx = this.#itemIndex(item, pos);
      if (this.linear && idx > this.step) return;
      this.goTo(idx);
      return;
    }

    const link = event.target.closest<HTMLAnchorElement>("[data-link]");
    if (link && link.closest(TAG) === this && this.#isControlDisabled(link)) {
      event.preventDefault();
    }
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !(event.target instanceof Element)
    ) {
      return;
    }
    const control = event.target.closest<HTMLElement>("[data-trigger], [data-link]");
    if (!control || control.closest(TAG) !== this) return;

    const controls = this.items
      .map((item) => this.#itemControl(item))
      .filter((el): el is HTMLElement => el !== null && !this.#isControlDisabled(el));
    const at = controls.indexOf(control);
    if (at === -1 || controls.length <= 1) return;

    const vertical = this.orientation === "vertical";
    const list = this.list ?? this;
    const rtl = !vertical && getComputedStyle(list).direction === "rtl";

    let nextIndex: number | undefined;
    if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = controls.length - 1;
    } else if (vertical) {
      if (event.key === "ArrowDown") nextIndex = (at + 1) % controls.length;
      else if (event.key === "ArrowUp") nextIndex = (at - 1 + controls.length) % controls.length;
    } else {
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";
      if (event.key === forward) nextIndex = (at + 1) % controls.length;
      else if (event.key === backward) nextIndex = (at - 1 + controls.length) % controls.length;
    }

    if (nextIndex === undefined) return;
    event.preventDefault();
    controls[nextIndex]!.focus();
  };
}

if (!customElements.get(TAG)) customElements.define(TAG, StepsElement);
