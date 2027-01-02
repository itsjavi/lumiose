// One tab stop on the list. aria-activedescendant follows navigation independently of selection.
// Server pages and islands both upgrade the same options, without loading the framework here.
const selected = (item: HTMLElement) => item.getAttribute("aria-selected") === "true";
const enabled = (item: HTMLElement) => item.getAttribute("aria-disabled") !== "true";
const key = (item: HTMLElement) => item.dataset.value!;

export class ListboxElement extends HTMLElement {
  static formAssociated = true;
  #internals = this.attachInternals();
  #defaults?: string[];
  #disabled = false;
  #active?: HTMLElement;
  #anchor?: HTMLElement;
  // Extending and shrinking a range preserves selections made before the gesture.
  #beforeRange?: Set<string>;
  #prefix = "";
  #lastKey = 0;
  #observer = new MutationObserver(() => this.#sync());

  get form() {
    return this.#internals.form;
  }

  get multiple() {
    return this.hasAttribute("multiple");
  }

  set multiple(on: boolean) {
    this.toggleAttribute("multiple", on);
  }

  get disabled() {
    return this.hasAttribute("disabled");
  }

  set disabled(on: boolean) {
    this.toggleAttribute("disabled", on);
  }

  get #list() {
    return this.querySelector<HTMLElement>('[role="listbox"]');
  }

  get #items() {
    return Array.from(
      this.#list?.querySelectorAll<HTMLElement>('[role="option"][data-value]') ?? [],
    );
  }

  get #choices() {
    return this.#items.filter((item) => enabled(item) && !item.closest("[hidden]"));
  }

  get #selection() {
    return this.#items.filter((item) => enabled(item) && selected(item)).map(key);
  }

  get value(): string | string[] {
    const values = this.#selection;
    return this.multiple ? values : (values[0] ?? "");
  }

  set value(next: string | readonly string[]) {
    const values = typeof next === "string" ? [next] : next;
    this.#select(new Set(values), false);
  }

  connectedCallback() {
    this.addEventListener("click", this.#click);
    this.addEventListener("keydown", this.#keydown);
    this.addEventListener("focusin", this.#focus);
    this.addEventListener("focusout", this.#blur);
    this.#observer.observe(this, {
      subtree: true,
      childList: true,
      attributeFilter: ["name", "multiple", "hidden", "aria-disabled", "data-value", "id"],
    });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", this.#start, { once: true });
    } else queueMicrotask(this.#start);
  }

  #start = () => {
    if (!this.isConnected) return;
    this.#defaults ??= this.#selection;
    this.#sync();
  };

  disconnectedCallback() {
    document.removeEventListener("DOMContentLoaded", this.#start);
    this.#observer.disconnect();
    this.removeEventListener("click", this.#click);
    this.removeEventListener("keydown", this.#keydown);
    this.removeEventListener("focusin", this.#focus);
    this.removeEventListener("focusout", this.#blur);
  }

  formResetCallback() {
    this.#anchor = this.#beforeRange = undefined;
    this.value = this.#defaults ?? [];
    this.#blur();
    this.#focus();
  }

  formDisabledCallback(disabled: boolean) {
    this.#disabled = disabled;
    this.#sync();
  }

  #sync() {
    const list = this.#list;
    if (!list) return;
    // Replace the server fallback atomically, including after a streamed insertion.
    for (const input of list.querySelectorAll("input[data-selection]")) input.remove();
    list.tabIndex = this.#disabled ? -1 : 0;
    if (this.#disabled) {
      if (list.ariaDisabled !== "true") list.ariaDisabled = "true";
      this.#blur();
    } else list.removeAttribute("aria-disabled");
    this.#select(new Set(this.#selection), false);
    if (this.#active && !this.#choices.includes(this.#active)) this.#blur();
    this.#focus();
  }

  #select(values: Set<string>, notify: boolean) {
    const name = this.getAttribute("name");
    const data = new FormData();
    let changed = false;
    let any = false;
    for (const item of this.#items) {
      const on = (this.multiple || !any) && enabled(item) && values.has(key(item));
      if (on) {
        any = true;
        if (name) data.append(name, key(item));
      }
      if (selected(item) !== on) {
        item.setAttribute("aria-selected", String(on));
        changed = true;
      }
    }
    this.#internals.setFormValue(name && any && !this.#disabled ? data : null);
    if (notify && changed) {
      this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  #move(item: HTMLElement, scroll = true) {
    this.#active?.removeAttribute("data-highlighted");
    this.#active = item;
    item.setAttribute("data-highlighted", "");
    this.#list!.setAttribute("aria-activedescendant", item.id);
    if (scroll) item.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  #focus = () => {
    if (this.#disabled || !this.#list?.matches(":focus")) return;
    const items = this.#choices;
    const first = this.#active ?? items.find(selected) ?? items[0];
    if (first) this.#move(first, !this.#active);
  };

  #blur = () => {
    this.#active?.removeAttribute("data-highlighted");
    this.#list?.removeAttribute("aria-activedescendant");
    this.#active = this.#anchor = this.#beforeRange = undefined;
    this.#prefix = "";
  };

  #choose(item: HTMLElement, range: boolean) {
    const values = new Set(this.#selection);
    if (range && this.multiple) {
      const items = this.#choices;
      if (!this.#anchor || !items.includes(this.#anchor)) this.#anchor = this.#active ?? item;
      this.#beforeRange ??= values;
      const start = items.indexOf(this.#anchor);
      const end = items.indexOf(item);
      const span = items.slice(Math.min(start, end), Math.max(start, end) + 1);
      this.#move(item);
      this.#select(new Set([...this.#beforeRange, ...span.map(key)]), true);
    } else {
      this.#anchor = item;
      this.#beforeRange = undefined;
      this.#move(item);
      if (!this.multiple) values.clear();
      if (!values.delete(key(item))) values.add(key(item));
      this.#select(values, true);
    }
  }

  #click = (event: MouseEvent) => {
    const target = event.target;
    const list = this.#list;
    if (event.defaultPrevented || this.#disabled || !list || !(target instanceof Element)) return;
    if (target.closest("[data-label]")) list.focus();
    const item = target.closest<HTMLElement>('[role="option"]');
    if (!item || !this.#choices.includes(item)) return;
    list.focus({ preventScroll: true });
    this.#choose(item, event.shiftKey);
  };

  #keydown = (event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      this.#disabled ||
      event.target !== this.#list ||
      event.altKey
    )
      return;
    const items = this.#choices;
    const current = this.#active;
    if (!current || !items.length) return;
    if (event.metaKey || event.ctrlKey) {
      if (!this.multiple || event.key.toLowerCase() !== "a" || event.shiftKey) return;
      event.preventDefault();
      this.#beforeRange = this.#anchor = undefined;
      this.#select(new Set(items.every(selected) ? [] : items.map(key)), true);
      return;
    }
    const index = items.indexOf(current);
    let next: HTMLElement | undefined;
    const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
    if (arrow) next = items[index + (event.key === "ArrowDown" ? 1 : -1)];
    else if (event.key === "Home") next = items[0];
    else if (event.key === "End") next = items.at(-1);
    else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      this.#prefix = "";
      this.#choose(current, false);
      return;
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      const previous = event.timeStamp - this.#lastKey < 600 ? this.#prefix : "";
      this.#lastKey = event.timeStamp;
      this.#prefix = previous === letter ? letter : previous + letter;
      // A repeated initial cycles through matches. More letters refine the current match.
      const start = this.#prefix.length === 1 ? index + 1 : index;
      next = [...items.slice(start), ...items.slice(0, start)].find((item) =>
        item.textContent.trim().toLowerCase().startsWith(this.#prefix),
      );
    } else return;
    event.preventDefault();
    if (event.key.length > 1) this.#prefix = "";
    if (!next) return;
    if (arrow && event.shiftKey && this.multiple) this.#choose(next, true);
    else {
      this.#beforeRange = this.#anchor = undefined;
      this.#move(next);
    }
  };
}

if (!customElements.get("lu-listbox")) customElements.define("lu-listbox", ListboxElement);
