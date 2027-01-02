// Toolbar's client script (decision-62, decision-63): it defines `<lu-toolbar>`, the light-DOM
// element Toolbar.Root renders with `role="toolbar"`, after the APG toolbar pattern and Base UI:
//
// - One tab stop for the whole toolbar: its items (buttons, links, inputs, selects, the toggles of
//   a ToggleGroup inside it) have `tabindex="-1"` but one, the last focused (at first, the first).
//   The server leaves each enabled control reachable before the script runs (TASK-437 M12).
//   Disabled items stay focusable (`aria-disabled`, as Base UI's
//   `focusableWhenDisabled`); natively disabled controls are skipped. Separators are not items.
//   When the tab stop is removed, disabled or hidden, the first item takes it (TASK-437 M11).
// - The arrow keys along `data-orientation` (Left and Right swapped right to left) move focus to
//   the next or previous item, looping unless `data-loop-focus="false"`; Home and End to the first
//   and last. A control keeps the keys it needs: a text field its caret's Left and Right (focus
//   moves on at its start or end, or immediately without a readable caret) and Home and End, a
//   number field or select its Up and Down, a slider its arrows. A text field the keys move into
//   has its text selected (TASK-452 L26). A key an item already handled is left alone.
// - A ToggleGroup inside a toolbar leaves its keys and tab stop to the toolbar (toggle-group's
//   script checks for an `lu-toolbar` around it).
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.

const ITEM =
  "[data-non-native-button], button, a[href], input:not([type=hidden]), select, textarea, [data-toolbar-item]";
const DISABLED_TOGGLE = "input[data-lu-disabled][aria-disabled=true]";

