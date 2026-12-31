// Editable's client script (decision-62, decision-63, decision-92, TASK-648): upgrades
// `<lu-editable>` to switch between resting preview mode and active editing mode for both
// `<input>` and `<textarea>` controls. Handles click/dblclick/focus/none activation plus
// unconditional keyboard Enter/Space activation on `Preview` (WCAG 2.1.1), IME-safe Enter /
// Cmd+Enter / Ctrl+Enter commits, Escape isolation inside `<dialog>`, pointerdown-guarded blur
// submission (preventing macOS Safari/Firefox Cancel/Submit races), `autoResize` fallback when
// `field-sizing: content` is unsupported, localized button labels, form reset, and Field/fieldset
// disabled/readonly/invalid syncing. It must not import `lumiose`: server-rendered pages load it
// without the runtime.
import { editableLabels } from "../locale/labels.ts";

const TAG = "lu-editable";

/** How `Editable.Preview` enters edit mode. */
export type EditableActivationMode = "click" | "dblclick" | "focus" | "none";

/** How an active edit is committed. */
export type EditableSubmitMode = "both" | "enter" | "blur" | "none";

/** Detail of `<lu-editable>`'s `editingchange` event. */
export interface EditableEditingChangeDetail {
  /** Whether the control is currently in edit mode. */
  editing: boolean;
}

/** Detail of `<lu-editable>`'s `valuecommitted` and `valuerevert` events. */
export interface EditableValueEventDetail {
  /** The committed or reverted text value. */
  value: string;
}

const px = (value: string) => Number.parseFloat(value) || 0;

/** Whether the browser supports CSS `field-sizing: content`. */
export function supportsFieldSizing(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("field-sizing", "content")
  );
}

/**
 * Resizes an `Editable.Textarea` or `Editable.Input` with `data-auto-resize` when CSS
 * `field-sizing: content` is unavailable.
 */
export function resizeEditableControl(control: HTMLInputElement | HTMLTextAreaElement): void {
  if (control instanceof HTMLTextAreaElement) {
    const style = getComputedStyle(control);
    const border =
      style.boxSizing === "border-box"
        ? px(style.borderTopWidth) + px(style.borderBottomWidth)
        : -(px(style.paddingTop) + px(style.paddingBottom));
    control.style.resize = "none";
    control.style.blockSize = "auto";
    if (control.scrollHeight === 0) return;
    const needed = control.scrollHeight + border;
    const max = Number.parseFloat(style.maxBlockSize);
    const overflow = Number.isFinite(max) && needed > max;
    control.style.blockSize = `${needed}px`;
    control.style.overflowY = overflow ? "auto" : "hidden";
  } else {
    const sample = control.value || control.placeholder || "";
    control.style.inlineSize = `${Math.max(1, sample.length) + 2}ch`;
  }
}

function clearAutoResize(control: HTMLInputElement | HTMLTextAreaElement): void {
  control.style.removeProperty("block-size");
  control.style.removeProperty("overflow-y");
  control.style.removeProperty("resize");
  control.style.removeProperty("inline-size");
}

function writeText(element: HTMLElement, value: string): void {
  const text = [...element.childNodes].find((node): node is Text => node.nodeType === 3);
  if (text) {
    if (text.data !== value) text.data = value;
  } else if (element.textContent !== value) {
    element.textContent = value;
  }
}

let generatedIds = 0;

/** The element's id, giving it a generated one first when it has none. */
function idOf(element: Element): string {
  if (!element.id) element.id = `lu-editable-${++generatedIds}`;
  return element.id;
}

