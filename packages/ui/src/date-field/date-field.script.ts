// Date Field's client script (decision-62, decision-63, decision-92, TASK-646): upgrades
// `<lu-date-field>` so its trigger button focuses the input and opens the native picker via
// `input.showPicker()` (in a `try/catch`), keeps `data-type`, `data-disabled`, `data-readonly`,
// `data-invalid`, and localized trigger labels in sync with dynamic input/fieldset changes, and
// disables the trigger when the input is disabled or read-only. It must not import `lumiose`:
// server-rendered pages load it without the runtime.
import { dateFieldLabels } from "../locale/labels.ts";

const TAG = "lu-date-field";

function resolveLabel(host: HTMLElement, input: HTMLInputElement | null): string {
  const lang =
    host.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
  const labels = dateFieldLabels(lang || undefined);
  const type = (
    input?.getAttribute("type") ??
    host.getAttribute("data-type") ??
    "date"
  ).toLowerCase();
  if (type === "time") return labels.time;
  if (type === "datetime-local") return labels.datetime;
  return labels.date;
}

function isDisabled(input: HTMLInputElement): boolean {
  if (input.disabled || input.matches(":disabled")) return true;
  for (
    let fieldset = input.closest("fieldset");
    fieldset;
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null
  ) {
    if (!fieldset.disabled) continue;
    const legend = fieldset.querySelector(":scope > legend");
    if (!legend || !legend.contains(input)) return true;
  }
  return false;
}

// The picker belongs to the input, so the input takes focus first, as a click on the browser's own
// indicator gives it. Safari focuses no button on click and closes its picker when the input loses
// focus: without it, a click outside left the picker open. Where the browser has no picker for the
// type (time in Safari on macOS), the focused field is what the click shows.
//
// Safari grants no user activation to the click that closes an open picker, so `showPicker()`
// refuses the next field's: there a click on the input opens it instead, as a click on the field
// does, which needs only the click itself.
function showPicker(input: HTMLInputElement): void {
  input.focus({ preventScroll: true });
  if (typeof input.showPicker !== "function") return;
  try {
    input.showPicker();
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotAllowedError") input.click();
    // Otherwise not allowed here (a cross-origin frame) or not supported: the field keeps the focus.
  }
}

const PICKER_TYPES = new Set(["date", "datetime-local", "month", "week", "time"]);
// Safari's reply took 1 to 4 ms in system WebKit; the margin covers a busier app.
const PICKER_HANDOFF_MS = 50;

// A click that leaves another date field focused (pressed by a script or assistive technology; a
// mouse press moves focus first) blurs that field, then opens this picker shortly after. Safari
// closes the old picker by a round trip to the app, and a reply that lands after this picker opens
// clears this one's state instead: the next triggers then only update the stale picker, until a
// click outside.
function openPicker(input: HTMLInputElement): void {
  const previous = document.activeElement;
  if (
    previous instanceof HTMLInputElement &&
    previous !== input &&
    PICKER_TYPES.has(previous.type)
  ) {
    previous.blur();
    setTimeout(() => {
      if (input.isConnected) showPicker(input);
    }, PICKER_HANDOFF_MS);
    return;
  }
  showPicker(input);
}

export class DateFieldElement extends HTMLElement {
  #boundForm: HTMLFormElement | null = null;
  #observer: MutationObserver | null = null;
  #forcedTriggerDisabled = false;

  get input(): HTMLInputElement | null {
    return this.querySelector<HTMLInputElement>(
      'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"])',
    );
  }

  get trigger(): HTMLButtonElement | null {
    return this.querySelector<HTMLButtonElement>('button[data-action="picker"]');
  }

  connectedCallback(): void {
    this.addEventListener("click", this.#onClick);
    if (this.input || this.trigger) {
      this.#settle();
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  #settle(): void {
    this.#syncState(true);
    this.#bindForm();
    if (typeof MutationObserver !== "undefined" && !this.#observer) {
      this.#observer = new MutationObserver((records) => {
        let childListChanged = false;
        let stateChanged = false;
        for (const record of records) {
          if (record.type === "childList") {
            childListChanged = true;
            stateChanged = true;
          } else if (
            record.target === this ||
            record.target === this.input ||
            (record.target instanceof Element && record.target.localName === "fieldset")
          ) {
            stateChanged = true;
          }
        }
        if (childListChanged) this.#bindForm();
        if (stateChanged) this.#syncState(false);
      });
      this.#observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-invalid", "disabled", "readonly", "type", "lang"],
      });
      for (
        let fieldset = this.closest("fieldset");
        fieldset;
        fieldset = fieldset.parentElement?.closest("fieldset") ?? null
      ) {
        this.#observer.observe(fieldset, {
          attributes: true,
          attributeFilter: ["disabled"],
        });
      }
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#onClick);
    this.#unbindForm();
    this.#observer?.disconnect();
    this.#observer = null;
  }

  #syncState(initial = false): void {
    const input = this.input;
    if (!input) return;
    const type = (input.getAttribute("type") || "date").toLowerCase();
    if (this.getAttribute("data-type") !== type) {
      this.setAttribute("data-type", type);
    }
    const invalid = input.getAttribute("aria-invalid") === "true";
    this.toggleAttribute("data-invalid", invalid);
    const disabled = isDisabled(input);
    this.toggleAttribute("data-disabled", disabled);
    const readOnly = input.readOnly || input.hasAttribute("readonly");
    this.toggleAttribute("data-readonly", readOnly);
    const lockTrigger = disabled || readOnly;
    const trigger = this.trigger;
    if (trigger) {
      if (lockTrigger) {
        if (!trigger.disabled) {
          trigger.disabled = true;
          this.#forcedTriggerDisabled = true;
        } else if (initial) {
          this.#forcedTriggerDisabled = true;
        }
      } else if (this.#forcedTriggerDisabled) {
        trigger.disabled = false;
        this.#forcedTriggerDisabled = false;
      }
      if (!trigger.hasAttribute("data-custom-label")) {
        const label = resolveLabel(this, input);
        if (trigger.getAttribute("aria-label") !== label) {
          trigger.setAttribute("aria-label", label);
        }
      }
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

  #onClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-action="picker"]');
    if (!button || button.disabled || !this.contains(button)) return;
    const input = this.input;
    if (!input || isDisabled(input) || input.readOnly) return;
    openPicker(input);
  };

  #onReset = (): void => {
    queueMicrotask(() => this.#syncState(false));
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, DateFieldElement);
}
