// Combobox's client script (decision-62, shipped through the client-script import of decision-63):
// it defines `<lu-combobox>`, the light-DOM, form-associated element that Combobox.Root renders. A
// combobox has no native equivalent (`<datalist>` cannot be styled or grouped, and customizable
// select cannot filter: doc-9 section 6), so the element owns the behaviour, after the APG
// combobox pattern with a listbox popup, list autocomplete and manual selection, and Base UI:
//
// - The parts are found through their ARIA wiring: the `input[role=combobox]`, the listbox its
//   `aria-controls` names, the popover around the listbox (the listbox itself, or `Combobox.Popup`),
//   the `[role=option]`s with `data-value`. Buttons act through invoker commands to the element
//   (`command="--toggle"`, `"--clear"`), and the chips and empty state by their ids (`<id>-chips`,
//   `<id>-empty`).
// - Value and label: `value` is the selected option's `data-value` (an array with `multiple`), the
//   input shows its label (`data-label` or its text). Typing filters the options (contains, or
//   `filter="startsWith"`; `filter="none"` leaves it to the page) and never commits: only choosing an
//   option does, and fires `change`, like a native control (the inner input's own `change` stays
//   inside). Closing without a choice puts the label back; emptying the input clears the choice.
// - Form: the element submits `value` under its `name` through ElementInternals (every value its own
//   entry with `multiple`), is `required` until it has a value, resets with its form and follows a
//   disabled fieldset.
// - Focus stays in the input: options are highlighted through `aria-activedescendant` and
//   `data-highlighted`, and presses in the popup keep focus where it is.
// - Chips (`multiple`): the arrow toward them at the input's start moves into them, the arrows move
//   between them and back to the input, and Backspace or Delete removes the focused one (TASK-461).
// - The popup is a manual popover dismissed by the shared layer model (../layer/layer.ts): an
//   outside press with the main button, a close request, Tab, Escape (which then stops there, so a
//   parent dialog stays open), or focus moving elsewhere. It is placed by anchor positioning, or by
//   ../placement/place.ts where that is missing.
//
// With `free` (Autocomplete, TASK-377), the input's text is the value, after the APG combobox with
// list autocomplete and Base UI's Autocomplete: the input itself has the name and submits the text,
// typing never has to match an option, and choosing one puts its value in the input (firing
// `input` and `change` on it). The popup opens as one types (on a click only with
// `open-on-input-click`) and closes when the text is emptied. With `inline`, the arrow keys show
// the highlighted option's text in the input until Escape puts the typed text back. More of Base
// UI's Autocomplete (TASK-410): `auto-highlight` highlights the first match as one types (Enter
// then chooses it); without `keep-highlight`, the pointer leaving the list takes the highlight it
// gave away; `submit-on-item-click` submits the form when a click chooses an option.
//
// `limit` shows at most that many matching options (any mode).
//
// Listeners are delegated and options are queried when an event needs them, so Lumiose may add,
// remove or rerender options at any time; a mutation observer gives new options the selection and
// the current search, and opens the popup when results arrive while the user types (async
// options). It must not import `lumiose`: server-rendered pages load it without the runtime.

import { removeLabel } from "../locale/labels.ts";
import { moved, openLayer } from "../layer/layer.ts";
import { anchoring, place } from "../placement/place.ts";
import type { VirtualOptionController } from "../virtualizer/option-list-context.ts";

/** Submits `form` as its submit button would. Through the prototype: a control named
 * `requestSubmit` shadows the form's own (DOM clobbering, TASK-473 L9). */
const submit = (form: HTMLFormElement) => HTMLFormElement.prototype.requestSubmit.call(form);

const OPTION = "[role=option], [role=gridcell]";

export interface ComboboxOpenChangeDetail {
  open: boolean;
}

/** How typing filters the options. */
export type ComboboxFilter = "contains" | "startsWith" | "none";

/** Invoker commands (Chrome 135, Firefox 144, Safari 26.2); elsewhere clicks stand in. */
const invokers =
  typeof HTMLButtonElement !== "undefined" && "command" in HTMLButtonElement.prototype;

/** The events the element listens to on itself. */
const EVENTS = [
  "input",
  "compositionend",
  "keydown",
  "click",
  "pointerdown",
  "pointermove",
  "pointerout",
  "focusout",
  "change",
  "command",
  "invalid",
];

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

const disabled = (option: Element) => option.getAttribute("aria-disabled") === "true";

/** The text an option shows in the input and matches when typing. */
export const optionLabel = (option: HTMLElement) =>
  (option.dataset.label ?? option.textContent ?? "").trim();

/** Scrolls `option` into view inside `scroller` without moving the outer page. */
function scrollOptionIntoView(
  scroller: HTMLElement | null,
  option: HTMLElement,
  align: "nearest" | "center" = "nearest",
): void {
  if (!scroller) return;
  const sRect = scroller.getBoundingClientRect();
  const oRect = option.getBoundingClientRect();
  if (sRect.height <= 0 || oRect.height <= 0) {
    option.scrollIntoView?.({ block: align });
    return;
  }
  const top = oRect.top - sRect.top + scroller.scrollTop;
  const bottom = top + oRect.height;
  if (align === "center") {
    scroller.scrollTop = Math.max(0, top - (sRect.height - oRect.height) / 2);
  } else if (top < scroller.scrollTop) {
    scroller.scrollTop = top;
  } else if (bottom > scroller.scrollTop + sRect.height) {
    scroller.scrollTop = bottom - sRect.height;
  }
}

/** The browser's own "select an item" message, in the page's language. */
let missing: string | undefined;

