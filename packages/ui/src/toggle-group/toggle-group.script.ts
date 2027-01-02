// ToggleGroup's client script (decision-62, decision-63): it defines `<lu-toggle-group>`, the
// light-DOM element ToggleGroup renders around its toggles, native `<button aria-pressed>`s that
// the platform cannot press. After Base UI and doc-9 section 13:
//
// - A click (the pointer, Enter, Space) on a toggle fires a cancelable, bubbling `pressedchange`
//   (`detail.pressed`) on it and, unless it is cancelled, flips `aria-pressed`. One toggle is
//   pressed at a time (pressing it again releases it), or any number with `multiple`. Pressing a
//   toggle in a one-at-a-time group also asks the toggle it releases: every toggle the press
//   changes is asked before any changes, and cancelling any one cancels the whole press
//   (TASK-652).
// - `value` (the pressed toggles' values) and a `valuechange` event after the user changes it.
// - One tab stop, moved by the arrow keys along `data-orientation` (swapped right to left), Home
//   and End, looping unless `data-loop-focus="false"`. Disabled toggles are native `disabled`
//   buttons, which focus skips. When the tab stop is removed or disabled, or the group is enabled,
//   the first pressed or enabled toggle takes it (TASK-437 M11).
//
// A Toggle outside a group needs no script: the component presses it, in an island. Inside a
// Toolbar (`lu-toolbar`), the group still presses its toggles but leaves the tab stop and the
// arrow keys to the toolbar, whose items its toggles are.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.

export interface ToggleChangeDetail {
  pressed: boolean;
}

const ITEM = "[aria-pressed]";

const pressed = (item: Element) => item.getAttribute("aria-pressed") === "true";
/** Whether focus can move to `item`: not natively disabled, nor hidden. */
const usable = (item: HTMLButtonElement) =>
  !item.matches(":disabled, [aria-disabled=true]") && (item.checkVisibility?.() ?? true);

/** Asks with a cancelable `pressedchange` whether `item` may become `next`. */
function ask(item: HTMLElement, next: boolean): boolean {
  return item.dispatchEvent(
    new CustomEvent<ToggleChangeDetail>("pressedchange", {
      bubbles: true,
      cancelable: true,
      detail: { pressed: next },
    }),
  );
}

export class ToggleGroupElement extends HTMLElement {
  /** Moves the tab stop on when toggles come, go, or are disabled or enabled. */
  #observer = new MutationObserver(() => this.#rove());
  // An ancestor can reveal the group without mutating its subtree. Recheck which items show.
  #resize = new ResizeObserver(() => this.#rove());

  /** The group's own toggles: nested groups keep theirs. */
  get items(): HTMLButtonElement[] {
    return [...this.querySelectorAll<HTMLButtonElement>(ITEM)].filter(
      (item) => item.closest("lu-toggle-group") === this,
    );
  }

  /**
   * The pressed toggles' values. Setting it presses those toggles, without events; a value equal
   * to the current one changes nothing and measures nothing (TASK-539).
   */
  get value(): string[] {
    return this.items.filter(pressed).map((item) => item.getAttribute("value") ?? "");
  }

  set value(next: readonly string[] | null | undefined) {
    const values = next ?? [];
    let changed = false;
    for (const item of this.items) {
      const on = String(values.includes(item.getAttribute("value") ?? ""));
      if (item.getAttribute("aria-pressed") === on) continue;
      item.setAttribute("aria-pressed", on);
      changed = true;
    }
    if (changed) this.#rove();
  }

  /** Whether several toggles can be pressed; reflects the `multiple` attribute. */
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }

  set multiple(on: boolean) {
    this.toggleAttribute("multiple", on);
  }

  connectedCallback(): void {
    this.addEventListener("click", this.#onClick);
    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("focusin", this.#onFocusIn);
    this.#resize.observe(this);
    this.#observer.observe(this, {
      subtree: true,
      childList: true,
      attributeFilter: ["disabled", "aria-disabled", "hidden"],
    });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.#start(), { once: true });
    } else queueMicrotask(() => this.#start());
  }

  /** The first tab stop: an item focused before the script ran (a Tab, `autofocus`) keeps it. */
  #start(): void {
    this.#rove(this.items.filter(usable).find((item) => item === document.activeElement));
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("focusin", this.#onFocusIn);
    this.#resize.disconnect();
    this.#observer.disconnect();
  }

  /** Whether a Toolbar around the group moves focus instead. */
  get #inToolbar(): boolean {
    return this.closest("lu-toolbar") !== null;
  }

  /** One tab stop: `to`, else the current one if still usable, else the first pressed or enabled. */
  #rove(to?: HTMLElement): void {
    if (this.#inToolbar) return;
    const items = this.items;
    // Keep a stop while the whole panel is hidden, ready for Tab even before the next layout.
    const shown = items.filter(usable);
    const enabled = shown.length
      ? shown
      : items.filter((item) => !item.matches(":disabled, [aria-disabled=true]") && !item.hidden);
    const current = enabled.find((item) => item.tabIndex === 0);
    const stop = to ?? current ?? enabled.find(pressed) ?? enabled[0];
    for (const item of items) item.tabIndex = item === stop ? 0 : -1;
  }

  #itemOf(event: Event): HTMLButtonElement | undefined {
    const item = (event.target as Element).closest?.<HTMLButtonElement>(ITEM);
    return item && item.closest("lu-toggle-group") === this ? item : undefined;
  }

  #onClick = (event: MouseEvent) => {
    const item = this.#itemOf(event);
    if (!item || item.disabled) return;
    const next = !pressed(item);
    const before = this.value;
    const changes: [HTMLButtonElement, boolean][] = [[item, next]];
    // One at a time: pressing an item releases the others.
    if (next && !this.multiple) {
      for (const other of this.items)
        if (other !== item && pressed(other)) changes.push([other, false]);
    }
    // All or nothing: each toggle is asked first, and one that says no keeps every toggle as it was.
    for (const [each, to] of changes) if (!ask(each, to)) return;
    for (const [each, to] of changes) each.setAttribute("aria-pressed", String(to));
    this.#rove(item);
    const after = this.value;
    if (after.length !== before.length || after.some((value, i) => value !== before[i])) {
      this.dispatchEvent(new Event("valuechange"));
    }
  };

  #onFocusIn = (event: FocusEvent) => {
    const item = this.#itemOf(event);
    if (item) this.#rove(item);
  };

  #onKeyDown = (event: KeyboardEvent) => {
    if (this.#inToolbar) return;
    const item = this.#itemOf(event);
    if (!item || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const vertical = this.dataset.orientation === "vertical";
    const rtl = !vertical && getComputedStyle(this).direction === "rtl";
    const steps: Record<string, number> = vertical
      ? { ArrowDown: 1, ArrowUp: -1 }
      : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const enabled = this.items.filter(usable);
    const at = enabled.indexOf(item);
    const loop = this.dataset.loopFocus !== "false";
    let next: number | undefined;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else if (steps[event.key] !== undefined) {
      next = at + steps[event.key]!;
      if (next < 0) next = loop ? enabled.length - 1 : 0;
      if (next >= enabled.length) next = loop ? 0 : enabled.length - 1;
    }
    if (next === undefined) return;
    event.preventDefault();
    enabled[next]?.focus();
  };
}

if (!customElements.get("lu-toggle-group")) {
  customElements.define("lu-toggle-group", ToggleGroupElement);
}