function resolveLabels(host: HTMLElement): { edit: string; save: string; cancel: string } {
  const lang =
    host.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
  return editableLabels(lang || undefined);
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

function isFieldsetDisabled(el: Element): boolean {
  let fs = el.closest("fieldset[disabled]");
  while (fs) {
    const firstLegend = [...fs.children].find((child) => child.localName === "legend");
    if (!firstLegend || !firstLegend.contains(el)) return true;
    fs = fs.parentElement?.closest("fieldset[disabled]") ?? null;
  }
  return false;
}

function parseActivationMode(raw: string | null): EditableActivationMode {
  if (raw === "dblclick" || raw === "focus" || raw === "none") return raw;
  return "click";
}

function parseSubmitMode(raw: string | null): EditableSubmitMode {
  if (raw === "enter" || raw === "blur" || raw === "none") return raw;
  return "both";
}

export class EditableElement extends HTMLElement {
  static observedAttributes = [
    "editing",
    "activation-mode",
    "submit-mode",
    "select-on-focus",
    "auto-resize",
    "placeholder",
    "lang",
  ];

  #editing = false;
  #initialEditing = false;
  #snapshot = "";
  #value = "";
  #settled = false;
  #suppressFocusEdit = false;
  #pointerInside = false;
  #pointerTimer: ReturnType<typeof setTimeout> | undefined;
  #boundForm: HTMLFormElement | null = null;
  #observer: MutationObserver | null = null;
  #forcedDisabled = new WeakSet<HTMLButtonElement>();
  /** The attributes this script set on each part, so the ones a caller passed are left alone. */
  #managed = new WeakMap<Element, Set<string>>();
  #fallbackStyled = false;

  /** The underlying `<input>` or `<textarea>` (`Editable.Input` / `Editable.Textarea`). */
  get input(): HTMLInputElement | HTMLTextAreaElement | null {
    return (
      this.#own<HTMLInputElement | HTMLTextAreaElement>(
        'input[data-input], textarea[data-input], input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), textarea',
      )[0] ?? null
    );
  }

  /** The resting preview element (`Editable.Preview`), if rendered. */
  get preview(): HTMLElement | null {
    return this.#own<HTMLElement>("[data-preview]")[0] ?? null;
  }

  /** The edit trigger button (`Editable.EditTrigger`), if rendered. */
  get editTrigger(): HTMLButtonElement | null {
    return this.#own<HTMLButtonElement>('button[data-action="edit"]')[0] ?? null;
  }

  /** The submit trigger button (`Editable.SubmitTrigger`), if rendered. */
  get submitTrigger(): HTMLButtonElement | null {
    return this.#own<HTMLButtonElement>('button[data-action="submit"]')[0] ?? null;
  }

  /** The cancel trigger button (`Editable.CancelTrigger`), if rendered. */
  get cancelTrigger(): HTMLButtonElement | null {
    return this.#own<HTMLButtonElement>('button[data-action="cancel"]')[0] ?? null;
  }

  /** Current text value held by the control. */
  get value(): string {
    return this.input ? this.input.value : this.#value;
  }

  set value(next: string) {
    const str = next ?? "";
    this.#value = str;
    const input = this.input;
    if (input && input.value !== str) input.value = str;
    if (!this.#editing) this.#snapshot = str;
    this.#syncPreview();
    this.#syncAutoResize();
  }

  /** Whether the control is currently in edit mode. */
  get editing(): boolean {
    return this.#editing;
  }

  set editing(next: boolean) {
    const want = Boolean(next);
    if (want === this.#editing) return;
    if (want) {
      if (this.#isDisabled() || this.#isReadOnly()) return;
      this.#enterEdit(false, this.#settled);
    } else {
      this.#exitEdit(false, false);
    }
  }

  /** How `Editable.Preview` enters edit mode. Default `"click"`. */
  get activationMode(): EditableActivationMode {
    return parseActivationMode(this.getAttribute("activation-mode"));
  }

  set activationMode(next: EditableActivationMode) {
    this.setAttribute("activation-mode", next);
  }

  /** How an active edit is committed. Default `"both"`. */
  get submitMode(): EditableSubmitMode {
    return parseSubmitMode(this.getAttribute("submit-mode"));
  }

  set submitMode(next: EditableSubmitMode) {
    this.setAttribute("submit-mode", next);
  }

  /** Whether entering edit mode selects the text. Default `true`. */
  get selectOnFocus(): boolean {
    return this.getAttribute("select-on-focus") !== "false";
  }

  set selectOnFocus(next: boolean) {
    if (next) this.removeAttribute("select-on-focus");
    else this.setAttribute("select-on-focus", "false");
  }

  /** Whether the control auto-resizes to fit its content. Default `false`. */
  get autoResize(): boolean {
    return this.hasAttribute("auto-resize");
  }

  set autoResize(next: boolean) {
    this.toggleAttribute("auto-resize", Boolean(next));
  }

  /** Placeholder text shown when value is empty. */
  get placeholder(): string {
    return this.getAttribute("placeholder") ?? this.input?.getAttribute("placeholder") ?? "";
  }

  set placeholder(next: string) {
    if (next) this.setAttribute("placeholder", next);
    else this.removeAttribute("placeholder");
  }

  #own<T extends Element>(selector: string): T[] {
    return [...this.querySelectorAll<T>(selector)].filter((node) => node.closest(TAG) === this);
  }

  connectedCallback(): void {
    this.addEventListener("pointerdown", this.#onPointerDown);
    this.addEventListener("mousedown", this.#onMouseDown);
    this.addEventListener("click", this.#onClick);
    this.addEventListener("dblclick", this.#onDblClick);
    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("focusin", this.#onFocusIn);
    this.addEventListener("focusout", this.#onFocusOut);
    this.addEventListener("input", this.#onInput);
    window.addEventListener("resize", this.#onResize);
    if (this.childNodes.length > 0) {
      this.#settle();
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("pointerdown", this.#onPointerDown);
    this.removeEventListener("mousedown", this.#onMouseDown);
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("dblclick", this.#onDblClick);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("focusin", this.#onFocusIn);
    this.removeEventListener("focusout", this.#onFocusOut);
    this.removeEventListener("input", this.#onInput);
    window.removeEventListener("resize", this.#onResize);
    this.#clearPointerGuard();
    this.#unbindForm();
    this.#observer?.disconnect();
    this.#observer = null;
    this.#settled = false;
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected || !this.#settled) return;
    if (name === "editing") {
      const next = this.hasAttribute("editing");
      if (next !== this.#editing) {
        if (next) {
          if (!this.#isDisabled() && !this.#isReadOnly()) this.#enterEdit(false, true);
        } else {
          this.#exitEdit(false, false);
        }
      }
    } else if (name === "activation-mode") {
      this.#syncSemantics();
    } else if (name === "placeholder") {
      this.#syncPreview();
    } else if (name === "auto-resize") {
      this.#syncAutoResize();
    } else if (name === "lang") {
      this.#syncTriggerLabels();
      this.#syncSemantics();
    }
  }

  /** Enters edit mode, snapshotting the current value, focusing the input, and emitting `editingchange`. */
  edit(): void {
    if (this.#editing || this.#isDisabled() || this.#isReadOnly()) return;
    this.#enterEdit(true, true);
  }

  /** Commits the current value, exits edit mode, and emits `valuecommitted` and `editingchange`. */
  commit(restoreFocus = false): void {
    if (!this.#editing) return;
    const next = this.value;
    this.#snapshot = next;
    this.#value = next;
    this.#editing = false;
    this.removeAttribute("data-editing");
    this.#syncPreview();
    this.dispatchEvent(
      new CustomEvent<EditableValueEventDetail>("valuecommitted", {
        bubbles: false,
        detail: { value: next },
      }),
    );
    this.dispatchEvent(
      new CustomEvent<EditableEditingChangeDetail>("editingchange", {
        bubbles: false,
        detail: { editing: false },
      }),
    );
    if (restoreFocus) this.#restoreFocus();
  }

  /** Alias for `commit()`. */
  submit(restoreFocus = false): void {
    this.commit(restoreFocus);
  }

  /** Reverts the value to the pre-edit snapshot, exits edit mode, and emits `valuerevert` and `editingchange`. */
  revert(restoreFocus = true): void {
    if (!this.#editing) return;
    const prev = this.#snapshot;
    this.#value = prev;
    const input = this.input;
    if (input && input.value !== prev) input.value = prev;
    this.#editing = false;
    this.removeAttribute("data-editing");
    this.#syncPreview();
    this.#syncAutoResize();
    this.dispatchEvent(
      new CustomEvent<EditableValueEventDetail>("valuerevert", {
        bubbles: false,
        detail: { value: prev },
      }),
    );
    this.dispatchEvent(
      new CustomEvent<EditableEditingChangeDetail>("editingchange", {
        bubbles: false,
        detail: { editing: false },
      }),
    );
    if (restoreFocus) this.#restoreFocus();
  }

  /** Alias for `revert()`. */
  cancel(restoreFocus = true): void {
    this.revert(restoreFocus);
  }

  #settle(): void {
    const input = this.input;
    this.#value = input ? input.value : "";
    this.#snapshot = this.#value;
    this.#initialEditing = this.hasAttribute("editing") || this.hasAttribute("data-editing");
    this.#editing = this.#initialEditing && !this.#isDisabled() && !this.#isReadOnly();
    this.toggleAttribute("data-editing", this.#editing);
    this.#syncState();
    this.#syncPreview();
    this.#syncTriggerLabels();
    this.#syncAutoResize();
    this.#bindForm();
    this.#settled = true;

    if (typeof MutationObserver !== "undefined" && !this.#observer) {
      this.#observer = new MutationObserver((records) => {
        if (
          records.some(
            (record) =>
              record.type === "childList" ||
              record.target === this.input ||
              (record.target instanceof Element && record.target.localName === "fieldset"),
          )
        ) {
          this.#syncState();
          this.#syncTriggerLabels();
        }
      });
      this.#observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          "aria-invalid",
          "aria-labelledby",
          "aria-describedby",
          "disabled",
          "readonly",
          "placeholder",
        ],
      });
      let fs = this.closest("fieldset");
      while (fs) {
        this.#observer.observe(fs, {
          attributes: true,
          attributeFilter: ["disabled"],
        });
        fs = fs.parentElement?.closest("fieldset") ?? null;
      }
    }
  }

  #isDisabled(): boolean {
    const input = this.input;
    if (input) return input.disabled || input.matches(":disabled") || isFieldsetDisabled(input);
    return this.hasAttribute("data-disabled") || isFieldsetDisabled(this);
  }

  #isReadOnly(): boolean {
    const input = this.input;
    if (input) return input.readOnly;
    return this.hasAttribute("data-readonly");
  }

  #enterEdit(notify: boolean, focusControl: boolean): void {
    this.#snapshot = this.value;
    this.#value = this.#snapshot;
    this.#editing = true;
    this.setAttribute("data-editing", "");
    this.#syncAutoResize();
    const input = this.input;
    if (focusControl && input) {
      input.focus({ preventScroll: true });
      if (this.selectOnFocus) {
        try {
          input.select();
        } catch {
          // Ignore if selection is unsupported on the control state.
        }
      }
    }
    if (notify) {
      this.dispatchEvent(
        new CustomEvent<EditableEditingChangeDetail>("editingchange", {
          bubbles: false,
          detail: { editing: true },
        }),
      );
    }
  }

  #exitEdit(notify: boolean, restoreFocus: boolean): void {
    this.#editing = false;
    this.removeAttribute("data-editing");
    this.#syncPreview();
    if (notify) {
      this.dispatchEvent(
        new CustomEvent<EditableEditingChangeDetail>("editingchange", {
          bubbles: false,
          detail: { editing: false },
        }),
      );
    }
    if (restoreFocus) this.#restoreFocus();
  }

  #restoreFocus(): void {
    const preview = this.preview;
    const editBtn = this.editTrigger;
    const disabled = this.#isDisabled();
    const readOnly = this.#isReadOnly();
    const target =
      preview && preview.tabIndex >= 0 && !disabled && !readOnly
        ? preview
        : editBtn && !editBtn.disabled
          ? editBtn
          : null;
    if (!target) return;
    this.#suppressFocusEdit = true;
    try {
      target.focus({ preventScroll: true });
    } finally {
      this.#suppressFocusEdit = false;
    }
  }

  #syncPreview(): void {
    const val = this.value;
    const empty = val.length === 0;
    this.toggleAttribute("data-empty", empty);
    const placeholder = this.placeholder;
    const text = empty ? placeholder : val;
    for (const preview of this.#own<HTMLElement>("[data-preview]")) {
      preview.toggleAttribute("data-placeholder", empty);
      if (!preview.hasAttribute("data-custom-content")) {
        writeText(preview, text);
      }
    }
  }

  /**
   * Sets or removes an attribute this script owns on a part. An attribute the caller rendered
   * (present before this script ever set it) is left as it is.
   */
  #manage(element: Element, name: string, value: string | null): void {
    let owned = this.#managed.get(element);
    if (!owned) {
      owned = new Set();
      this.#managed.set(element, owned);
    }
    if (value === null) {
      if (owned.delete(name)) element.removeAttribute(name);
      return;
    }
    if (element.hasAttribute(name) && !owned.has(name)) return;
    owned.add(name);
    if (element.getAttribute(name) !== value) element.setAttribute(name, value);
  }

  /** The ids of the labels that name the field: the input's `aria-labelledby`, or its `<label for>`s. */
  #labelIds(): string[] {
    const input = this.input;
    const labelledBy = input?.getAttribute("aria-labelledby")?.trim();
    if (labelledBy) return labelledBy.split(/\s+/);
    const labels = input?.labels?.length
      ? [...input.labels]
      : this.#own<HTMLLabelElement>("label[data-label]");
    return labels.map(idOf);
  }

  /**
   * One tab stop per action (TASK-660). With an `EditTrigger`, the trigger is the keyboard entry
   * point: it is named "Edit" plus the field's label, and the preview leaves the tab order (a
   * pointer still activates it per `activationMode`). Without one, an activatable preview is the
   * entry point: a `role="button"` named by the label and the value, described as "Edit" by the
   * root's hidden hint (and by the field's description and error), in the tab order.
   */
  #syncSemantics(): void {
    const interactive =
      !this.#isDisabled() && !this.#isReadOnly() && this.activationMode !== "none";
    const trigger = this.editTrigger;
    const labelIds = this.#labelIds();
    const hint = this.#own<HTMLElement>("[data-hint]")[0];

    for (const preview of this.#own<HTMLElement>("[data-preview]")) {
      const entry = interactive && !trigger;
      const named =
        preview.hasAttribute("aria-label") && !this.#managed.get(preview)?.has("aria-label");
      const describedBy = [
        ...(hint ? [idOf(hint)] : []),
        ...(this.input?.getAttribute("aria-describedby")?.trim().split(/\s+/) ?? []),
      ].filter(Boolean);
      this.#manage(preview, "tabindex", entry ? "0" : null);
      this.#manage(preview, "role", entry ? "button" : null);
      this.#manage(
        preview,
        "aria-labelledby",
        entry && !named && labelIds.length > 0 ? [...labelIds, idOf(preview)].join(" ") : null,
      );
      this.#manage(
        preview,
        "aria-describedby",
        entry && describedBy.length > 0 ? describedBy.join(" ") : null,
      );
    }

    if (trigger) {
      const own = !trigger.hasAttribute("data-custom-label") && labelIds.length > 0;
      this.#manage(trigger, "aria-labelledby", own ? [idOf(trigger), ...labelIds].join(" ") : null);
    }
  }

  #syncTriggerLabels(): void {
    const labels = resolveLabels(this);
    const map: Readonly<Record<string, string>> = {
      edit: labels.edit,
      submit: labels.save,
      cancel: labels.cancel,
    };
    for (const hint of this.#own<HTMLElement>("[data-hint]")) writeText(hint, labels.edit);
    for (const button of this.#own<HTMLButtonElement>("button[data-action]")) {
      if (
        button.hasAttribute("data-custom-label") ||
        (button.hasAttribute("aria-labelledby") &&
          !this.#managed.get(button)?.has("aria-labelledby"))
      ) {
        continue;
      }
      const action = button.getAttribute("data-action") ?? "";
      const fallback = map[action];
      if (!fallback) continue;
      if (!hasAccessibleText(button)) {
        button.setAttribute("aria-label", fallback);
      }
    }
  }

  #syncState(): void {
    const input = this.input;
    const disabled = this.#isDisabled();
    const readOnly = this.#isReadOnly();
    const invalid = input ? input.getAttribute("aria-invalid") === "true" : false;
    this.toggleAttribute("data-disabled", disabled);
    this.toggleAttribute("data-readonly", readOnly);
    this.toggleAttribute("data-invalid", invalid);
    this.#syncSemantics();

    const blockEdit = disabled || readOnly;
    for (const button of this.#own<HTMLButtonElement>("button[data-action]")) {
      if (blockEdit && !button.disabled) {
        button.disabled = true;
        this.#forcedDisabled.add(button);
      } else if (!blockEdit && this.#forcedDisabled.has(button)) {
        button.disabled = false;
        this.#forcedDisabled.delete(button);
      }
    }

    if (blockEdit && this.#editing) {
      this.#exitEdit(true, false);
    }
  }

  #syncAutoResize(): void {
    const input = this.input;
    if (!input) return;
    const enabled = this.autoResize || input.hasAttribute("data-auto-resize");
    if (this.autoResize && !input.hasAttribute("data-auto-resize")) {
      input.setAttribute("data-auto-resize", "");
    }
    if (enabled && !supportsFieldSizing()) {
      resizeEditableControl(input);
      this.#fallbackStyled = true;
    } else if (!enabled && this.#fallbackStyled) {
      clearAutoResize(input);
      this.#fallbackStyled = false;
    }
  }

  #bindForm(): void {
    const form = this.input?.form ?? this.closest("form");
    if (form === this.#boundForm) return;
    this.#unbindForm();
    if (!form) return;
    this.#boundForm = form;
    // Use EventTarget prototype so a form control named `addEventListener` cannot shadow it.
    EventTarget.prototype.addEventListener.call(form, "reset", this.#onReset, false);
  }

  #unbindForm(): void {
    if (!this.#boundForm) return;
    EventTarget.prototype.removeEventListener.call(this.#boundForm, "reset", this.#onReset, false);
    this.#boundForm = null;
  }

  #armPointerGuard(): void {
    this.#pointerInside = true;
    if (this.#pointerTimer !== undefined) {
      clearTimeout(this.#pointerTimer);
      this.#pointerTimer = undefined;
    }
    window.addEventListener("pointerup", this.#onWindowPointerEnd, true);
    window.addEventListener("pointercancel", this.#onWindowPointerEnd, true);
    window.addEventListener("mouseup", this.#onWindowPointerEnd, true);
  }

  #clearPointerGuard(): void {
    this.#pointerInside = false;
    if (this.#pointerTimer !== undefined) {
      clearTimeout(this.#pointerTimer);
      this.#pointerTimer = undefined;
    }
    window.removeEventListener("pointerup", this.#onWindowPointerEnd, true);
    window.removeEventListener("pointercancel", this.#onWindowPointerEnd, true);
    window.removeEventListener("mouseup", this.#onWindowPointerEnd, true);
  }

  #onWindowPointerEnd = (): void => {
    window.removeEventListener("pointerup", this.#onWindowPointerEnd, true);
    window.removeEventListener("pointercancel", this.#onWindowPointerEnd, true);
    window.removeEventListener("mouseup", this.#onWindowPointerEnd, true);
    // Defer past the click event that immediately follows pointerup/mouseup so CancelTrigger /
    // SubmitTrigger click handlers run cleanly, then commit if the pointer dragged outside.
    this.#pointerTimer = setTimeout(() => {
      this.#pointerTimer = undefined;
      this.#pointerInside = false;
      if (!this.isConnected || !this.#editing) return;
      const active = document.activeElement;
      if (active && this.contains(active)) return;
      const mode = this.submitMode;
      if (mode === "blur" || mode === "both") {
        this.commit(false);
      }
    }, 0);
  };

  #onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this) return;
    if (!this.#editing) return;
    const actionBtn = event.target.closest<HTMLButtonElement>(
      'button[data-action="cancel"], button[data-action="submit"]',
    );
    if (actionBtn && actionBtn.closest(TAG) === this) {
      this.#armPointerGuard();
    }
  };

  #onMouseDown = (event: MouseEvent): void => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this) return;
    if (!this.#editing) return;
    const actionBtn = event.target.closest<HTMLButtonElement>(
      'button[data-action="cancel"], button[data-action="submit"]',
    );
    if (actionBtn && actionBtn.closest(TAG) === this) {
      this.#armPointerGuard();
      // Prevent premature input blur when clicking Cancel or Submit buttons (especially on macOS
      // Safari/Firefox where buttons do not receive focus on pointer press).
      event.preventDefault();
    }
  };

  #onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this) return;

    const button = event.target.closest<HTMLButtonElement>("button[data-action]");
    if (button && button.closest(TAG) === this) {
      if (button.disabled) return;
      const action = button.getAttribute("data-action");
      if (action === "edit") {
        this.edit();
      } else if (action === "submit") {
        this.#clearPointerGuard();
        this.commit(true);
      } else if (action === "cancel") {
        this.#clearPointerGuard();
        this.revert(true);
      }
      return;
    }

    const label = event.target.closest("label[data-label]");
    if (label && label.closest(TAG) === this && !this.#editing) {
      if (!this.#isDisabled() && !this.#isReadOnly()) {
        const preview = this.preview;
        if (preview && preview.tabIndex >= 0) {
          preview.focus({ preventScroll: true });
        } else if (this.editTrigger && !this.editTrigger.disabled) {
          this.editTrigger.focus({ preventScroll: true });
        }
      }
      return;
    }

    const preview = event.target.closest("[data-preview]");
    if (preview && preview.closest(TAG) === this && !this.#editing) {
      const mode = this.activationMode;
      // "focus" also takes a click: with an EditTrigger the preview is not focusable. A click
      // with no pointer behind it (`detail === 0`) is a screen reader activating the
      // `role="button"` preview, which must work in "dblclick" too.
      if (
        mode === "click" ||
        mode === "focus" ||
        (mode === "dblclick" && event.detail === 0 && preview.getAttribute("role") === "button")
      ) {
        this.edit();
      }
    }
  };

  #onDblClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this || this.#editing) return;
    const preview = event.target.closest("[data-preview]");
    if (preview && preview.closest(TAG) === this && this.activationMode === "dblclick") {
      this.edit();
    }
  };

  #onFocusIn = (event: FocusEvent): void => {
    if (this.#editing || this.#suppressFocusEdit) return;
    if (!(event.target instanceof Element) || event.target.closest(TAG) !== this) return;
    const preview = event.target.closest("[data-preview]");
    if (preview && preview.closest(TAG) === this && this.activationMode === "focus") {
      this.edit();
    }
  };

  #onFocusOut = (event: FocusEvent): void => {
    if (!this.#editing) return;
    const related = event.relatedTarget;
    if (related instanceof Node && this.contains(related)) return;
    if (this.#pointerInside) return;
    const mode = this.submitMode;
    if (mode === "blur" || mode === "both") {
      this.commit(false);
    }
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    if (event.target.closest(TAG) !== this) return;

    // IME safety: never commit or cancel while an IME composition is active (Safari reports
    // keyCode 229 on the committing Enter keydown).
    if (event.isComposing || event.keyCode === 229) return;

    if (!this.#editing) {
      const preview = event.target.closest("[data-preview]");
      if (preview && preview.closest(TAG) === this) {
        if (
          this.activationMode !== "none" &&
          (event.key === "Enter" || event.key === " ") &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey
        ) {
          event.preventDefault();
          this.edit();
        }
      }
      return;
    }

    if (event.key === "Escape") {
      // Stop both native `<dialog>` close requests and ancestor JS listeners while editing.
      event.preventDefault();
      event.stopPropagation();
      this.revert(true);
      return;
    }

    const input = this.input;
    if (!input || event.target !== input) return;

    const mode = this.submitMode;
    if (mode !== "enter" && mode !== "both") return;

    if (input instanceof HTMLTextAreaElement) {
      // Multiline textarea: plain Enter inserts a newline; Cmd+Enter / Ctrl+Enter commits.
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        this.commit(true);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      this.commit(true);
    }
  };

  #onInput = (event: Event): void => {
    const input = this.input;
    if (!input || event.target !== input) return;
    this.#value = input.value;
    this.#syncPreview();
    this.#syncAutoResize();
  };

  #onResize = (): void => {
    if (this.#editing) this.#syncAutoResize();
  };

  #onReset = (event: Event): void => {
    if (event.defaultPrevented) return;
    // Defer a task (matching `onFormReset` in `form/reset.ts`) so the browser finishes resetting
    // native form controls before we read `input.value` back.
    setTimeout(() => {
      if (!this.isConnected) return;
      const val = this.input ? this.input.value : "";
      this.#value = val;
      this.#snapshot = val;
      const wantEditing = this.#initialEditing && !this.#isDisabled() && !this.#isReadOnly();
      const editChanged = wantEditing !== this.#editing;
      this.#editing = wantEditing;
      this.toggleAttribute("data-editing", wantEditing);
      this.#syncPreview();
      this.#syncState();
      this.#syncAutoResize();
      if (editChanged) {
        this.dispatchEvent(
          new CustomEvent<EditableEditingChangeDetail>("editingchange", {
            bubbles: false,
            detail: { editing: wantEditing },
          }),
        );
      }
    });
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, EditableElement);
}