export class ComboboxElement extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ["name", "required", "multiple", "disabled"];

  #internals = this.attachInternals();
  #values: string[] = [];
  /** The labels of the selected values: options may go away (async options) while selected. */
  #labels = new Map<string, string>();
  /** The selection the form resets to. */
  #defaults: string[] | undefined;
  /** Stops dismissing the popup (../layer/layer.ts). */
  #release: (() => void) | undefined;
  /** Whether a disabled fieldset around the element disables it. */
  #fieldsetDisabled = false;
  #observer: MutationObserver | undefined;
  /** With `free`: the text as typed, which inline completion and Escape go back to. */
  #typed = "";
  /** The highlight came from the pointer (it goes when the pointer leaves the list). */
  #pointed = false;
  /** With `free`: an `input` event the element fires itself, which is no typing. */
  #echo = false;
  /** When the popup last closed: an outside invoker's toggle right after keeps it shut. */
  #dismissed = Number.NEGATIVE_INFINITY;
  /** Optional resolver for selected labels when options are unmounted (virtualized lists). */
  #itemToStringLabel: ((value: string) => string | undefined) | undefined;
  /** Pending frame handle for syncing highlight after a virtualized scroll/mount. */
  #syncFrame = 0;

  /** Optional label resolver used when a selected value's option is not in the DOM. */
  get itemToStringLabel(): ((value: string) => string | undefined) | undefined {
    return this.#itemToStringLabel;
  }

  set itemToStringLabel(fn: ((value: string) => string | undefined) | undefined) {
    if (this.#itemToStringLabel === fn) return;
    this.#itemToStringLabel = fn;
    if (fn) {
      for (const value of this.#values) {
        if (!this.#labels.has(value)) {
          const resolved = fn(value);
          if (resolved !== undefined) this.#labels.set(value, resolved);
        }
      }
      if (!this.open && this.input?.value === this.input?.defaultValue) this.#showLabel();
      this.#renderChips();
    }
  }

  /** Virtualized option controller attached by VirtualList / VirtualGrid, when present. */
  #virtual(): VirtualOptionController | undefined {
    const list = this.listbox as (HTMLElement & { luVirtual?: VirtualOptionController }) | null;
    return list?.hasAttribute("data-virtual") ? list.luVirtual : undefined;
  }

  /** Whether the input's text is the value (Autocomplete). */
  get #free(): boolean {
    return this.hasAttribute("free");
  }

  /** The text field, `input[role=combobox]`. */
  get input(): HTMLInputElement | null {
    return this.querySelector<HTMLInputElement>("input[role=combobox]");
  }

  /** The listbox of options, named by the input's `aria-controls`. */
  get listbox(): HTMLElement | null {
    const id = this.input?.getAttribute("aria-controls");
    return id ? this.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`) : null;
  }

  /** The popover that shows the listbox: the listbox itself, or a popup around it. */
  get popup(): HTMLElement | null {
    const popup = this.listbox?.closest<HTMLElement>("[popover]");
    return popup && this.contains(popup) ? popup : null;
  }

  /** Whether several options can be selected; reflects the `multiple` attribute. */
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }

  set multiple(on: boolean) {
    this.toggleAttribute("multiple", on);
  }

  /** Whether the form needs a value; reflects the `required` attribute. */
  get required(): boolean {
    return this.hasAttribute("required");
  }

  set required(on: boolean) {
    this.toggleAttribute("required", on);
  }

  /** Whether the combobox is disabled; reflects the `disabled` attribute. */
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(on: boolean) {
    this.toggleAttribute("disabled", on);
  }

  /**
   * The selected option's value, `""` when none is; with `multiple`, the selected values; with
   * `free`, the input's text. Setting it updates the value without a `change` event.
   */
  get value(): string | string[] {
    if (this.#free) return this.input?.value ?? "";
    return this.multiple ? [...this.#values] : (this.#values[0] ?? "");
  }

  set value(next: string | readonly string[] | null | undefined) {
    if (this.#free) {
      const text = next == null ? "" : Array.isArray(next) ? (next[0] ?? "") : String(next);
      const input = this.input;
      this.#typed = text;
      if (input && input.value !== text) input.value = text;
      this.#filter(text);
      this.#highlight(undefined);
      this.#showClear();
      if (this.open && !this.#showable()) this.#close(false);
      return;
    }
    const values = next == null ? [] : typeof next === "string" ? (next ? [next] : []) : [...next];
    this.#set(this.multiple ? values : values.slice(0, 1), false);
  }

  /** Whether the popup is open. Setting it opens or closes the popup. */
  get open(): boolean {
    return this.popup?.matches(":popover-open") ?? false;
  }

  set open(value: boolean | undefined) {
    if (typeof value !== "boolean" || value === this.open) return;
    if (value) this.#show("selected");
    else this.#close();
  }

  /** The name the value is submitted under; reflects the `name` attribute. */
  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(name: string) {
    this.setAttribute("name", name);
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  get validity(): ValidityState {
    return this.#internals.validity;
  }

  get validationMessage(): string {
    return this.#internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  connectedCallback(): void {
    for (const type of EVENTS) this.addEventListener(type, this);
    // `toggle` does not bubble: a capturing listener on the element still sees it.
    this.addEventListener("toggle", this, true);
    this.#observer ??= new MutationObserver((records) => this.#onMutation(records));
    this.#observer.observe(this, { childList: true, subtree: true });
    if (this.#defaults) return;
    // Wait for the parser to finish adding the server's fallback controls.
    const settle = () => {
      if (this.#defaults) return;
      // Text typed before the script ran is the user's: kept, not the selection's label (M24).
      const input = this.input;
      const typed = input && input.value !== input.defaultValue ? input.value : undefined;
      if (this.#free) this.#typed = this.input?.value ?? "";
      this.#set(this.#serverDefaults(), false, typed === undefined);
      if (typed !== undefined && !this.#free) this.#filter(typed);
    };
    // A server fallback follows all the parts, so we can take over submission immediately.
    if (this.querySelector(":scope > input[data-selection]")) settle();
    else if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", settle, { once: true });
    } else queueMicrotask(settle);
  }

  disconnectedCallback(): void {
    for (const type of EVENTS) this.removeEventListener(type, this);
    this.removeEventListener("toggle", this, true);
    this.#observer?.disconnect();
    cancelAnimationFrame(this.#syncFrame);
    this.#syncFrame = 0;
    this.#follow(false);
    this.#release?.();
    this.#release = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (name === "disabled" && this.disabled) this.#close();
    if (this.#defaults) this.#sync();
  }

  formResetCallback(): void {
    // A reset takes back the submit attempt's verdict; in a field, Field's script does (L32).
    if (!this.closest("lu-field")) this.input?.removeAttribute("aria-invalid");
    if (this.#free) {
      // The input resets itself, after the element.
      queueMicrotask(() => this.#showClear());
      return;
    }
    if (!this.#defaults) return;
    this.#set(this.#defaults, false);
    // The input resets after the element, to its own default: put the label back after it.
    queueMicrotask(() => this.#showLabel());
  }

  formDisabledCallback(off: boolean): void {
    this.#fieldsetDisabled = off;
    if (off) this.#close();
  }

  /**
   * The server's selection in submission order, or the selected options on a client mount. Read once,
   * before a restored state changes the options (TASK-460).
   */
  #serverDefaults(): string[] {
    if (!this.#defaults) {
      const fallback = [
        ...this.querySelectorAll<HTMLInputElement>(":scope > input[data-selection]"),
      ];
      if (fallback.length) {
        this.#defaults = fallback.map((input) => {
          input.remove();
          if (input.dataset.label !== undefined) this.#labels.set(input.value, input.dataset.label);
          return input.value;
        });
        return this.#defaults;
      }
      const selected = this.#options().filter((o) => o.getAttribute("aria-selected") === "true");
      for (const option of selected) {
        this.#labels.set(option.dataset.value ?? "", optionLabel(option));
      }
      const values = selected.map((option) => option.dataset.value ?? "");
      this.#defaults = this.multiple ? values : values.slice(0, 1);
    }
    return this.#defaults;
  }

  formStateRestoreCallback(state: string | FormData | null): void {
    if (this.#free) return;
    // A back navigation restores the user's choice, which must not become the reset default: the
    // server's selection is read first, and the element's start then leaves the choice as it is.
    this.#serverDefaults();
    const values =
      state instanceof FormData
        ? state.getAll(this.name).map(String)
        : typeof state === "string" && state
          ? [state]
          : [];
    this.#set(values, false);
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "input":
        if (event.target === this.input) this.#onInput(event as InputEvent);
        return;
      case "compositionend":
        // The committed text is the search: an IME composition filtered nothing (TASK-438, M21).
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
      case "pointerout": {
        // With `free`, the pointer leaving the list takes away the highlight it gave.
        const list = this.listbox;
        const to = (event as PointerEvent).relatedTarget as Node | null;
        if (!this.#free || !this.#pointed || this.hasAttribute("keep-highlight")) return;
        if (list?.contains(event.target as Node) && !list.contains(to)) {
          this.#pointed = false;
          this.#highlight(undefined);
        }
        return;
      }
      case "focusout": {
        // With `free`, leaving the input accepts an inline completion.
        const input = this.input;
        if (this.#free && input && event.target === input && input.value !== this.#typed) {
          this.#complete(input.value, false);
        }
        // Focus moving to something else on the page (Tab, a click on a field) closes the popup.
        // Focus going nowhere (a click on the page, another window) leaves it to the outside-press
        // rules: a right-click outside keeps it open.
        const to = (event as FocusEvent).relatedTarget as Node | null;
        if (to && !this.contains(to)) this.#close();
        // Text typed after the popup closed itself (nothing matched) is no choice: the label of
        // the selection comes back when focus leaves (TASK-438, M19).
        else if (!to && event.target === input && !this.open) this.#showLabel();
        return;
      }
      case "change":
        // The inner input's `change` reports typed text, not a choice: it stays inside (with
        // `free`, the text is the value: it goes on).
        if (event.target !== this && !this.#free) event.stopPropagation();
        return;
      case "command": {
        const { command, source } = event as Event & { command: string; source?: Element | null };
        return this.#onCommand(command, source ?? null);
      }
      case "invalid":
        this.input?.setAttribute("aria-invalid", "true");
        return;
      case "toggle":
        return this.#onToggle(event as ToggleEvent);
      case "scroll":
      case "resize":
        return this.#place();
    }
  }

  // Parts -------------------------------------------------------------------------------------

  #options(): HTMLElement[] {
    return [...(this.listbox?.querySelectorAll<HTMLElement>(OPTION) ?? [])];
  }

  /** The options the arrow keys reach: shown and enabled. */
  #reachable(): HTMLElement[] {
    return this.#options().filter((option) => !option.hidden && !disabled(option));
  }

  #part(suffix: string): HTMLElement | null {
    return this.id ? document.getElementById(`${this.id}-${suffix}`) : null;
  }

  #highlighted(): HTMLElement | null {
    const id = this.input?.getAttribute("aria-activedescendant");
    return id ? this.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`) : null;
  }

  #disabled(): boolean {
    return this.disabled || this.#fieldsetDisabled || !!this.input?.disabled;
  }

  #readOnly(): boolean {
    return !!this.input?.readOnly;
  }

  // State -------------------------------------------------------------------------------------

  /** Selects `values`, reporting a change with `change` when `report` and they differ. */
  #set(values: string[], report: boolean, showLabel = true): void {
    const before = this.#values;
    this.#values = [...new Set(values)];
    for (const option of this.#options()) {
      if (this.#values.includes(option.dataset.value ?? "")) {
        this.#labels.set(option.dataset.value ?? "", optionLabel(option));
      }
    }
    if (this.#itemToStringLabel) {
      for (const value of this.#values) {
        if (!this.#labels.has(value)) {
          const resolved = this.#itemToStringLabel(value);
          if (resolved !== undefined) this.#labels.set(value, resolved);
        }
      }
    }
    for (const key of this.#labels.keys())
      if (!this.#values.includes(key) && !this.#defaults?.includes(key)) this.#labels.delete(key);
    this.#sync();
    if (showLabel && !this.open) this.#showLabel();
    const changed =
      before.length !== this.#values.length || before.some((v, i) => v !== this.#values[i]);
    if (report && changed) {
      this.input?.removeAttribute("aria-invalid");
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  /** Writes the selection to the options, the chips, the clear buttons and the form. */
  #sync(): void {
    if (this.#free) {
      // The input is the form control: the element submits nothing and is always valid.
      this.#internals.setFormValue(null);
      this.#internals.setValidity({});
      this.#showClear();
      return;
    }
    for (const option of this.#options()) {
      option.setAttribute(
        "aria-selected",
        String(this.#values.includes(option.dataset.value ?? "")),
      );
    }
    this.#renderChips();
    this.#showClear();
    const name = this.name;
    if (this.multiple) {
      if (name) {
        const data = new FormData();
        for (const value of this.#values) data.append(name, value);
        this.#internals.setFormValue(data);
      } else this.#internals.setFormValue(null);
    } else this.#internals.setFormValue(this.#values[0] ?? "");
    // The input, which has the role, follows the element's `required` (TASK-431).
    const input = this.input;
    if (input && this.required) input.setAttribute("aria-required", "true");
    else input?.removeAttribute("aria-required");
    if (this.hasAttribute("required") && this.#values.length === 0) {
      missing ??= Object.assign(document.createElement("select"), {
        required: true,
      }).validationMessage;
      this.#internals.setValidity({ valueMissing: true }, missing, this.input ?? undefined);
    } else this.#internals.setValidity({});
  }

  /** The input shows the selected option's label (single), or nothing (multiple). */
  #showLabel(): void {
    const input = this.input;
    if (!input || this.#free) {
      this.#showClear();
      return;
    }
    const text = this.multiple
      ? ""
      : (this.#labels.get(this.#values[0] ?? "") ??
        (this.#values[0] ? this.#itemToStringLabel?.(this.#values[0]) : undefined) ??
        "");
    if (input.value !== text) input.value = text;
    this.#showClear();
  }

  /** Clear buttons show while there is something to clear. */
  #showClear(): void {
    const empty = this.#values.length === 0 && !this.input?.value;
    for (const button of this.querySelectorAll<HTMLElement>("[command='--clear']")) {
      button.hidden = empty;
    }
  }

  /** One chip per selected value, in the chips list (`multiple`). */
  #renderChips(): void {
    const list = this.#part("chips");
    if (!list) return;
    const rendered = [...list.children] as HTMLElement[];
    if (
      rendered.length === this.#values.length &&
      rendered.every(
        (chip, i) => chip.dataset.value === this.#values[i] && !chip.hasAttribute("aria-label"),
      )
    ) {
      return;
    }
    const remove =
      list.dataset.removeLabel ??
      removeLabel(list.getAttribute("lang") ?? this.getAttribute("lang") ?? undefined);
    list.replaceChildren(
      ...this.#values.map((value) => {
        const label = this.#labels.get(value) ?? this.#itemToStringLabel?.(value) ?? value;
        const chip = document.createElement("span");
        chip.setAttribute("role", "listitem");
        chip.dataset.value = value;
        // The keys reach it from the input (TASK-461).
        chip.tabIndex = -1;
        const button = document.createElement("button");
        Object.assign(button, { type: "button", tabIndex: -1, textContent: "×", value });
        button.setAttribute("aria-label", `${remove} ${label}`);
        chip.append(label, button);
        return chip;
      }),
    );
  }

  // Filtering ---------------------------------------------------------------------------------

  /** Shows the options that match `query` (all of them for `""`) and the empty state if none do. */
  #filter(query: string): void {
    const mode = (this.getAttribute("filter") ?? "contains") as ComboboxFilter;
    // Fast path for virtualized lists filtered externally: avoid scanning mounted rows.
    if (this.#virtual() && mode === "none") return;
    const folded = fold(query.trim());
    const limit = Number.parseInt(this.getAttribute("limit") ?? "", 10);
    let shown = 0;
    for (const option of this.#options()) {
      if (mode === "none" || folded === "") option.hidden = false;
      else {
        const label = fold(optionLabel(option));
        option.hidden = !(mode === "startsWith"
          ? label.startsWith(folded)
          : label.includes(folded));
      }
      // Past the limit, a match waits for a narrower search.
      if (!option.hidden && limit >= 0 && ++shown > limit) option.hidden = true;
    }
    // A group with nothing left to show goes too.
    for (const group of this.listbox?.querySelectorAll<HTMLElement>("[role=group]") ?? []) {
      group.hidden = ![...group.querySelectorAll<HTMLElement>(OPTION)].some((o) => !o.hidden);
    }
    const empty = this.#part("empty");
    if (empty) empty.hidden = this.#options().some((option) => !option.hidden);
  }

  /** Whether the popup has anything to show: an option, the empty state, or a Status's message. */
  #showable(): boolean {
    const virtual = this.#virtual();
    if (virtual && virtual.count() > 0) return true;
    return (
      this.#options().some((option) => !option.hidden) ||
      this.#part("empty") !== null ||
      // A Status in the popup (async options: "Loading…") shows while there is none (M22).
      [...(this.popup?.querySelectorAll<HTMLElement>("[role=status]") ?? [])].some(
        (status) => status.id !== `${this.id}-empty` && status.textContent?.trim() !== "",
      )
    );
  }

  // Opening and closing -----------------------------------------------------------------------

  /**
   * Opens the popup with every option, scrolling to the selected one. `highlight` also highlights
   * it, or without a selection the option at `edge`. `"selected"` highlights only a selection: as
   * in Base UI, only the arrow keys move the highlight to an edge when opening.
   */
  #show(highlight: boolean | "selected", edge: "first" | "last" = "first"): void {
    if (this.#disabled() || this.#readOnly()) return;
    const input = this.input;
    // The label of the selection is not a search: show every option. A free text is one.
    if (this.#free) this.#filter(this.#typed);
    else if (
      !input ||
      input.value === "" ||
      input.value === this.#labels.get(this.#values[0] ?? "")
    ) {
      this.#filter("");
    }
    this.#open();
    if (!this.open) return;
    const virtual = this.#virtual();
    if (virtual) {
      const count = virtual.count();
      const selected = this.#selectedVirtualIndex(virtual);
      if (highlight === "selected" && selected < 0) return;
      if (highlight) {
        if (count > 0) {
          this.#highlightVirtual(
            selected >= 0 ? selected : edge === "first" ? 0 : count - 1,
            true,
            selected >= 0 ? "center" : "auto",
          );
        }
      } else if (selected >= 0) {
        virtual.scrollToIndex(selected, "center");
      }
      return;
    }
    if (!highlight) {
      const selected = this.#options().find(
        (o) => !o.hidden && this.#values.includes(o.dataset.value ?? ""),
      );
      if (selected) scrollOptionIntoView(this.listbox, selected, "center");
      return;
    }
    const reachable = this.#reachable();
    const selected = reachable.find((o) => this.#values.includes(o.dataset.value ?? ""));
    if (highlight === "selected" && !selected) return;
    this.#highlight(
      selected ?? (edge === "first" ? reachable[0] : reachable.at(-1)),
      selected ? "center" : "nearest",
    );
  }

  /** Logical index of the first selected value in a virtualized list/grid, or `-1`. */
  #selectedVirtualIndex(virtual: VirtualOptionController): number {
    if (this.#free || this.#values.length === 0) return -1;
    for (const val of this.#values) {
      const idx = virtual.indexOfValue?.(val) ?? -1;
      if (idx >= 0) return idx;
    }
    const mounted = this.#options().find(
      (o) => !o.hidden && this.#values.includes(o.dataset.value ?? ""),
    );
    const attr = mounted?.getAttribute("data-index");
    return attr != null ? Number(attr) : -1;
  }

  #open(): void {
    const popup = this.popup;
    const input = this.input;
    if (!popup || !input || this.open || !this.#showable()) return;
    // `source` makes the input the popover's invoker: focus order and nesting follow it.
    (popup.showPopover as (options?: { source?: HTMLElement }) => void)({ source: input });
    this.#place();
    this.#follow(true);
    this.#release?.();
    this.#release = openLayer({
      popup,
      contains: (node) => this.contains(node),
      dismiss: () => this.#close(),
    });
    // Now, not on `toggle` a task later: `aria-activedescendant` may follow at once (L32).
    this.#expanded(true);
  }

  /** `aria-expanded` on the input and on the Trigger buttons (TASK-454, L32). */
  #expanded(open: boolean): void {
    this.input?.setAttribute("aria-expanded", String(open));
    for (const button of this.querySelectorAll<HTMLElement>("[command='--toggle']")) {
      button.setAttribute("aria-expanded", String(open));
    }
  }

  /** Closes the popup; `restore` puts the selection's label back in the input. */
  #close(restore = true): void {
    this.#virtual()?.setActive(-1);
    this.#highlight(undefined);
    this.#release?.();
    this.#release = undefined;
    if (this.open) {
      this.popup!.hidePopover();
      this.#dismissed = performance.now();
    }
    this.#expanded(false);
    if (restore) this.#showLabel();
  }

  #onToggle(event: ToggleEvent): void {
    if (event.target !== this.popup) return;
    const open = event.newState === "open";
    this.#expanded(open);
    if (!open) {
      this.#follow(false);
      this.#release?.();
      this.#release = undefined;
      this.#virtual()?.setActive(-1);
      this.#highlight(undefined);
    }
    this.dispatchEvent(
      new CustomEvent<ComboboxOpenChangeDetail>("openchange", { detail: { open } }),
    );
  }

  /** While open without anchor positioning, the popup follows the input on scroll and resize. */
  #follow(on: boolean): void {
    if (anchoring) return;
    const method = on ? "addEventListener" : "removeEventListener";
    for (const type of ["scroll", "resize"]) window[method](type, this, true);
  }

  #place(): void {
    const input = this.input;
    if (!anchoring && input && this.open) place(this.popup!, input);
  }

  // Highlight and choice ----------------------------------------------------------------------

  #highlight(option: HTMLElement | undefined, align: "nearest" | "center" = "nearest"): void {
    const current = this.#highlighted();
    if (current === option) {
      if (option && !option.hasAttribute("data-highlighted")) {
        option.setAttribute("data-highlighted", "");
      }
      return;
    }
    current?.removeAttribute("data-highlighted");
    const input = this.input;
    if (!option) {
      input?.removeAttribute("aria-activedescendant");
      return;
    }
    option.setAttribute("data-highlighted", "");
    input?.setAttribute("aria-activedescendant", option.id);
    if (!this.#virtual()) scrollOptionIntoView(this.listbox, option, align);
  }

  /** Moves the logical active index in a virtualized list/grid and pins/scrolls its row. */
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
    const apply = () => {
      this.#syncFrame = 0;
      const el = virtual.elementAt(clamped);
      if (el) this.#highlight(el);
    };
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
      this.#syncFrame = requestAnimationFrame(apply);
    }
  }

  /**
   * With `inline`: the input shows the highlighted option's text, the part past what was typed
   * selected; back on the input (no option), the typed text.
   */
  #inline(option: HTMLElement | undefined): void {
    const input = this.input;
    if (!input) return;
    const text = option ? (option.dataset.value ?? optionLabel(option)) : this.#typed;
    input.value = text;
    const typed = this.#typed;
    if (option && fold(text).startsWith(fold(typed)))
      input.setSelectionRange(typed.length, text.length);
  }

  /** Chooses `option`: selects it (toggles it with `multiple`). */
  #choose(option: HTMLElement): void {
    if (disabled(option) || this.#readOnly()) return;
    if (this.#free) {
      this.#close(false);
      this.#complete(option.dataset.value ?? optionLabel(option), true);
      return;
    }
    const value = option.dataset.value ?? "";
    this.#labels.set(value, optionLabel(option));
    if (!this.multiple) {
      this.#set([value], true);
      this.#close();
      return;
    }
    const values = this.#values.includes(value)
      ? this.#values.filter((v) => v !== value)
      : [...this.#values, value];
    // The search is done: clear it and show every option again, keeping the highlight.
    if (this.input) this.input.value = "";
    this.#filter("");
    this.#set(values, true);
    this.#highlight(option);
  }

  #remove(value: string): void {
    if (this.#readOnly()) return;
    this.#set(
      this.#values.filter((v) => v !== value),
      true,
    );
  }

  // Events ------------------------------------------------------------------------------------

  /** With `free`: puts `text` in the input, as typing would; `commit` also fires `change`. */
  #complete(text: string, commit: boolean): void {
    const input = this.input;
    if (!input) return;
    input.value = text;
    this.#typed = text;
    this.#echo = true;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    this.#echo = false;
    if (commit) input.dispatchEvent(new Event("change", { bubbles: true }));
    this.#showClear();
  }

  #onInput(event?: InputEvent): void {
    if (this.#readOnly()) return;
    const input = this.input!;
    // An IME composition is no search yet: `compositionend` filters (TASK-438, M21).
    if (event?.isComposing) return;
    // Browser autofill writes an unfocused field, or replaces the text: no popup, no filter; a
    // text that names an option exactly chooses it (TASK-438, M20).
    if (document.activeElement !== input || event?.inputType === "insertReplacementText") {
      this.#autofill();
      return;
    }
    if (this.#free) {
      if (this.#echo) return;
      this.#typed = input.value;
      this.#filter(input.value);
      this.#highlight(undefined);
      this.#showClear();
      // An empty input closes the popup (the arrow keys open it with every option).
      if (input.value !== "" && this.#showable()) {
        this.#open();
        this.#autoHighlight();
      } else this.#close(false);
      return;
    }
    // Clearing the text clears a single selection.
    if (!this.multiple && input.value === "" && this.#values.length > 0) this.#set([], true);
    this.#filter(input.value);
    this.#highlight(undefined);
    this.#showClear();
    if (this.#showable()) this.#open();
    else this.#close(false);
  }

  /** Text the browser autofilled: the option whose label or value it is, else nothing new. */
  #autofill(): void {
    const input = this.input!;
    const text = fold(input.value.trim());
    if (this.#free) {
      this.#typed = input.value;
      this.#showClear();
      return;
    }
    const option = this.#options().find(
      (o) =>
        !disabled(o) && (fold(optionLabel(o)) === text || fold(o.dataset.value ?? "") === text),
    );
    if (option) {
      const value = option.dataset.value ?? "";
      this.#set(this.multiple ? [...this.#values, value] : [value], true);
    }
    this.#close();
  }

  /** Options added or removed (async options): they take the selection and the current search. */
  #onMutation(records: MutationRecord[]): void {
    const listbox = this.listbox;
    // Before the server's selection is read, the parser may still be adding the options.
    if (!this.#defaults || !listbox || !records.some((r) => listbox.contains(r.target))) return;
    const virtual = this.#virtual();
    if (virtual && this.getAttribute("filter") === "none") {
      // Fast path: skip full-DOM #sync() and #filter() during virtualized scroll window churn.
      if (!this.#free) {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node.matches(OPTION)) {
              node.setAttribute(
                "aria-selected",
                String(this.#values.includes((node as HTMLElement).dataset.value ?? "")),
              );
            }
            for (const option of node.querySelectorAll<HTMLElement>(OPTION)) {
              option.setAttribute(
                "aria-selected",
                String(this.#values.includes(option.dataset.value ?? "")),
              );
            }
          }
        }
      }
      const active = virtual.activeIndex();
      if (this.open && active >= 0 && active < virtual.count()) {
        const el = virtual.elementAt(active);
        if (el) this.#highlight(el);
      } else if (this.open && virtual.count() === 0 && !this.#showable()) {
        this.#close(false);
      }
      return;
    }
    this.#sync();
    const input = this.input;
    const label = this.#labels.get(this.#values[0] ?? "");
    const search = this.#free ? this.#typed : input && input.value !== label ? input.value : "";
    this.#filter(search);
    const highlighted = this.#highlighted();
    if (highlighted && (!highlighted.isConnected || highlighted.hidden)) this.#highlight(undefined);
    else if (highlighted && !highlighted.hasAttribute("data-highlighted")) {
      highlighted.setAttribute("data-highlighted", "");
    } else if (!highlighted && input?.hasAttribute("aria-activedescendant")) {
      input.removeAttribute("aria-activedescendant");
    }
    if (this.open && !this.#showable()) this.#close(false);
    else if (
      !this.open &&
      !this.#disabled() &&
      !this.#readOnly() &&
      search &&
      document.activeElement === input &&
      // Hydration replaces comment markers, too. Only arriving results should open the popup.
      records.some(
        (record) =>
          listbox.contains(record.target) &&
          [...record.addedNodes].some((node) => node instanceof Element),
      ) &&
      this.#showable()
    ) {
      this.#open();
    }
    if (this.open && search) this.#autoHighlight();
  }

  /** With `auto-highlight` (free): the first match, while the text is not empty. */
  #autoHighlight(): void {
    if (!this.#free || !this.hasAttribute("auto-highlight") || this.#highlighted()) return;
    this.#pointed = false;
    this.#highlight(this.#reachable()[0]);
  }

  /**
   * The chips' keys (`multiple`, after Base UI, TASK-461): the arrows move between the chips and,
   * past the last, back to the input; Backspace and Delete remove the focused chip's value, and
   * focus goes to the chip before it, else the one in its place, else the input.
   */
  #onChipKey(event: KeyboardEvent): boolean {
    const list = this.#part("chips");
    const chip = (event.target as Element).closest?.<HTMLElement>("[role=listitem]");
    if (!list || !chip || !list.contains(chip) || event.defaultPrevented) return false;
    const chips = () => [...list.querySelectorAll<HTMLElement>(":scope > [role=listitem]")];
    const at = chips().indexOf(chip);
    const rtl = getComputedStyle(list).direction === "rtl";
    if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      chips()[Math.max(at - 1, 0)]?.focus();
    } else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      (chips()[at + 1] ?? this.input)?.focus();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      if (this.#readOnly()) return false;
      this.#remove(chip.dataset.value!);
      const rest = chips();
      (rest[at - 1] ?? rest[at] ?? this.input)?.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (this.#disabled() || this.#readOnly()) return false;
      this.input?.focus();
      const down = event.key === "ArrowDown";
      if (!this.open) this.#show(true, down ? "first" : "last");
      else this.#stepOption(down);
    } else if (event.key === "Enter" || event.key === " ") {
      if (
        this.#disabled() ||
        this.#readOnly() ||
        (event.target as Element).closest("button, [data-non-native-button]")
      ) {
        return false;
      }
      this.input?.focus();
      if (!this.open) {
        this.#show(true);
      } else {
        const option = this.#highlighted();
        if (option) {
          this.#choose(option);
          if (this.hasAttribute("submit-on-item-click") && !disabled(option)) {
            if (this.input?.form) submit(this.input.form);
          }
        } else if (event.key === "Enter") {
          this.#close();
        }
      }
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Printable key: move focus to the input without preventing default so the character types there.
      this.input?.focus();
      return true;
    } else return false;
    event.preventDefault();
    return true;
  }

  /** Moves the highlight one step down or up in the open popup (virtualized or DOM). */
  #stepOption(down: boolean): void {
    const virtual = this.#virtual();
    if (virtual) {
      const count = virtual.count();
      if (count === 0) return;
      const cols = Math.max(1, virtual.columns());
      const current = virtual.activeIndex();
      const next =
        current === -1
          ? down
            ? 0
            : count - 1
          : down
            ? current + cols < count
              ? current + cols
              : 0
            : current - cols >= 0
              ? current - cols
              : count - 1;
      this.#pointed = false;
      this.#highlightVirtual(next);
      if (this.#free && this.hasAttribute("inline")) {
        this.#inline(virtual.elementAt(next) ?? undefined);
      }
      return;
    }
    // From the last option the highlight goes back to the input, then around, as in Base UI.
    const reachable = this.#reachable();
    const index = reachable.indexOf(this.#highlighted()!);
    const next = index === -1 ? (down ? 0 : reachable.length - 1) : index + (down ? 1 : -1);
    this.#pointed = false;
    this.#highlight(reachable[next]);
    if (this.#free && this.hasAttribute("inline")) this.#inline(reachable[next]);
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (this.#onChipKey(event)) return;
    const input = this.input;
    if (!input || event.target !== input || event.isComposing || event.defaultPrevented) return;
    const open = this.open;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        if (!open && this.#readOnly()) return;
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (event.altKey) {
          // Alt+Arrow Down opens without moving the highlight, Alt+Arrow Up closes.
          if (down) this.#show(false);
          else this.#close();
          return;
        }
        if (!open) {
          this.#show(true, down ? "first" : "last");
          return;
        }
        this.#stepOption(down);
        return;
      }
      case "Home":
      case "End": {
        const virtual = this.#virtual();
        if (!open || !virtual) return;
        const count = virtual.count();
        if (count === 0) return;
        event.preventDefault();
        this.#pointed = false;
        this.#highlightVirtual(event.key === "Home" ? 0 : count - 1);
        return;
      }
      case "PageUp":
      case "PageDown": {
        const virtual = this.#virtual();
        if (!open || !virtual) return;
        const count = virtual.count();
        if (count === 0) return;
        event.preventDefault();
        const step = virtual.pageSize() * Math.max(1, virtual.columns());
        const current = virtual.activeIndex() >= 0 ? virtual.activeIndex() : 0;
        this.#pointed = false;
        this.#highlightVirtual(event.key === "PageDown" ? current + step : current - step);
        return;
      }
      case "Enter": {
        // Safari's Enter that commits an IME composition comes after `compositionend`, as key 229:
        // it chooses nothing (TASK-438, M21).
        if (event.keyCode === 229) return;
        const option = this.#highlighted();
        if (open && option) {
          event.preventDefault();
          this.#choose(option);
          // As a click on it does (TASK-454, L32).
          if (this.hasAttribute("submit-on-item-click") && !disabled(option)) {
            if (input.form) submit(input.form);
          }
        } else if (open) {
          this.#close();
        }
        return;
      }
      case " ": {
        const option = this.#highlighted();
        if (!this.#free && open && input.value === "" && option) {
          event.preventDefault();
          this.#choose(option);
          if (this.hasAttribute("submit-on-item-click") && !disabled(option)) {
            if (input.form) submit(input.form);
          }
        }
        return;
      }
      case "Escape":
        if (open) {
          event.preventDefault();
          // An inline completion goes back to the typed text.
          if (this.#free) input.value = this.#typed;
          this.#close();
        } else if (!this.#readOnly() && (input.value !== "" || this.#values.length > 0)) {
          // Closed with a value: Escape clears the text and the selection, as Base UI's, and is
          // consumed, so a parent dialog stays open (user, TASK-465). Empty, the key goes on.
          event.preventDefault();
          this.#clear();
        }
        return;
      case "Tab":
        this.#close();
        return;
      case "ArrowLeft":
      case "ArrowRight": {
        const virtual = this.#virtual();
        if (open && virtual?.mode === "grid") {
          const isLeft = event.key === "ArrowLeft";
          const atEdge = isLeft
            ? input.selectionStart === 0 && input.selectionEnd === 0
            : input.selectionStart === input.value.length &&
              input.selectionEnd === input.value.length;
          if (input.value === "" || atEdge || event.altKey) {
            const count = virtual.count();
            if (count > 0) {
              event.preventDefault();
              const current = virtual.activeIndex() >= 0 ? virtual.activeIndex() : 0;
              this.#pointed = false;
              this.#highlightVirtual(isLeft ? current - 1 : current + 1);
              return;
            }
          }
        }
        // At the start of the input, the arrow toward the chips moves into them (TASK-461).
        const back = getComputedStyle(input).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
        const last = this.#part("chips")?.querySelector<HTMLElement>(
          ":scope > [role=listitem]:last-child",
        );
        if (event.key !== back || event.shiftKey || !last) return;
        if (input.selectionStart !== 0 || input.selectionEnd !== 0) return;
        event.preventDefault();
        last.focus();
        return;
      }
      case "Backspace":
        // With `multiple`, Backspace in an empty input removes the last value.
        if (!this.#readOnly() && this.multiple && input.value === "" && this.#values.length > 0) {
          event.preventDefault();
          this.#remove(this.#values.at(-1)!);
        }
        return;
    }
  }

  #onClick(event: MouseEvent): void {
    const target = event.target as Element;
    const option = target.closest<HTMLElement>(OPTION);
    if (option && this.listbox?.contains(option)) {
      this.#choose(option);
      if (this.hasAttribute("submit-on-item-click") && !disabled(option)) {
        if (this.input?.form) submit(this.input.form);
      }
      return;
    }
    const chip = target.closest<HTMLButtonElement>("button");
    if (chip && this.#part("chips")?.contains(chip)) {
      this.#remove(chip.value);
      this.input?.focus();
      return;
    }
    // A click on the input opens the popup, as in Base UI (an Autocomplete's with
    // `open-on-input-click`).
    if (target === this.input) {
      const opens = !this.#free || this.hasAttribute("open-on-input-click");
      if (!this.open && event.button === 0 && opens) this.#show(!this.#free && "selected");
      return;
    }
    // Invoker commands where the browser lacks them.
    const invoker = target.closest<HTMLButtonElement>("[command^='--']");
    if (!invokers && invoker && this.contains(invoker)) {
      this.#onCommand(invoker.getAttribute("command")!);
    }
  }

  #onCommand(command: string, source: Element | null = null): void {
    if (this.#disabled() || this.#readOnly()) return;
    if (command === "--toggle") {
      // A press on an invoker outside the element closed the popup (focus left it, or an outside
      // press): its command, a moment later, is that same close, not a reopening (TASK-454, L32).
      const outside = source !== null && !this.contains(source);
      if (outside && !this.open && performance.now() - this.#dismissed < 400) return;
      if (this.open) this.#close();
      else this.#show("selected");
      this.input?.focus();
    } else if (command === "--clear") {
      this.#clear();
      this.input?.focus();
    }
  }

  /** Empties the text and the selection, as the user would: `input` and `change` (Clear, Escape). */
  #clear(): void {
    if (this.#readOnly()) return;
    if (this.#free) this.#complete("", true);
    else if (this.input) this.input.value = "";
    this.#filter("");
    this.#set([], true);
    this.#close(false);
  }

  #onPress(event: PointerEvent): void {
    const target = event.target as Element;
    // Presses in the popup and on the buttons keep focus in the input.
    if (
      target !== this.input &&
      (this.popup?.contains(target) || target.closest("button, [data-non-native-button]"))
    ) {
      event.preventDefault();
    }
  }

  #onPointerMove(event: PointerEvent): void {
    // Keyboard scrolling under a resting pointer moves nothing (../layer/layer.ts).
    if (!moved(this, event)) return;
    const option = (event.target as Element).closest?.<HTMLElement>(OPTION);
    if (option && this.listbox?.contains(option) && !disabled(option) && !option.hidden) {
      this.#pointed = true;
      this.#highlight(option);
    }
  }
}

if (!customElements.get("lu-combobox")) {
  // Chromium identifies a form by its first named inputs when upgrading its controls. Leave
  // fallback names out of that lookup, just as on the page the user navigated away from.
  for (const input of document.querySelectorAll("lu-combobox > input[data-selection]")) {
    input.removeAttribute("name");
  }
  customElements.define("lu-combobox", ComboboxElement);
}
