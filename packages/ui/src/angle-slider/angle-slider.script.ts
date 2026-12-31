// AngleSlider's client script (decision-62, decision-63, decision-92, TASK-647): upgrades
// `<lu-angle-slider>` into an interactive rotary angle dial (0° at 12 o'clock, increasing
// clockwise, modulo 360). Handles single-pointer click & pointer-captured drag on `[data-control]`,
// full APG slider keyboard navigation on `[data-thumb]` (`role="slider"`) with modulo-360
// wrap-around, live updates of `--lu-angle`, `aria-valuenow`/`aria-valuetext`, marker `data-state`
// (`at-value`, `under-value`, `over-value`), default `<output data-value="" for="…">`, native
// `<input type="number" data-input>` syncing for form submission and reset, label click focus, and
// dynamic `data-disabled`/`data-readonly`/`data-invalid`/`data-dragging` state synchronization
// (including ancestor `<fieldset disabled>`).
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.
import {
  angleFromPoint,
  formatAngle,
  lastStep,
  markerState,
  moveAngle,
  normalizeAngle,
  normalizeLargeStep,
  normalizeStep,
} from "./format.ts";

const TAG = "lu-angle-slider";

function writeOutput(output: HTMLElement, value: string): void {
  const text = [...output.childNodes].find((node): node is Text => node.nodeType === 3);
  if (text) {
    if (text.data !== value) text.data = value;
  } else if (output.textContent !== value) {
    output.textContent = value;
  }
}

function isFieldsetDisabled(element: Element): boolean {
  let fieldset = element.closest("fieldset");
  while (fieldset) {
    if (fieldset.disabled) {
      const firstLegend = [...fieldset.children].find((child) => child.localName === "legend");
      if (!firstLegend || !firstLegend.contains(element)) return true;
    }
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null;
  }
  return false;
}

