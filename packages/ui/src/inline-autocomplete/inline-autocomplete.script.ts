// InlineAutocomplete's client script (decision-62, decision-63, decision-91, TASK-636): defines
// `<lu-inline-autocomplete>`, the light-DOM custom element rendered by `InlineAutocomplete.Root`.
// Watches a native `<input>` or `<textarea>` (`[data-inline-control]`) for configured inline
// trigger tokens (e.g. `@`, `/`, `$`), anchors a top-layer `popover="manual"` near the active
// trigger/caret via `place()` from `../placement/place.ts`, arbitrates Arrow/Enter/Tab/Escape only
// while open, manages `aria-expanded` / `aria-controls` / `aria-activedescendant`, filters static
// items (and multi-trigger `List`/`Group` parts) or yields filtering to islands (`filter="none"`),
// and replaces `<trigger><query>` with `item.value` (+ optional trailing space) preserving undo
// history via `execCommand("insertText")` with `setRangeText` fallback.
// Must not import `lumiose`: server-rendered pages load it without the runtime.

import { composing, moved, openLayer } from "../layer/layer.ts";
import { place } from "../placement/place.ts";

const CONTROL = "[data-inline-control], input[role=combobox]";
const OPTION = "[role=option]";
const BOUNDARY = /[\s([{'"`]/;

export interface InlineAutocompleteOpenChangeDetail {
  open: boolean;
}

export interface InlineAutocompleteTriggerChangeDetail {
  trigger: string | null;
}

export interface InlineAutocompleteQueryChangeDetail {
  trigger: string | null;
  query: string;
}

export interface InlineAutocompleteItemSelectDetail {
  value: string;
  label: string;
  trigger: string;
  query: string;
  item: HTMLElement;
}

export type InlineAutocompleteFilter = "contains" | "startsWith" | "none";

/** A detected trigger match before the caret. */
export interface TriggerMatch {
  trigger: string;
  query: string;
  start: number;
  end: number;
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

const isDisabled = (option: Element) => option.getAttribute("aria-disabled") === "true";

const optionLabel = (option: HTMLElement) =>
  (option.dataset.label ?? option.textContent ?? "").trim();

const optionValue = (option: HTMLElement) => option.dataset.value ?? optionLabel(option);

/**
 * Finds the active trigger token ending at `caret` in `value`, or `null` when none applies.
 * Never triggers inside an email/word (requires start-of-string, whitespace or opening
 * punctuation before the trigger) or across whitespace.
 */
export function findTriggerMatch(
  value: string,
  caret: number,
  triggers: readonly string[],
): TriggerMatch | null {
  if (caret < 0 || caret > value.length || triggers.length === 0) return null;
  const sorted = [...new Set(triggers.filter(Boolean))].toSorted((a, b) => b.length - a.length);
  if (sorted.length === 0) return null;

  let tokenStart = caret;
  while (tokenStart > 0 && !/\s/.test(value[tokenStart - 1]!)) {
    tokenStart--;
  }
  const token = value.slice(tokenStart, caret);
  if (!token) return null;

  // Allow triggers at the start of the token or right after opening punctuation like `(@`.
  for (let offset = 0; offset < token.length; offset++) {
    const abs = tokenStart + offset;
    if (abs > 0 && !BOUNDARY.test(value[abs - 1]!)) continue;
    for (const trigger of sorted) {
      if (token.startsWith(trigger, offset)) {
        return {
          trigger,
          query: token.slice(offset + trigger.length),
          start: abs,
          end: caret,
        };
      }
    }
  }
  return null;
}

const MIRROR_PROPS = [
  "boxSizing",
  "width",
  "height",
  "overflowX",
  "overflowY",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderStyle",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "fontStretch",
  "fontSize",
  "fontSizeAdjust",
  "lineHeight",
  "fontFamily",
  "textAlign",
  "textTransform",
  "textIndent",
  "textDecoration",
  "letterSpacing",
  "wordSpacing",
  "tabSize",
  "direction",
] as const;

const px = (value: string) => Number.parseFloat(value) || 0;

/**
 * Measures the viewport rect of character `index` inside an `<input>` or `<textarea>` using a
 * mirrored off-screen element, clamped to the control's visible box.
 */
function measureCaretRect(control: HTMLInputElement | HTMLTextAreaElement, index: number): DOMRect {
  const controlRect = control.getBoundingClientRect();
  const style = getComputedStyle(control);
  const mirror = document.createElement("div");
  mirror.setAttribute("aria-hidden", "true");
  const ms = mirror.style;
  ms.position = "fixed";
  ms.visibility = "hidden";
  ms.pointerEvents = "none";
  ms.top = "0";
  ms.left = "-9999px";
  ms.whiteSpace = control instanceof HTMLTextAreaElement ? "pre-wrap" : "pre";
  if (control instanceof HTMLTextAreaElement) {
    ms.overflowWrap = "break-word";
  }
  for (const prop of MIRROR_PROPS) {
    ms[prop] = style[prop];
  }
  ms.overflow = "hidden";
  mirror.textContent = control.value.slice(0, index);
  const marker = document.createElement("span");
  marker.textContent = control.value.slice(index, index + 1) || "\u200b";
  mirror.append(marker);
  document.body.append(mirror);
  try {
    const lineHeight = px(style.lineHeight) || px(style.fontSize) * 1.2 || 20;
    const rawLeft = controlRect.left + marker.offsetLeft - control.scrollLeft;
    const rawTop = controlRect.top + marker.offsetTop - control.scrollTop;
    const left = Math.min(Math.max(rawLeft, controlRect.left), controlRect.right);
    const top = Math.min(
      Math.max(rawTop, controlRect.top),
      Math.max(controlRect.top, controlRect.bottom - lineHeight),
    );
    return new DOMRect(left, top, 0, lineHeight);
  } finally {
    mirror.remove();
  }
}

/** Whether `control` is scrolled outside the viewport. */
function isControlHidden(control: Element): boolean {
  const rect = control.getBoundingClientRect();
  return (
    rect.width === 0 ||
    rect.height === 0 ||
    rect.bottom <= 0 ||
    rect.right <= 0 ||
    rect.top >= window.innerHeight ||
    rect.left >= window.innerWidth
  );
}

/** Replaces `[start, end)` preserving native undo history where possible. */
function replaceRangeUndoSafe(
  control: HTMLInputElement | HTMLTextAreaElement,
  start: number,
  end: number,
  text: string,
): void {
  const previous = control.value;
  if (document.activeElement !== control) control.focus();
  control.setSelectionRange(start, end);
  let inserted = false;
  if (typeof document.execCommand === "function") {
    try {
      inserted = document.execCommand("insertText", false, text);
    } catch {
      inserted = false;
    }
  }
  const expected = previous.slice(0, start) + text + previous.slice(end);
  if (!inserted || control.value !== expected) {
    if (typeof control.setRangeText === "function") {
      control.setRangeText(text, start, end, "end");
    } else {
      control.value = expected;
      const nextCaret = start + text.length;
      control.setSelectionRange(nextCaret, nextCaret);
    }
    control.dispatchEvent(
      typeof InputEvent === "function"
        ? new InputEvent("input", { bubbles: true, inputType: "insertText", data: text })
        : new Event("input", { bubbles: true }),
    );
  }
}

const EVENTS = [
  "input",
  "keydown",
  "keyup",
  "click",
  "focusout",
  "pointerdown",
  "pointermove",
  "pointerout",
  "compositionend",
];

export class InlineAutocompleteElement extends HTMLElement {
  static observedAttributes = ["data-triggers", "filter", "disabled", "insert-space", "limit"];

  #release?: () => void;
  #observer?: MutationObserver;
  #match: TriggerMatch | null = null;
  #highlighted: HTMLElement | null = null;
  #open = false;
  #composing = false;
  #suppressedKey: string | null = null;
  #onViewportChange = () => {
    if (!this.#open) return;
    const control = this.control;
    if (!control || isControlHidden(control)) {
      this.#popup?.setAttribute("data-anchor-hidden", "");
    } else {
      this.#popup?.removeAttribute("data-anchor-hidden");
      this.#position();
    }
  };
  #onSelectionChange = () => {
    if (this.#composing || !this.#open) return;
    if (document.activeElement === this.control) this.#syncFromControl();
  };

  get control(): HTMLInputElement | HTMLTextAreaElement | null {
    return this.querySelector<HTMLInputElement | HTMLTextAreaElement>(CONTROL);
  }

  get #lists(): HTMLElement[] {
    const popup = this.#popup;
    // A standalone List is its own popover, so it has no descendant listbox.
    if (popup?.matches("[role=listbox]")) return [popup];
    const scope = popup ?? this;
    return [...scope.querySelectorAll<HTMLElement>("[role=listbox]")];
  }

  get #listbox(): HTMLElement | null {
    const lists = this.#lists;
    return lists.find((list) => !list.hidden) ?? lists[0] ?? null;
  }

  get #popup(): HTMLElement | null {
    const controlId = this.control?.getAttribute("aria-controls");
    const byId = controlId ? document.getElementById(controlId) : null;
    return (
      byId?.closest<HTMLElement>("[popover]") ??
      this.querySelector<HTMLElement>("[popover]") ??
      this.querySelector<HTMLElement>("[role=listbox]")
    );
  }

  get #empty(): HTMLElement | null {
    return this.id ? document.getElementById(`${this.id}-empty`) : null;
  }

  get triggers(): string[] {
    const raw = this.getAttribute("data-triggers");
    if (!raw) return ["@"];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string" && item.length > 0)
        : ["@"];
    } catch {
      return raw.split(/\s+/).filter(Boolean);
    }
  }

  set triggers(value: readonly string[]) {
    this.setAttribute("data-triggers", JSON.stringify(value));
  }

  get filter(): InlineAutocompleteFilter {
    const value = this.getAttribute("filter");
    return value === "startsWith" || value === "none" ? value : "contains";
  }

  set filter(value: InlineAutocompleteFilter | null | undefined) {
    if (value) this.setAttribute("filter", value);
    else this.removeAttribute("filter");
  }

  get insertSpace(): boolean {
    return this.getAttribute("insert-space") !== "false";
  }

  set insertSpace(value: boolean) {
    this.setAttribute("insert-space", value ? "true" : "false");
  }

  get autoHighlight(): boolean {
    return this.getAttribute("auto-highlight") !== "false";
  }

  set autoHighlight(value: boolean) {
    this.setAttribute("auto-highlight", value ? "true" : "false");
  }

  get keepHighlight(): boolean {
    return this.hasAttribute("keep-highlight");
  }

  set keepHighlight(value: boolean) {
    this.toggleAttribute("keep-highlight", Boolean(value));
  }

  get limit(): number {
    const value = Number.parseInt(this.getAttribute("limit") ?? "", 10);
    return Number.isFinite(value) && value > 0 ? value : Infinity;
  }

  set limit(value: number | null | undefined) {
    if (value != null && Number.isFinite(value) && value > 0) {
      this.setAttribute("limit", String(value));
    } else {
      this.removeAttribute("limit");
    }
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled") || this.control?.matches(":disabled") === true;
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }

  get activeTrigger(): string | null {
    return this.#match?.trigger ?? null;
  }

  get activeQuery(): string {
    return this.#match?.query ?? "";
  }

  get open(): boolean {
    return this.#open;
  }

  set open(next: boolean) {
    if (next === this.#open) return;
    if (next) {
      if (this.disabled) return;
      this.#openPopup();
    } else {
      this.#closePopup();
    }
  }

  connectedCallback(): void {
    for (const type of EVENTS) this.addEventListener(type, this);
    document.addEventListener("selectionchange", this.#onSelectionChange);
    this.#observer = new MutationObserver(() => {
      if (!this.#open) return this.#syncAria();
      this.#applyFilter();
      this.#position();
    });
    this.#observer.observe(this, { childList: true, subtree: true });
    this.#syncAria();
  }

  disconnectedCallback(): void {
    for (const type of EVENTS) this.removeEventListener(type, this);
    document.removeEventListener("selectionchange", this.#onSelectionChange);
    window.removeEventListener("resize", this.#onViewportChange);
    document.removeEventListener("scroll", this.#onViewportChange, true);
    this.#observer?.disconnect();
    this.#release?.();
    this.#release = undefined;
    this.#open = false;
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected) return;
    if (name === "disabled" && this.disabled && this.#open) {
      this.#closePopup();
    } else if (this.#open && (name === "filter" || name === "limit" || name === "data-triggers")) {
      this.#applyFilter();
      this.#position();
    }
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "input":
        if (event.target === this.control) {
          this.#composing = (event as InputEvent).isComposing === true;
          this.#suppressedKey = null;
          if (!this.#composing) this.#syncFromControl();
        }
        break;
      case "compositionend":
        if (event.target === this.control) {
          this.#composing = false;
          this.#syncFromControl();
        }
        break;
      case "keydown":
        this.#onKeyDown(event as KeyboardEvent);
        break;
      case "keyup":
        if (
          event.target === this.control &&
          !this.#composing &&
          !["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes((event as KeyboardEvent).key)
        ) {
          this.#syncFromControl();
        }
        break;
      case "click":
        this.#onClick(event as MouseEvent);
        break;
      case "focusout":
        this.#onFocusOut(event as FocusEvent);
        break;
      case "pointerdown":
        this.#onPointerDown(event as PointerEvent);
        break;
      case "pointermove":
        this.#onPointerMove(event as PointerEvent);
        break;
      case "pointerout":
        this.#onPointerOut(event as PointerEvent);
        break;
    }
  }

  /** Re-checks the control's caret against configured triggers. */
  #syncFromControl(): void {
    const control = this.control;
    if (!control || this.disabled) {
      this.#setMatch(null);
      return;
    }
    const start = control.selectionStart;
    const end = control.selectionEnd;
    if (start === null || end === null || start !== end) {
      this.#setMatch(null);
      return;
    }
    const match = findTriggerMatch(control.value, start, this.triggers);
    if (match) {
      const key = `${match.trigger}:${match.start}:${match.query}`;
      if (this.#suppressedKey === key) return;
      this.#suppressedKey = null;
    } else {
      this.#suppressedKey = null;
    }
    this.#setMatch(match);
  }

  #setMatch(next: TriggerMatch | null): void {
    const prevTrigger = this.#match?.trigger ?? null;
    const prevQuery = this.#match?.query ?? "";
    const nextTrigger = next?.trigger ?? null;
    const nextQuery = next?.query ?? "";
    this.#match = next;

    if (prevTrigger !== nextTrigger) {
      this.dispatchEvent(
        new CustomEvent<InlineAutocompleteTriggerChangeDetail>("triggerchange", {
          detail: { trigger: nextTrigger },
        }),
      );
    }
    if (prevTrigger !== nextTrigger || prevQuery !== nextQuery) {
      this.dispatchEvent(
        new CustomEvent<InlineAutocompleteQueryChangeDetail>("querychange", {
          detail: { trigger: nextTrigger, query: nextQuery },
        }),
      );
    }

    if (!next) {
      this.#closePopup();
      return;
    }
    const visible = this.#applyFilter();
    const popup = this.#popup;
    const hasContent =
      visible > 0 ||
      this.filter === "none" ||
      this.#empty !== null ||
      (popup?.querySelector("[role=status]:not([hidden])")?.textContent?.trim().length ?? 0) > 0;
    if (!hasContent) {
      this.#closePopup();
      return;
    }
    if (!this.#open) this.#openPopup();
    else this.#position();
  }

  #visibleOptions(): HTMLElement[] {
    return this.#lists
      .filter((list) => !list.hidden)
      .flatMap((list) =>
        [...list.querySelectorAll<HTMLElement>(OPTION)].filter(
          (option) => !option.hidden && !option.closest("[hidden]"),
        ),
      );
  }

  #applyFilter(): number {
    const lists = this.#lists;
    if (lists.length === 0) return 0;
    const activeTrigger = this.#match?.trigger ?? null;
    const mode = this.filter;
    const rawQuery = this.#match?.query ?? "";
    const query = fold(rawQuery);
    const max = this.limit;
    let shown = 0;

    for (const list of lists) {
      // Multi-trigger static SSR filtering on List and Group parts.
      const listTrigger = list.getAttribute("data-trigger");
      list.hidden = Boolean(listTrigger && activeTrigger && listTrigger !== activeTrigger);

      for (const group of list.querySelectorAll<HTMLElement>("[role=group]")) {
        const groupTrigger = group.getAttribute("data-trigger");
        group.hidden = Boolean(groupTrigger && activeTrigger && groupTrigger !== activeTrigger);
      }

      for (const option of list.querySelectorAll<HTMLElement>(OPTION)) {
        const parentGroup = option.closest<HTMLElement>("[role=group]");
        if (list.hidden || parentGroup?.hidden) {
          option.hidden = true;
          continue;
        }
        if (mode === "none" || query === "") {
          const keep = shown < max;
          option.hidden = !keep;
          if (keep) shown++;
          continue;
        }
        const label = fold(optionLabel(option));
        const keywords = fold(option.dataset.keywords ?? "");
        const value = fold(optionValue(option));
        const stripped =
          activeTrigger && value.startsWith(fold(activeTrigger))
            ? value.slice(fold(activeTrigger).length)
            : value;
        const match =
          mode === "startsWith"
            ? label.startsWith(query) || stripped.startsWith(query) || keywords.startsWith(query)
            : label.includes(query) ||
              value.includes(query) ||
              stripped.includes(query) ||
              keywords.includes(query);
        const keep = match && shown < max;
        option.hidden = !keep;
        if (keep) shown++;
      }

      // Hide any group left with zero visible options.
      for (const group of list.querySelectorAll<HTMLElement>("[role=group]")) {
        if (group.hidden) continue;
        const anyVisible = [...group.querySelectorAll<HTMLElement>(OPTION)].some(
          (opt) => !opt.hidden,
        );
        group.hidden = !anyVisible;
      }
    }

    const activeList = this.#listbox;
    if (activeList?.id && this.control) {
      this.control.setAttribute("aria-controls", activeList.id);
    }

    const empty = this.#empty;
    if (empty) empty.hidden = shown > 0;

    // Keep or update highlight.
    const visible = this.#visibleOptions().filter((opt) => !isDisabled(opt));
    if (this.#highlighted && visible.includes(this.#highlighted)) {
      // Keep current highlight.
    } else if (this.autoHighlight && visible.length > 0) {
      this.#setHighlight(visible[0]!);
    } else {
      this.#setHighlight(null);
    }

    return shown;
  }

  #setHighlight(option: HTMLElement | null): void {
    if (this.#highlighted === option) return;
    if (this.#highlighted) this.#highlighted.removeAttribute("data-highlighted");
    this.#highlighted = option;
    const control = this.control;
    if (option) {
      option.setAttribute("data-highlighted", "");
      if (option.id && control) control.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView?.({ block: "nearest" });
    } else {
      control?.removeAttribute("aria-activedescendant");
    }
  }

  #moveHighlight(delta: number): void {
    const options = this.#visibleOptions().filter((opt) => !isDisabled(opt));
    if (options.length === 0) {
      this.#setHighlight(null);
      return;
    }
    const index = this.#highlighted ? options.indexOf(this.#highlighted) : -1;
    const next =
      index === -1
        ? delta > 0
          ? 0
          : options.length - 1
        : (index + delta + options.length) % options.length;
    this.#setHighlight(options[next]!);
  }

  #openPopup(): void {
    const popup = this.#popup;
    const control = this.control;
    if (!popup || !control || this.#open) return;
    this.#open = true;
    if (typeof popup.showPopover === "function" && !popup.matches(":popover-open")) {
      popup.showPopover();
    }
    this.#position();
    this.#syncAria();
    window.addEventListener("resize", this.#onViewportChange);
    document.addEventListener("scroll", this.#onViewportChange, true);
    this.#release = openLayer({
      popup,
      contains: (node) => this.contains(node) || popup.contains(node) || control.contains(node),
      dismiss: () => {
        if (this.#match) {
          this.#suppressedKey = `${this.#match.trigger}:${this.#match.start}:${this.#match.query}`;
        }
        this.#closePopup();
      },
    });
    this.dispatchEvent(
      new CustomEvent<InlineAutocompleteOpenChangeDetail>("openchange", {
        detail: { open: true },
      }),
    );
  }

  #closePopup(): void {
    const popup = this.#popup;
    if (!this.#open) {
      this.#setHighlight(null);
      return;
    }
    this.#open = false;
    this.#setHighlight(null);
    window.removeEventListener("resize", this.#onViewportChange);
    document.removeEventListener("scroll", this.#onViewportChange, true);
    this.#release?.();
    this.#release = undefined;
    popup?.removeAttribute("data-anchor-hidden");
    if (popup && typeof popup.hidePopover === "function" && popup.matches(":popover-open")) {
      popup.hidePopover();
    }
    this.#syncAria();
    this.dispatchEvent(
      new CustomEvent<InlineAutocompleteOpenChangeDetail>("openchange", {
        detail: { open: false },
      }),
    );
  }

  #position(): void {
    const popup = this.#popup;
    const control = this.control;
    if (!popup || !control || !this.#open) return;
    const caretIndex = this.#match?.start ?? control.selectionStart ?? control.value.length;
    const rect = measureCaretRect(control, caretIndex);
    place(popup, { getBoundingClientRect: () => rect } as unknown as Element);
  }

  #syncAria(): void {
    const control = this.control;
    if (!control) return;
    const activeList = this.#listbox;
    if (activeList?.id) control.setAttribute("aria-controls", activeList.id);
    if (control.localName === "input") control.setAttribute("aria-expanded", String(this.#open));
    if (!this.#open) control.removeAttribute("aria-activedescendant");
  }

  #selectOption(option: HTMLElement): void {
    const control = this.control;
    const match = this.#match;
    if (!control || !match || isDisabled(option)) return;
    const value = optionValue(option);
    const label = optionLabel(option);
    const selectEvent = new CustomEvent<InlineAutocompleteItemSelectDetail>("itemselect", {
      cancelable: true,
      detail: {
        value,
        label,
        trigger: match.trigger,
        query: match.query,
        item: option,
      },
    });
    this.dispatchEvent(selectEvent);
    if (!selectEvent.defaultPrevented) {
      const after = control.value.slice(match.end);
      const trailing = this.insertSpace && !/^\s/.test(after) ? " " : "";
      replaceRangeUndoSafe(control, match.start, match.end, `${value}${trailing}`);
    }
    this.#suppressedKey = null;
    this.#setMatch(null);
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (event.target !== this.control || composing(event) || this.#composing) return;
    if (!this.#open) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.#moveHighlight(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.#moveHighlight(-1);
        break;
      case "Enter":
        if (this.#highlighted) {
          event.preventDefault();
          this.#selectOption(this.#highlighted);
        }
        break;
      case "Tab":
        if (this.#highlighted) {
          event.preventDefault();
          this.#selectOption(this.#highlighted);
        } else {
          this.#closePopup();
        }
        break;
      case "Escape":
        // Let the shared layer dismiss handler close only this popup without touching text.
        if (this.#match) {
          this.#suppressedKey = `${this.#match.trigger}:${this.#match.start}:${this.#match.query}`;
        }
        break;
    }
  }

  #onClick(event: MouseEvent): void {
    const option = (event.target as Element).closest?.<HTMLElement>(OPTION);
    if (option && this.#listbox?.contains(option) && !isDisabled(option)) {
      this.#selectOption(option);
      return;
    }
    if (event.target === this.control && !this.#composing) {
      this.#syncFromControl();
    }
  }

  #onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.#popup?.contains(next))) return;
    this.#closePopup();
  }

  #onPointerDown(event: PointerEvent): void {
    const popup = this.#popup;
    if (popup?.contains(event.target as Node)) {
      // Keep focus and caret selection in the input/textarea while clicking an option.
      event.preventDefault();
    }
  }

  #onPointerMove(event: PointerEvent): void {
    if (!this.#open || !moved(this, event)) return;
    const option = (event.target as Element).closest?.<HTMLElement>(OPTION);
    if (option && this.#listbox?.contains(option) && !isDisabled(option)) {
      this.#setHighlight(option);
    }
  }

  #onPointerOut(event: PointerEvent): void {
    if (!this.#open || this.keepHighlight) return;
    const list = this.#listbox;
    if (!list) return;
    const related = event.relatedTarget as Node | null;
    if (related && list.contains(related)) return;
    this.#setHighlight(null);
  }
}

if (typeof customElements !== "undefined" && !customElements.get("lu-inline-autocomplete")) {
  customElements.define("lu-inline-autocomplete", InlineAutocompleteElement);
}