/** Cancel before the input's handlers see the tentative checked state, including label clicks. */
function cancelToggle(event: Event): void {
  if (event instanceof KeyboardEvent && event.key !== " ") return;
  if (!(event.target instanceof HTMLInputElement && event.target.matches(DISABLED_TOGGLE))) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

/** Inputs whose Left and Right move a caret. */
const TEXT = /^(text|search|email|url|tel|password)$/;
const editor = (item: HTMLElement) =>
  item instanceof HTMLTextAreaElement ||
  (item instanceof HTMLInputElement && (TEXT.test(item.type) || item.type === "number"));
const visible = (item: HTMLElement) => item.checkVisibility?.() ?? true;

export class ToolbarElement extends HTMLElement {
  /** The tab stop, kept while it stays an item. */
  #stop: HTMLElement | undefined;
  /** The command to return to after tabbing out of an editor without a readable caret. */
  #command: HTMLElement | undefined;
  /** Moves the tab stop on when items come, go, or are disabled or hidden. */
  #observer = new MutationObserver(() => this.#start());
  // An ancestor panel can reveal the toolbar without mutating anything in its subtree.
  #resize = new ResizeObserver(() => this.#rove());

  /** The toolbar's items, in order: not those of a nested toolbar or of a popup inside it. */
  get #candidates(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(ITEM)].filter((item) => {
      if (item.closest("lu-toolbar") !== this) return false;
      const popup = item.closest("[popover], dialog");
      if (popup && this.contains(popup)) return false;
      return !(item as HTMLButtonElement).disabled;
    });
  }

  get items(): HTMLElement[] {
    return this.#candidates.filter(visible);
  }

  connectedCallback(): void {
    this.addEventListener("click", cancelToggle, true);
    this.addEventListener("keydown", cancelToggle, true);
    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("focusin", this.#onFocusIn);
    this.addEventListener("focusout", this.#onFocusOut);
    this.#resize.observe(this);
    this.#observer.observe(this, {
      subtree: true,
      childList: true,
      attributeFilter: ["disabled", "hidden"],
    });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.#start(), { once: true });
    } else queueMicrotask(() => this.#start());
  }

  /** Upgrade new items. An item focused before the script ran (Tab, `autofocus`) keeps its stop. */
  #start(): void {
    // Until the capture listeners are installed, the server's checkboxes and radios stay disabled.
    for (const input of this.querySelectorAll<HTMLInputElement>(`${DISABLED_TOGGLE}[disabled]`)) {
      input.disabled = false;
    }
    this.#rove(document.activeElement);
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", cancelToggle, true);
    this.removeEventListener("keydown", cancelToggle, true);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("focusin", this.#onFocusIn);
    this.removeEventListener("focusout", this.#onFocusOut);
    this.#resize.disconnect();
    this.#observer.disconnect();
  }

  /** One tab stop: `to`, else the current one if it is still an item, else the first item. */
  #rove(to?: Element | null): void {
    // Set tabindex even under display:none so a reveal starts with one stop before layout runs.
    const candidates = this.#candidates;
    const shown = candidates.filter(visible);
    const items = shown.length ? shown : candidates;
    const kept = this.#stop && items.includes(this.#stop) ? this.#stop : undefined;
    const stop = items.find((item) => item === to) ?? kept ?? items[0];
    this.#stop = stop;
    if (stop && !editor(stop)) this.#command = stop;
    else if (!this.#command || !items.includes(this.#command)) {
      this.#command = items.find((item) => !editor(item));
    }
    for (const item of candidates) item.tabIndex = item === stop ? 0 : -1;
  }

  #onFocusIn = (event: FocusEvent) => {
    if (event.target instanceof HTMLElement) this.#rove(event.target);
  };

  #onFocusOut = ({ target, relatedTarget }: FocusEvent) => {
    if (relatedTarget instanceof Node && this.contains(relatedTarget)) return;
    if (
      target === this.#stop &&
      target instanceof HTMLInputElement &&
      editor(target) &&
      target.selectionStart === null
    ) {
      this.#rove(this.#command ?? this.items[0]);
    }
  };

  /** Whether `item` keeps the key for itself. */
  #owns(item: HTMLElement, { key, shiftKey }: KeyboardEvent): boolean {
    if (item instanceof HTMLTextAreaElement) return true;
    if (item instanceof HTMLSelectElement) return key === "ArrowUp" || key === "ArrowDown";
    if (!(item instanceof HTMLInputElement)) return false;
    if (item.type === "range") return key.startsWith("Arrow");
    if (item.type === "number" && (key === "ArrowUp" || key === "ArrowDown")) return true;
    if (!editor(item)) return false;
    if (key === "Home" || key === "End") return true;
    // Shift selects: it never leaves the field.
    if (shiftKey && (key === "ArrowLeft" || key === "ArrowRight")) return true;
    // A text field keeps Left and Right until its caret is at the edge it moves toward.
    const { selectionStart: start, selectionEnd: end, value } = item;
    if (start === null || end === null) return false;
    if (start !== end) return key === "ArrowLeft" || key === "ArrowRight";
    const rtl = getComputedStyle(item).direction === "rtl";
    if (key === (rtl ? "ArrowRight" : "ArrowLeft")) return start > 0;
    if (key === (rtl ? "ArrowLeft" : "ArrowRight")) return end < value.length;
    return false;
  }

  #onKeyDown = (event: KeyboardEvent) => {
    const { defaultPrevented, isComposing, altKey, ctrlKey, metaKey } = event;
    if (defaultPrevented || isComposing || altKey || ctrlKey || metaKey) return;
    const items = this.items;
    const item = items.find((each) => each === event.target);
    if (!item || this.#owns(item, event)) return;
    const vertical = this.dataset.orientation === "vertical";
    const rtl = !vertical && getComputedStyle(this).direction === "rtl";
    const steps: Record<string, number> = vertical
      ? { ArrowDown: 1, ArrowUp: -1 }
      : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const loop = this.dataset.loopFocus !== "false";
    const at = items.indexOf(item);
    let next: number | undefined;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if (steps[event.key] !== undefined) {
      next = at + steps[event.key]!;
      if (next < 0) next = loop ? items.length - 1 : 0;
      if (next >= items.length) next = loop ? 0 : items.length - 1;
    }
    if (next === undefined) return;
    event.preventDefault();
    const to = items[next];
    to?.focus();
    if (to instanceof HTMLInputElement && TEXT.test(to.type)) to.select();
  };
}

if (!customElements.get("lu-toolbar")) customElements.define("lu-toolbar", ToolbarElement);