function parseNumber(raw: string | null | undefined): number | null {
  if (raw == null || raw.trim() === "") return null;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export class AngleSliderElement extends HTMLElement {
  #value = 0;
  #settled = false;
  #dispatching = false;
  #resetPending = false;
  #fieldsetDisabled = false;
  #observer: MutationObserver | null = null;
  #fieldsetObserver: MutationObserver | null = null;
  #endDrag: (() => void) | null = null;

  /** The native `<input type="number">` owned by this AngleSlider, if rendered. */
  get input(): HTMLInputElement | null {
    for (const candidate of this.querySelectorAll<HTMLInputElement>("input[data-input]")) {
      if (candidate.closest(TAG) === this) return candidate;
    }
    return null;
  }

  /** The interactive dial control `[data-control]` owned by this AngleSlider. */
  get control(): HTMLElement | null {
    for (const candidate of this.querySelectorAll<HTMLElement>("[data-control]")) {
      if (candidate.closest(TAG) === this) return candidate;
    }
    return null;
  }

  /** The focusable `[role="slider"]` thumb owned by this AngleSlider. */
  get thumb(): HTMLElement | null {
    for (const candidate of this.querySelectorAll<HTMLElement>('[data-thumb], [role="slider"]')) {
      if (candidate.closest(TAG) === this) return candidate;
    }
    return null;
  }

  /** Current angle in degrees (`[0, 360)`). Setting it updates the DOM without firing events. */
  get value(): number {
    this.#ensureSettled();
    return this.#value;
  }

  set value(next: number) {
    this.#ensureSettled();
    const normalized = normalizeAngle(next, this.#step());
    this.#value = normalized;
    this.#sync();
  }

  connectedCallback(): void {
    this.#readFromDom();
    if (isFieldsetDisabled(this)) {
      this.#fieldsetDisabled = true;
      this.setAttribute("data-disabled", "");
    }
    this.addEventListener("pointerdown", this.#onPointerDown);
    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("input", this.#onNativeInput, true);
    this.addEventListener("focus", this.#onEditorFocus, true);
    this.addEventListener("blur", this.#onEditorFocus, true);
    this.addEventListener("change", this.#onNativeChange, true);
    document.addEventListener("click", this.#onDocumentClick);
    document.addEventListener("reset", this.#onReset, true);
    if (this.thumb || this.input || this.control) {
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
    this.#settled = false;
    this.removeEventListener("pointerdown", this.#onPointerDown);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("input", this.#onNativeInput, true);
    this.removeEventListener("focus", this.#onEditorFocus, true);
    this.removeEventListener("blur", this.#onEditorFocus, true);
    this.removeEventListener("change", this.#onNativeChange, true);
    document.removeEventListener("click", this.#onDocumentClick);
    document.removeEventListener("reset", this.#onReset, true);
    this.#endDrag?.();
    this.#endDrag = null;
    this.#observer?.disconnect();
    this.#observer = null;
    this.#fieldsetObserver?.disconnect();
    this.#fieldsetObserver = null;
  }

  #step(): number {
    const attr = parseNumber(this.getAttribute("step") ?? this.input?.getAttribute("step"));
    return normalizeStep(attr);
  }

  #largeStep(): number {
    const attr = parseNumber(this.getAttribute("large-step"));
    return normalizeLargeStep(attr);
  }

  #isDisabled(): boolean {
    const input = this.input;
    if (input) {
      return input.disabled || input.matches(":disabled") || isFieldsetDisabled(input);
    }
    return isFieldsetDisabled(this) || this.hasAttribute("data-disabled");
  }

  #isReadOnly(): boolean {
    const input = this.input;
    if (input) return input.readOnly;
    return this.hasAttribute("data-readonly");
  }

  #isInvalid(): boolean {
    const input = this.input;
    if (input) return input.getAttribute("aria-invalid") === "true";
    return this.hasAttribute("data-invalid");
  }

  #readFromDom(): void {
    const inputVal = parseNumber(this.input?.value);
    const thumbVal = parseNumber(this.thumb?.getAttribute("aria-valuenow"));
    const rootVal = parseNumber(this.getAttribute("data-value"));
    const raw = inputVal ?? thumbVal ?? rootVal ?? 0;
    this.#value = normalizeAngle(raw, this.#step());
  }

  #ensureSettled(): void {
    if (!this.#settled && this.isConnected && (this.thumb || this.input || this.control)) {
      this.#settle();
    }
  }

  #settle(): void {
    if (this.#settled) return;
    this.#settled = true;
    this.#readFromDom();
    this.#sync();
    this.#syncState();
    this.#syncLabel();
    if (typeof MutationObserver === "undefined") return;
    if (!this.#observer) {
      this.#observer = new MutationObserver((records) => {
        let syncValue = false;
        let syncState = false;
        let syncLabel = false;
        if (this.#resetPending) {
          this.#resetPending = false;
          this.#readFromDom();
          syncValue = true;
          syncState = true;
        }
        for (const record of records) {
          if (record.type === "childList") {
            syncValue = true;
            syncState = true;
            syncLabel = true;
          } else if (record.target === this) {
            if (
              record.attributeName === "step" ||
              record.attributeName === "format" ||
              record.attributeName === "locale"
            ) {
              this.#value = normalizeAngle(this.#value, this.#step());
              syncValue = true;
            } else if (
              record.attributeName === "data-disabled" ||
              record.attributeName === "data-readonly" ||
              record.attributeName === "data-invalid"
            ) {
              syncState = true;
            }
          } else if (record.target === this.input) {
            if (record.attributeName === "value" || record.attributeName === "step") {
              this.#readFromDom();
              syncValue = true;
            } else if (
              record.attributeName === "disabled" ||
              record.attributeName === "readonly" ||
              record.attributeName === "aria-invalid"
            ) {
              syncState = true;
            }
          }
        }
        if (syncValue) this.#sync();
        if (syncState) this.#syncState();
        if (syncLabel) this.#syncLabel();
      });
      this.#observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          "step",
          "format",
          "locale",
          "disabled",
          "readonly",
          "aria-invalid",
          "value",
          "data-disabled",
          "data-readonly",
          "data-invalid",
        ],
      });
    }
    if (!this.#fieldsetObserver) {
      const fieldsets: HTMLFieldSetElement[] = [];
      let ancestor = this.parentElement?.closest("fieldset");
      while (ancestor) {
        fieldsets.push(ancestor);
        ancestor = ancestor.parentElement?.closest("fieldset");
      }
      if (fieldsets.length > 0) {
        this.#fieldsetObserver = new MutationObserver(() => this.#syncState());
        for (const fieldset of fieldsets) {
          this.#fieldsetObserver.observe(fieldset, {
            attributes: true,
            attributeFilter: ["disabled"],
          });
        }
      }
    }
  }

  #sync(writeInput = true): void {
    const step = this.#step();
    const max = lastStep(step);
    const formatted = formatAngle(
      this.#value,
      this.getAttribute("format"),
      this.getAttribute("locale"),
    );

    this.style.setProperty("--lu-angle", `${this.#value}deg`);

    const input = this.input;
    if (input && writeInput && input.value !== String(this.#value)) {
      input.value = String(this.#value);
    }

    const thumb = this.thumb;
    if (thumb) {
      if (thumb.getAttribute("aria-valuemin") !== "0") {
        thumb.setAttribute("aria-valuemin", "0");
      }
      if (thumb.getAttribute("aria-valuemax") !== String(max)) {
        thumb.setAttribute("aria-valuemax", String(max));
      }
      if (thumb.getAttribute("aria-valuenow") !== String(this.#value)) {
        thumb.setAttribute("aria-valuenow", String(this.#value));
      }
      if (thumb.getAttribute("aria-valuetext") !== formatted) {
        thumb.setAttribute("aria-valuetext", formatted);
      }
    }

    for (const marker of this.querySelectorAll<HTMLElement>("[data-marker]")) {
      if (marker.closest(TAG) !== this) continue;
      const raw =
        parseNumber(marker.getAttribute("data-value")) ??
        parseNumber(marker.style.getPropertyValue("--lu-marker-value"));
      if (raw === null) continue;
      if (!marker.style.getPropertyValue("--lu-marker-value")) {
        marker.style.setProperty("--lu-marker-value", `${raw}deg`);
      }
      const nextState = markerState(raw, this.#value);
      if (marker.getAttribute("data-state") !== nextState) {
        marker.setAttribute("data-state", nextState);
      }
    }

    // Update default Value parts (`<output data-value="" for="…">`); custom render functions omit `for`.
    for (const output of this.querySelectorAll<HTMLElement>("output[data-value][for]")) {
      if (output.closest(TAG) === this) writeOutput(output, formatted);
    }
  }

  #syncState(): void {
    const input = this.input;
    const fromFieldset = isFieldsetDisabled(input ?? this);
    let disabled: boolean;
    if (input) {
      disabled = input.disabled || input.matches(":disabled") || fromFieldset;
      if (this.hasAttribute("data-disabled") !== disabled) {
        this.toggleAttribute("data-disabled", disabled);
      }
    } else {
      if (fromFieldset) {
        this.#fieldsetDisabled = true;
        if (!this.hasAttribute("data-disabled")) this.setAttribute("data-disabled", "");
        disabled = true;
      } else if (this.#fieldsetDisabled) {
        this.#fieldsetDisabled = false;
        this.removeAttribute("data-disabled");
        disabled = false;
      } else {
        disabled = this.hasAttribute("data-disabled");
      }
    }

    const readOnly = this.#isReadOnly();
    if (input && this.hasAttribute("data-readonly") !== readOnly) {
      this.toggleAttribute("data-readonly", readOnly);
    }

    const invalid = this.#isInvalid();
    if (input && this.hasAttribute("data-invalid") !== invalid) {
      this.toggleAttribute("data-invalid", invalid);
    }

    const thumb = this.thumb;
    if (thumb) {
      this.#syncEditor(input, thumb, disabled);
      if (disabled) {
        if (thumb.getAttribute("aria-disabled") !== "true") {
          thumb.setAttribute("aria-disabled", "true");
        }
      } else if (thumb.hasAttribute("aria-disabled")) {
        thumb.removeAttribute("aria-disabled");
      }
      if (readOnly) {
        if (thumb.getAttribute("aria-readonly") !== "true") {
          thumb.setAttribute("aria-readonly", "true");
        }
      } else if (thumb.hasAttribute("aria-readonly")) {
        thumb.removeAttribute("aria-readonly");
      }
      if (invalid) {
        if (thumb.getAttribute("aria-invalid") !== "true") {
          thumb.setAttribute("aria-invalid", "true");
        }
      } else if (thumb.hasAttribute("aria-invalid")) {
        thumb.removeAttribute("aria-invalid");
      }
    }
  }

  #syncLabel(): void {
    const thumb = this.thumb;
    if (!thumb || thumb.hasAttribute("aria-label") || thumb.hasAttribute("aria-labelledby")) return;
    const internal = [...this.querySelectorAll<HTMLLabelElement>("label")].find(
      (label) => label.closest(TAG) === this,
    );
    let label: HTMLLabelElement | null = internal ?? null;
    if (!label && this.input?.id) {
      const escaped =
        typeof CSS !== "undefined" && typeof CSS.escape === "function"
          ? CSS.escape(this.input.id)
          : this.input.id.replaceAll('"', '\\"');
      const root = this.getRootNode() as Document | ShadowRoot;
      label = root.querySelector<HTMLLabelElement>(`label[for="${escaped}"]`);
    }
    if (label?.id) {
      thumb.setAttribute("aria-labelledby", label.id);
    }
  }

  #emit(type: "input" | "change"): void {
    const target: EventTarget = this.input ?? this;
    this.#dispatching = true;
    try {
      target.dispatchEvent(new Event(type, { bubbles: true }));
    } finally {
      this.#dispatching = false;
    }
  }

  #setValue(next: number, commit: boolean): void {
    const normalized = normalizeAngle(next, this.#step());
    if (normalized === this.#value) return;
    this.#value = normalized;
    this.#sync();
    this.#emit("input");
    if (commit) this.#emit("change");
  }

  #onPointerDown = (event: PointerEvent): void => {
    this.#ensureSettled();
    if (event.button !== 0 || !event.isPrimary) return;
    if (this.#isDisabled() || this.#isReadOnly()) return;
    const control = this.control;
    if (!control || !control.contains(event.target as Node)) return;

    event.preventDefault();
    this.thumb?.focus({ preventScroll: true });

    const pointerId = event.pointerId;
    try {
      control.setPointerCapture(pointerId);
    } catch {
      // Synthetic PointerEvents (e.g. in happy-dom) may not have an active pointer id.
    }

    this.#endDrag?.();
    const startValue = this.#value;
    this.setAttribute("data-dragging", "");

    const applyPoint = (e: PointerEvent) => {
      const angle = angleFromPoint(
        e.clientX,
        e.clientY,
        control.getBoundingClientRect(),
        this.#step(),
      );
      if (angle !== null) this.#setValue(angle, false);
    };

    applyPoint(event);

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      applyPoint(moveEvent);
    };

    const cleanup = (commit: boolean) => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      this.#endDrag = null;
      this.removeAttribute("data-dragging");
      try {
        if (control.hasPointerCapture?.(pointerId)) {
          control.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors when capture was not held.
      }
      if (commit && this.#value !== startValue) {
        this.#emit("change");
      }
    };

    const onUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) return;
      cleanup(true);
    };

    const onCancel = (cancelEvent: PointerEvent) => {
      if (cancelEvent.pointerId !== pointerId) return;
      cleanup(true);
    };

    this.#endDrag = () => cleanup(false);
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onCancel);
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    this.#ensureSettled();
    const thumb = this.thumb;
    if (!thumb || event.target !== thumb) return;
    if (this.#isDisabled() || this.#isReadOnly() || event.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const step = this.#step();
    const largeStep = this.#largeStep();
    let next: number | undefined;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = moveAngle(this.#value, event.shiftKey ? largeStep : step, step);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = moveAngle(this.#value, event.shiftKey ? -largeStep : -step, step);
        break;
      case "PageUp":
        next = moveAngle(this.#value, largeStep, step);
        break;
      case "PageDown":
        next = moveAngle(this.#value, -largeStep, step);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = lastStep(step);
        break;
      default:
        return;
    }

    event.preventDefault();
    this.#setValue(next, true);
  };

  #onDocumentClick = (event: MouseEvent): void => {
    this.#ensureSettled();
    const target = event.target as Element | null;
    if (!target || target.closest?.("[data-control]")) return;
    const label = target.closest?.("label");
    if (!label) return;
    const thumb = this.thumb;
    if (!thumb || this.#isDisabled()) return;
    const input = this.input;
    const matchesInternal = label.closest(TAG) === this;
    const matchesFor = Boolean(input?.id && label.htmlFor === input.id);
    if (!matchesInternal && !matchesFor) return;
    event.preventDefault();
    thumb.focus({ preventScroll: true });
  };

  // The thumb owns the name until someone focuses the readout, including by clicking
  // it or through native validation. Never hide a focused editor from assistive technology.
  #syncEditor(input: HTMLInputElement | null, thumb: HTMLElement, disabled: boolean): void {
    const editing = input !== null && input === this.ownerDocument.activeElement;
    if (input) {
      input.tabIndex = -1;
      if (editing) input.removeAttribute("aria-hidden");
      else input.setAttribute("aria-hidden", "true");
    }
    thumb.tabIndex = disabled || editing ? -1 : 0;
    if (editing) thumb.setAttribute("aria-hidden", "true");
    else thumb.removeAttribute("aria-hidden");
  }

  #onEditorFocus = (event: Event): void => {
    const input = this.input;
    const thumb = this.thumb;
    if (input && thumb && event.target === input)
      this.#syncEditor(input, thumb, this.#isDisabled());
  };

  #onNativeInput = (event: Event): void => {
    if (this.#dispatching) return;
    const input = this.input;
    if (!input || event.target !== input) return;
    const parsed = parseNumber(input.value);
    if (parsed === null) return;
    this.#value = normalizeAngle(parsed, this.#step());
    // A partial number can be off the step grid (the first 3 of 352 at step 11).
    // Turn the dial, but write the snapped value back only when the edit is committed.
    this.#sync(false);
  };

  #onNativeChange = (event: Event): void => {
    if (this.#dispatching) return;
    const input = this.input;
    if (!input || event.target !== input) return;
    const parsed = parseNumber(input.value);
    if (parsed === null) return;
    this.#value = normalizeAngle(parsed, this.#step());
    this.#sync();
  };

  #onReset = (event: Event): void => {
    const input = this.input;
    const form = input?.form ?? input?.closest("form");
    if (!form || form !== event.target) return;
    // The native reset algorithm resets both `<input>` and `<output>` right after this event,
    // which can trigger the MutationObserver microtask before `setTimeout` runs. Flag the reset
    // so the observer reads the reset input value instead of clobbering it with stale `#value`.
    this.#resetPending = true;
    setTimeout(() => {
      this.#resetPending = false;
      if (!this.isConnected) return;
      this.#readFromDom();
      this.#sync();
      this.#syncState();
    });
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, AngleSliderElement);
}
