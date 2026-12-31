// Command's client script (decision-62, decision-91, TASK-634): defines `<lu-command>`, the
// light-DOM element rendered by `Command.Root`. Works in three compositions:
//
// - Inline (default): input + filterable listbox of actions and links.
// - Popover-triggered: `Command.Trigger` opens `Command.Popup` (a native popover in server HTML
//   upgraded to `popover="manual"` here and dismissed by the shared ../layer/layer.ts model, placed
//   by CSS anchor positioning or ../placement/place.ts where missing).
// - Dialog palette: `<Command.Root>` composed inside `<Dialog.Popup>`; Escape clears the query
//   first and then bubbles to close the dialog when empty.
//
// Must not import `lumiose`: server-rendered pages load it without the runtime (decision-63).

import { moved, openLayer } from "../layer/layer.ts";
import { anchoring, place } from "../placement/place.ts";
import type { VirtualOptionController } from "../virtualizer/option-list-context.ts";

const ITEM = "[role=option], [role=gridcell]";
const GROUP = "[role=group]";

export type CommandFilterMode = "contains" | "startsWith" | "none";

export interface CommandFilterItem {
  value: string;
  label: string;
  keywords: string[];
}

export type CommandFilterFn = (item: CommandFilterItem, query: string) => boolean;

export interface CommandOpenChangeDetail {
  open: boolean;
}

export interface CommandSelectDetail {
  value: string;
}

const EVENTS = [
  "input",
  "compositionend",
  "keydown",
  "pointerdown",
  "pointermove",
  "focusin",
  "focusout",
  "command",
];

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

const isDisabled = (item: Element) => item.getAttribute("aria-disabled") === "true";

const itemLabel = (item: HTMLElement): string => {
  if (item.dataset.label !== undefined) return item.dataset.label.trim();
  let text = "";
  const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest("[data-shortcut]")) text += node.textContent ?? "";
  }
  return text.trim();
};

const itemKeywords = (item: HTMLElement): string[] => {
  const raw = item.dataset.keywords;
  return raw ? raw.split("\n").filter(Boolean) : [];
};

const isModifiedLinkClick = (event: MouseEvent, item: HTMLElement): boolean =>
  item.localName === "a" &&
  (event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0 ||
    item.hasAttribute("download") ||
    (item.getAttribute("target") !== null && item.getAttribute("target") !== "_self"));

export class CommandElement extends HTMLElement {
  static observedAttributes = ["disabled", "filter", "data-loop-focus"];

  #release: (() => void) | undefined;
  #observer: MutationObserver | undefined;
  #filterFn: CommandFilterFn | undefined;
  #syncing = false;
  /** Remembered trigger for returning focus when a popover closes from inside. */
  #outside: Element | undefined;
  /** Pending animation frame for applying highlight after virtualized scroll/mount. */
  #syncFrame = 0;

