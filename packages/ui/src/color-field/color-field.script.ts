// Color Field's client script (decision-62, decision-63, decision-92, TASK-645): upgrades
// `<lu-color-field>` so its transparently overlaid native `<input type="color">` keeps `--lu-color`
// and any default `ColorField.Value` (`<output data-value="" for="…">`) updated live on `input`,
// `change`, programmatic `.value` updates, and form `reset`, syncs `data-disabled` and
// `data-invalid` (including dynamic changes and `<fieldset disabled>`), and clears any fallback
// `aria-label` when an external `<label for>` associates with the input.
// It must not import `lumiose`: server-rendered pages load it without the runtime.
import { colorFieldLabels } from "../locale/labels.ts";

const TAG = "lu-color-field";

function writeOutput(output: HTMLElement, value: string): void {
  const text = [...output.childNodes].find((node): node is Text => node.nodeType === 3);
  if (text) {
    if (text.data !== value) text.data = value;
  } else if (output.textContent !== value) {
    output.textContent = value;
  }
}

function isDisabled(input: HTMLInputElement): boolean {
  if (input.disabled || input.matches(":disabled")) return true;
  let fieldset = input.closest("fieldset");
  while (fieldset) {
    if (fieldset.disabled) {
      const firstLegend = [...fieldset.children].find((child) => child.localName === "legend");
      if (!firstLegend || !firstLegend.contains(input)) return true;
    }
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null;
  }
  return false;
}

function hasAssociatedLabel(input: HTMLInputElement): boolean {
  if (input.labels !== null && input.labels.length > 0) return true;
  if (input.closest("label") !== null) return true;
  if (input.id) {
    const escaped =
      typeof CSS !== "undefined" && typeof CSS.escape === "function"
        ? CSS.escape(input.id)
        : input.id.replaceAll('"', '\\"');
    const root = input.getRootNode() as Document | ShadowRoot;
    if (root.querySelector(`label[for="${escaped}"]`) !== null) return true;
  }
  return false;
}

export class ColorFieldElement extends HTMLElement {
  #observer: MutationObserver | null = null;
  #fieldsetObserver: MutationObserver | null = null;

  /** The native `<input type="color">` owned by this ColorField. */
  get input(): HTMLInputElement | null {
    for (const candidate of this.querySelectorAll<HTMLInputElement>('input[type="color"]')) {
      if (candidate.closest(TAG) === this) return candidate;
    }
    return null;
  }

  /** The current color value. Setting it updates the input, `--lu-color`, and `Value` without events. */
  get value(): string {
    return this.input?.value ?? "";
  }

  set value(next: string) {
    const input = this.input;
    if (!input) return;
    if (input.value !== next) input.value = next;
    this.#sync();
  }

  connectedCallback(): void {
    // Capturing: sync `--lu-color` and `ColorField.Value` before bubbling listeners read them.
    this.addEventListener("input", this.#onValueEvent, true);
    this.addEventListener("change", this.#onValueEvent, true);
    document.addEventListener("reset", this.#onReset, true);
    if (this.input) {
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
    this.removeEventListener("input", this.#onValueEvent, true);
    this.removeEventListener("change", this.#onValueEvent, true);
    document.removeEventListener("reset", this.#onReset, true);
    this.#observer?.disconnect();
    this.#observer = null;
    this.#fieldsetObserver?.disconnect();
    this.#fieldsetObserver = null;
  }

  #settle(): void {
    this.#sync();
    this.#syncState();
    this.#syncLabel();
    if (typeof MutationObserver === "undefined") return;
    if (!this.#observer) {
      this.#observer = new MutationObserver((records) => {
        let syncValue = false;
        let syncState = false;
        let syncLabel = false;
        for (const record of records) {
          if (record.type === "childList") {
            syncValue = true;
            syncState = true;
            syncLabel = true;
          } else if (record.target === this.input) {
            if (record.attributeName === "value") syncValue = true;
            else if (record.attributeName === "aria-invalid" || record.attributeName === "disabled")
              syncState = true;
            else if (
              record.attributeName === "aria-labelledby" ||
              record.attributeName === "data-default-label"
            )
              syncLabel = true;
          } else if (record.target === this && record.attributeName === "lang") {
            syncLabel = true;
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
          "aria-invalid",
          "disabled",
          "value",
          "aria-labelledby",
          "data-default-label",
          "lang",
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

  #sync(): void {
    const input = this.input;
    if (!input) return;
    const value = input.value;
    if (value) {
      this.style.setProperty("--lu-color", value);
    }
    // Only update default Value parts (`<output data-value="" for="…">`); custom render functions
    // omit `for` and own their rendered content.
    for (const output of this.querySelectorAll<HTMLElement>("output[data-value][for]")) {
      if (output.closest(TAG) === this) writeOutput(output, value);
    }
  }

  #syncState(): void {
    const input = this.input;
    if (!input) return;
    this.toggleAttribute("data-invalid", input.getAttribute("aria-invalid") === "true");
    this.toggleAttribute("data-disabled", isDisabled(input));
  }

  #syncLabel(): void {
    const input = this.input;
    if (!input || !input.hasAttribute("data-default-label")) return;
    // The server used title for the fallback until a possible later Field.Label was known.
    if (input.getAttribute("data-default-label") === "title") input.removeAttribute("title");
    const hasExplicitLabel = hasAssociatedLabel(input) || input.hasAttribute("aria-labelledby");
    if (hasExplicitLabel) {
      input.removeAttribute("aria-label");
    } else {
      const lang =
        this.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
      input.setAttribute("aria-label", colorFieldLabels(lang || undefined).choose);
    }
  }

  #onValueEvent = (event: Event): void => {
    const input = this.input;
    if (!input || event.target !== input) return;
    this.#sync();
  };

  #onReset = (event: Event): void => {
    if (this.input?.form !== event.target) return;
    setTimeout(() => {
      if (!this.isConnected) return;
      this.#sync();
      this.#syncState();
    });
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, ColorFieldElement);
}