  /** Virtualized option controller attached by VirtualList / VirtualGrid, when present. */
  #virtual(): VirtualOptionController | undefined {
    const list = this.list as (HTMLElement & { luVirtual?: VirtualOptionController }) | null;
    return list?.hasAttribute("data-virtual") ? list.luVirtual : undefined;
  }

  /** The search input (`input[role=combobox]`). */
  get input(): HTMLInputElement | null {
    return this.#owned<HTMLInputElement>("input[role=combobox]");
  }

  /** The listbox (`[role=listbox]` or `[role=grid]` when virtualized). */
  get list(): HTMLElement | null {
    return this.#owned<HTMLElement>("[role=listbox], [role=grid]");
  }

  /** The popover around the command content in popover mode, if any. */
  get popup(): HTMLElement | null {
    const popup = this.querySelector<HTMLElement>(":scope > [popover]");
    return popup && popup.closest("lu-command") === this ? popup : null;
  }

  /** The button whose `popovertarget` names the popup. */
  get trigger(): HTMLElement | null {
    const id = this.popup?.id;
    return id ? this.#owned<HTMLElement>(`[popovertarget="${CSS.escape(id)}"]`) : null;
  }

  /** Whether the popover is open (always `false` in inline/dialog modes). */
  get open(): boolean {
    return this.popup?.matches(":popover-open") ?? false;
  }

  set open(value: boolean | undefined) {
    const popup = this.popup;
    if (typeof value !== "boolean" || value === this.open || !popup?.isConnected) return;
    if (value) this.#show();
    else this.#hide(popup.contains(document.activeElement));
  }

  /** Current search query text in the input. */
  get value(): string {
    return this.input?.value ?? "";
  }

  set value(next: string | undefined) {
    const input = this.input;
    if (!input || typeof next !== "string" || input.value === next) return;
    input.value = next;
    this.#filter(next);
    this.#ensureHighlight(this.#activeOrFocused());
  }

  /** Whether the command list is disabled; reflects the `disabled` attribute. */
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(on: boolean) {
    this.toggleAttribute("disabled", on);
  }

  /** Whether arrow navigation wraps from end to start; reflects the `data-loop-focus` attribute. */
  get loopFocus(): boolean {
    return this.getAttribute("data-loop-focus") !== "false";
  }

  set loopFocus(on: boolean) {
    if (on) this.removeAttribute("data-loop-focus");
    else this.setAttribute("data-loop-focus", "false");
  }

  /** Custom filter predicate set from an island (`Command.Root`'s `filter` function prop). */
  get filterFn(): CommandFilterFn | undefined {
    return this.#filterFn;
  }

  set filterFn(fn: CommandFilterFn | undefined) {
    if (this.#filterFn === fn) return;
    this.#filterFn = fn;
    this.#filter(this.value);
    if (this.#activeOrFocused()) this.#ensureHighlight(true);
  }

  connectedCallback(): void {
    for (const type of EVENTS) this.addEventListener(type, this);
    // Capture click so disabled items stop before user click handlers run.
    this.addEventListener("click", this, true);
    // `toggle` does not bubble: listen in capture phase on the host element.
    this.addEventListener("toggle", this, true);
    this.#prepareLinks(this);
    this.#observer ??= new MutationObserver((records) => this.#onMutation(records));
    this.#observer.observe(this, { childList: true, subtree: true });
    queueMicrotask(() => {
      if (!this.isConnected) return;
      if (this.value !== "") this.#filter(this.value);
      if (this.open || this.#activeOrFocused()) this.#ensureHighlight(true);
    });
  }

  disconnectedCallback(): void {
    for (const type of EVENTS) this.removeEventListener(type, this);
    this.removeEventListener("click", this, true);
    this.removeEventListener("toggle", this, true);
    this.#observer?.disconnect();
    cancelAnimationFrame(this.#syncFrame);
    this.#syncFrame = 0;
    this.#follow(false);
    this.#release?.();
    this.#release = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (name === "disabled" && this.disabled) {
      this.#highlight(undefined);
      if (this.open) this.#hide(false);
      return;
    }
    if (name === "filter" && this.isConnected && !this.#syncing) {
      this.#filter(this.value);
      if (this.#activeOrFocused()) this.#ensureHighlight(true);
    }
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "input":
        if (event.target === this.input) this.#onInput(event as InputEvent);
        return;
      case "compositionend":
        if (event.target === this.input) this.#onInput();
        return;
      case "keydown":
        return this.#onKeyDown(event as KeyboardEvent);
      case "click":
        return this.#onClick(event as MouseEvent);
      case "pointerdown":
        return this.#onPress(event as PointerEvent);
      case "pointermove":
        return this.#onPointerMove(event as PointerEvent);
      case "focusin":
        return this.#onFocusIn(event as FocusEvent);
      case "focusout":
        return this.#onFocusOut(event as FocusEvent);
      case "toggle":
        return this.#onToggle(event as ToggleEvent);
      case "scroll":
      case "resize":
        return this.#place();
    }
  }

  // Parts & ownership -------------------------------------------------------------------------

  #owned<T extends Element>(selector: string): T | null {
    for (const el of this.querySelectorAll<T>(selector)) {
      if (el.closest("lu-command") === this) return el;
    }
    return null;
  }

  #items(): HTMLElement[] {
    const list = this.list;
    if (!list) return [];
    return [...list.querySelectorAll<HTMLElement>(ITEM)].filter(
      (item) => item.closest("lu-command") === this,
    );
  }

  #reachable(): HTMLElement[] {
    return this.#items().filter((item) => !item.hidden && !isDisabled(item));
  }

  #empty(): HTMLElement | null {
    return this.id ? document.getElementById(`${this.id}-empty`) : null;
  }

  #highlighted(): HTMLElement | null {
    const id = this.input?.getAttribute("aria-activedescendant");
    if (!id) return null;
    const el = this.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
    return el && el.closest("lu-command") === this ? el : null;
  }

  #activeOrFocused(): boolean {
    const active = document.activeElement;
    return active === this.input || this.open;
  }

  #isDisabled(): boolean {
    return this.disabled || !!this.input?.disabled;
  }

  // Filtering ---------------------------------------------------------------------------------

  #matches(item: HTMLElement, query: string): boolean {
    const mode = (this.getAttribute("filter") ?? "contains") as CommandFilterMode;
    if (!this.#filterFn && mode === "none") return true;
    const trimmed = query.trim();
    if (trimmed === "") return true;
    const label = itemLabel(item);
    const value = item.dataset.value ?? label;
    const keywords = itemKeywords(item);
    if (this.#filterFn) return this.#filterFn({ value, label, keywords }, trimmed);
    const folded = fold(trimmed);
    const candidates = [fold(label), fold(value), ...keywords.map(fold)];
    return candidates.some((candidate) =>
      mode === "startsWith" ? candidate.startsWith(folded) : candidate.includes(folded),
    );
  }

  #filter(query: string): void {
    const mode = (this.getAttribute("filter") ?? "contains") as CommandFilterMode;
    // Fast path for virtualized lists filtered externally: avoid scanning 10k+ items or DOM.
    if (this.#virtual() && !this.#filterFn && mode === "none") return;
    const items = this.#items();
    for (const item of items) item.hidden = !this.#matches(item, query);

    const list = this.list;
    if (list) {
      for (const group of list.querySelectorAll<HTMLElement>(GROUP)) {
        if (group.closest("lu-command") !== this) continue;
        const visible = [...group.querySelectorAll<HTMLElement>(ITEM)].some((item) => !item.hidden);
        group.hidden = !visible;
      }
      // Hide decorative separators immediately adjacent to hidden/empty sections or edges.
      const children = [...list.children] as HTMLElement[];
      let sawVisible = false;
      for (const child of children) {
        if (child.getAttribute("role") === "separator" || child.hasAttribute("data-separator")) {
          child.hidden = !sawVisible;
          sawVisible = false;
        } else if (!child.hidden) {
          sawVisible = true;
        }
      }
      for (let i = children.length - 1; i >= 0; i--) {
        const child = children[i]!;
        if (child.getAttribute("role") === "separator" || child.hasAttribute("data-separator")) {
          child.hidden = true;
        } else if (!child.hidden) break;
      }
    }

    const empty = this.#empty();
    if (empty) empty.hidden = items.some((item) => !item.hidden);

    const current = this.#highlighted();
    if (current && (current.hidden || isDisabled(current) || !current.isConnected)) {
      this.#highlight(undefined);
    }
  }

  // Highlight ---------------------------------------------------------------------------------

  #highlight(item: HTMLElement | undefined, align: "nearest" | "center" = "nearest"): void {
    const current = this.#highlighted();
    if (current === item) return;
    current?.removeAttribute("data-highlighted");
    const input = this.input;
    if (!item) {
      input?.removeAttribute("aria-activedescendant");
      return;
    }
    item.setAttribute("data-highlighted", "");
    input?.setAttribute("aria-activedescendant", item.id);
    if (!this.#virtual()) {
      const scroller = this.list;
      if (!scroller) return;
      const sRect = scroller.getBoundingClientRect();
      const iRect = item.getBoundingClientRect();
      if (sRect.height <= 0 || iRect.height <= 0) {
        item.scrollIntoView?.({ block: align });
        return;
      }
      const top = iRect.top - sRect.top + scroller.scrollTop;
      const bottom = top + iRect.height;
      if (align === "center") {
        scroller.scrollTop = Math.max(0, top - (sRect.height - iRect.height) / 2);
      } else if (top < scroller.scrollTop) {
        scroller.scrollTop = top;
      } else if (bottom > scroller.scrollTop + sRect.height) {
        scroller.scrollTop = bottom - sRect.height;
      }
    }
  }

  #highlightVirtual(
    index: number,
    scroll = true,
    align: "auto" | "center" | "start" | "end" = "auto",
  ): void {
    const virtual = this.#virtual();
    if (!virtual) return;
    const count = virtual.count();
    if (count === 0) {
      virtual.setActive(-1);
      this.#highlight(undefined);
      return;
    }
    const clamped = Math.max(0, Math.min(count - 1, index));
    virtual.setActive(clamped);
    if (scroll) virtual.scrollToIndex(clamped, align);
    const immediate = virtual.elementAt(clamped);
    if (immediate) this.#highlight(immediate);
    else {
      queueMicrotask(() => {
        if (virtual.activeIndex() === clamped) {
          const el = virtual.elementAt(clamped);
          if (el) this.#highlight(el);
        }
      });
      cancelAnimationFrame(this.#syncFrame);
      this.#syncFrame = requestAnimationFrame(() => {
        this.#syncFrame = 0;
        const el = virtual.elementAt(clamped);
        if (el) this.#highlight(el);
      });
    }
  }

  #ensureHighlight(force: boolean): void {
    if (!force || this.#isDisabled()) return;
    const virtual = this.#virtual();
    if (virtual) {
      const count = virtual.count();
      if (count === 0) {
        virtual.setActive(-1);
        this.#highlight(undefined);
        return;
      }
      const current = virtual.activeIndex();
      if (current >= 0 && current < count) {
        this.#highlightVirtual(current, false);
        return;
      }
      const selected = this.#reachable().find(
        (item) =>
          item.getAttribute("aria-selected") === "true" || item.hasAttribute("data-selected"),
      );
      const attr = selected?.getAttribute("data-index");
      const selectedIdx = attr != null ? Number(attr) : -1;
      if (selectedIdx >= 0 && selectedIdx < count) {
        this.#highlightVirtual(selectedIdx, true, "center");
      } else {
        this.#highlightVirtual(0, false);
      }
      return;
    }
    const current = this.#highlighted();
    if (current && !current.hidden && !isDisabled(current) && current.isConnected) return;
    const reachable = this.#reachable();
    const selected = reachable.find(
      (item) => item.getAttribute("aria-selected") === "true" || item.hasAttribute("data-selected"),
    );
    this.#highlight(selected ?? reachable[0], selected ? "center" : "nearest");
  }

  #move(delta: 1 | -1): void {
    const virtual = this.#virtual();
    if (virtual) {
      const count = virtual.count();
      if (count === 0) {
        this.#highlightVirtual(-1);
        return;
      }
      const step = delta * Math.max(1, virtual.columns());
      const index = virtual.activeIndex();
      let next: number;
      if (index === -1) next = delta === 1 ? 0 : count - 1;
      else if (this.loopFocus) next = (index + step + count) % count;
      else next = Math.min(Math.max(index + step, 0), count - 1);
      this.#highlightVirtual(next);
      return;
    }
    const reachable = this.#reachable();
    if (reachable.length === 0) {
      this.#highlight(undefined);
      return;
    }
    const index = reachable.indexOf(this.#highlighted()!);
    let next: number;
    if (index === -1) next = delta === 1 ? 0 : reachable.length - 1;
    else if (this.loopFocus) next = (index + delta + reachable.length) % reachable.length;
    else next = Math.min(Math.max(index + delta, 0), reachable.length - 1);
    this.#highlight(reachable[next]);
  }

  // Popover lifecycle -------------------------------------------------------------------------

  #expanded(open: boolean): void {
    this.trigger?.setAttribute("aria-expanded", String(open));
  }

  #show(): void {
    const popup = this.popup;
    if (!popup || this.open || this.#isDisabled()) return;
    popup.setAttribute("popover", "manual");
    (popup.showPopover as (options?: { source?: HTMLElement }) => void)({
      source: this.trigger ?? undefined,
    });
    this.#place();
    this.#follow(true);
    this.#expanded(true);
    this.#release?.();
    this.#release = openLayer({
      popup,
      contains: (node) => this.contains(node),
      dismiss: (press) => {
        this.#outside = press;
        this.#hide(!press && popup.contains(document.activeElement));
      },
    });
    this.input?.focus();
    this.#filter(this.value);
    this.#ensureHighlight(true);
  }

  #hide(returnFocus: boolean): void {
    const popup = this.popup;
    if (!popup || !this.open) return;
    this.#highlight(undefined);
    this.#release?.();
    this.#release = undefined;
    const trigger = this.trigger;
    if (returnFocus && trigger && !this.#outside) {
      trigger.focus({ preventScroll: true });
    }
    this.#outside = undefined;
    popup.hidePopover();
    this.#expanded(false);
    this.#follow(false);
  }

  #onToggle(event: ToggleEvent): void {
    const popup = this.popup;
    if (!popup || event.target !== popup) return;
    const open = event.newState === "open";
    this.#expanded(open);
    if (open) {
      // Progressive upgrade when opened before script attached or by native popovertarget.
      if (!this.#release) {
        popup.setAttribute("popover", "manual");
        this.#place();
        this.#follow(true);
        this.#release = openLayer({
          popup,
          contains: (node) => this.contains(node),
          dismiss: (press) => {
            this.#outside = press;
            this.#hide(!press && popup.contains(document.activeElement));
          },
        });
      }
      this.#filter(this.value);
      this.input?.focus();
      this.#ensureHighlight(true);
    } else {
      this.#follow(false);
      this.#release?.();
      this.#release = undefined;
      this.#highlight(undefined);
      this.#outside = undefined;
    }
    this.dispatchEvent(
      new CustomEvent<CommandOpenChangeDetail>("openchange", { detail: { open } }),
    );
  }

  #follow(on: boolean): void {
    if (anchoring) return;
    const method = on ? "addEventListener" : "removeEventListener";
    for (const type of ["scroll", "resize"]) window[method](type, this, true);
  }

  #place(): void {
    const trigger = this.trigger;
    const popup = this.popup;
    if (!anchoring && trigger && popup && this.open) place(popup, trigger);
  }

  // Events ------------------------------------------------------------------------------------

  #onInput(event?: InputEvent): void {
    if (event?.isComposing || this.#isDisabled()) return;
    const virtual = this.#virtual();
    if (virtual && !this.#filterFn && this.getAttribute("filter") === "none") {
      // External filter: jump active index back to 0 and let the dataset update drive DOM.
      this.#highlightVirtual(virtual.count() > 0 ? 0 : -1, true);
      return;
    }
    this.#filter(this.value);
    this.#ensureHighlight(true);
  }

  #onFocusIn(event: FocusEvent): void {
    if (event.target === this.input && !this.#isDisabled()) {
      this.#ensureHighlight(true);
    }
  }

  #onFocusOut(event: FocusEvent): void {
    const to = event.relatedTarget as Node | null;
    if (to && this.contains(to)) return;
    if (this.open && to) this.#hide(false);
    else if (!this.open) this.#highlight(undefined);
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || this.#isDisabled()) return;
    const target = event.target as Element;
    if (target === this.trigger && this.popup) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        this.#show();
        if (event.key === "ArrowUp") {
          const last = this.#reachable().at(-1);
          if (last) this.#highlight(last);
        }
      }
      return;
    }
    if (target !== this.input) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.#move(1);
        return;
      case "ArrowUp":
        event.preventDefault();
        this.#move(-1);
        return;
      case "Home": {
        const virtual = this.#virtual();
        if (virtual) {
          if (virtual.count() === 0) return;
          event.preventDefault();
          this.#highlightVirtual(0);
          return;
        }
        const first = this.#reachable()[0];
        if (!first) return;
        event.preventDefault();
        this.#highlight(first);
        return;
      }
      case "End": {
        const virtual = this.#virtual();
        if (virtual) {
          const count = virtual.count();
          if (count === 0) return;
          event.preventDefault();
          this.#highlightVirtual(count - 1);
          return;
        }
        const last = this.#reachable().at(-1);
        if (!last) return;
        event.preventDefault();
        this.#highlight(last);
        return;
      }
      case "PageUp":
      case "PageDown": {
        const virtual = this.#virtual();
        if (!virtual) return;
        const count = virtual.count();
        if (count === 0) return;
        event.preventDefault();
        const step = virtual.pageSize() * Math.max(1, virtual.columns());
        const current = virtual.activeIndex() >= 0 ? virtual.activeIndex() : 0;
        this.#highlightVirtual(event.key === "PageDown" ? current + step : current - step);
        return;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        const virtual = this.#virtual();
        if (virtual?.mode !== "grid") return;
        const input = this.input!;
        const isLeft = event.key === "ArrowLeft";
        const atEdge = isLeft
          ? input.selectionStart === 0 && input.selectionEnd === 0
          : input.selectionStart === input.value.length &&
            input.selectionEnd === input.value.length;
        if (input.value !== "" && !atEdge && !event.altKey) return;
        const count = virtual.count();
        if (count === 0) return;
        event.preventDefault();
        const current = virtual.activeIndex() >= 0 ? virtual.activeIndex() : 0;
        this.#highlightVirtual(isLeft ? current - 1 : current + 1);
        return;
      }
      case "Enter": {
        // Safari IME confirmation comes with keyCode 229 after compositionend.
        if (event.keyCode === 229) return;
        const item = this.#highlighted();
        if (!item || item.hidden || isDisabled(item)) return;
        event.preventDefault();
        item.click();
        return;
      }
      case "Escape":
        if (this.open) {
          event.preventDefault();
          event.stopPropagation();
          this.#hide(true);
        } else if (this.value !== "") {
          event.preventDefault();
          event.stopPropagation();
          this.value = "";
          this.input?.dispatchEvent(new Event("input", { bubbles: true }));
        }
        return;
      case "Tab":
        if (this.open) this.#hide(false);
        return;
    }
  }

  #onClick(event: MouseEvent): void {
    const target = event.target as Element;
    const trigger = this.trigger;
    if (trigger && trigger.contains(target)) {
      if (this.#isDisabled()) {
        event.preventDefault();
        return;
      }
      // Take over from native popovertarget so focus and highlight settle synchronously.
      event.preventDefault();
      if (this.open) this.#hide(true);
      else this.#show();
      return;
    }
    const item = target.closest<HTMLElement>(ITEM);
    if (!item || item.closest("lu-command") !== this) return;
    if (this.#isDisabled() || isDisabled(item)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const value = item.dataset.value ?? itemLabel(item);
    // `itemselect`, not `select`, so text selection inside `Command.Input` never triggers it.
    const selectEvent = new CustomEvent<CommandSelectDetail>("itemselect", {
      bubbles: true,
      cancelable: true,
      detail: { value },
    });
    const allowed = item.dispatchEvent(selectEvent);
    if (!allowed) return;
    if (this.open && item.dataset.closeOnClick !== "false" && !isModifiedLinkClick(event, item)) {
      this.#hide(true);
    }
  }

  #onPress(event: PointerEvent): void {
    const target = event.target as Element;
    const list = this.list;
    // Presses on items keep focus inside the search input (avoids flicker and keeps keyboard working).
    if (target !== this.input && list?.contains(target)) {
      event.preventDefault();
    }
  }

  #onPointerMove(event: PointerEvent): void {
    if (this.#isDisabled() || !moved(this, event)) return;
    const item = (event.target as Element).closest?.<HTMLElement>(ITEM);
    if (item && item.closest("lu-command") === this && !item.hidden && !isDisabled(item)) {
      this.#highlight(item);
    }
  }

  // Native links stay in the tab order until the input owns keyboard navigation.
  #prepareLinks(root: Element): void {
    const links = "a[role=option], a[role=gridcell]";
    if (
      root instanceof HTMLAnchorElement &&
      root.matches(ITEM) &&
      root.closest("lu-command") === this
    ) {
      root.tabIndex = -1;
    }
    for (const link of root.querySelectorAll<HTMLAnchorElement>(links)) {
      if (link.closest("lu-command") === this) link.tabIndex = -1;
    }
  }

  #onMutation(records: MutationRecord[]): void {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) this.#prepareLinks(node);
      }
    }
    const list = this.list;
    if (!list || !records.some((r) => list.contains(r.target))) return;
    if (this.#syncing) return;
    const virtual = this.#virtual();
    if (virtual && !this.#filterFn && this.getAttribute("filter") === "none") {
      // Fast path: skip #filter() DOM rescans during virtualized scroll window churn.
      if (this.open || this.#activeOrFocused()) {
        const count = virtual.count();
        const current = virtual.activeIndex();
        if (count === 0) {
          virtual.setActive(-1);
          this.#highlight(undefined);
        } else if (current >= 0 && current < count) {
          const el = virtual.elementAt(current);
          if (el) this.#highlight(el);
        } else {
          this.#highlightVirtual(0, false);
        }
      }
      return;
    }
    this.#syncing = true;
    try {
      this.#filter(this.value);
      if (this.open || this.#activeOrFocused()) this.#ensureHighlight(true);
    } finally {
      this.#syncing = false;
    }
  }
}

if (!customElements.get("lu-command")) customElements.define("lu-command", CommandElement);
