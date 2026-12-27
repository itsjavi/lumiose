// Password Field's client script (decision-62, decision-63, TASK-633): upgrades
// `<lu-password-field>` so its toggle button switches the input between `type="password"` and
// `type="text"` while preserving focus and caret/selection range, keeps `aria-pressed`, localized
// Show/Hide `aria-label`, and `data-visible` in sync, reverts to `type="password"` on form submit
// (and restores its initial default visibility on form reset), and keeps `data-invalid` /
// `data-disabled` synced with the input. It must not import `lumiose`: server-rendered pages load
// it without the runtime.
import { passwordLabels } from "../locale/labels.ts";

const TAG = "lu-password-field";

function resolveLabels(
  host: HTMLElement,
  toggle: HTMLButtonElement | null,
): {
  show: string;
  hide: string;
} {
  const lang =
    host.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? undefined;
  const fallback = passwordLabels(lang || undefined);
  return {
    show: toggle?.getAttribute("data-show-label") ?? fallback.show,
    hide: toggle?.getAttribute("data-hide-label") ?? fallback.hide,
  };
}

function preserveSelection(input: HTMLInputElement, nextType: "password" | "text"): void {
  let start: number | null = null;
  let end: number | null = null;
  let direction: "forward" | "backward" | "none" | null = null;
  try {
    start = input.selectionStart;
    end = input.selectionEnd;
    direction = input.selectionDirection;
  } catch {
    // Ignore unsupported selection access on transient input types.
  }
  const hadFocus = document.activeElement === input;
  input.type = nextType;
  if (start !== null && end !== null) {
    // Flush layout after changing `type`: Chromium otherwise resets selection to (0, 0) on the next
    // layout pass when switching between `password` and `text`.
    void input.offsetWidth;
    try {
      input.setSelectionRange(start, end, direction ?? "none");
    } catch {
      // Ignore if the browser rejects setSelectionRange during state transitions.
    }
  }
  if (hadFocus && document.activeElement !== input) {
    input.focus();
  }
}

export class PasswordFieldElement extends HTMLElement {
  static observedAttributes = ["visible"];

  #initialVisible = false;
  #visible = false;
  #boundForm: HTMLFormElement | null = null;
  #observer: MutationObserver | null = null;
  #forcedToggleDisabled = false;

  get input(): HTMLInputElement | null {
    return this.querySelector<HTMLInputElement>(
      'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"])',
    );
  }

  get toggle(): HTMLButtonElement | null {
    return this.querySelector<HTMLButtonElement>('button[data-action="toggle"]');
  }

  get visible(): boolean {
    return this.#visible;
  }

  set visible(next: boolean) {
    const value = Boolean(next);
    if (value === this.#visible) {
      this.#apply(value);
      return;
    }
    this.#visible = value;
    this.#apply(value);
  }

  connectedCallback(): void {
    this.addEventListener("mousedown", this.#onMouseDown);
    this.addEventListener("click", this.#onClick);
    if (this.input || this.toggle) {
      this.#settle();
    } else {
      queueMicrotask(() => {
        if (this.isConnected) this.#settle();
      });
    }
  }

  #settle(): void {
    this.#initialVisible = this.hasAttribute("visible");
    this.#visible = this.#initialVisible || this.input?.type === "text";
    this.#apply(this.#visible);
    this.#syncState();
    this.#bindForm();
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
        }
      });
      this.#observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-invalid", "disabled"],
      });
      const fieldset = this.closest("fieldset");
      if (fieldset) {
        this.#observer.observe(fieldset, {
          attributes: true,
          attributeFilter: ["disabled"],
        });
      }
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("mousedown", this.#onMouseDown);
    this.removeEventListener("click", this.#onClick);
    this.#unbindForm();
    this.#observer?.disconnect();
    this.#observer = null;
  }

  attributeChangedCallback(name: string): void {
    if (name !== "visible" || !this.isConnected) return;
    const next = this.hasAttribute("visible");
    if (next !== this.#visible) {
      this.#visible = next;
      this.#apply(next);
    }
  }

  #setVisible(next: boolean, notify: boolean): void {
    const changed = next !== this.#visible;
    this.#visible = next;
    this.#apply(next);
    if (changed && notify) {
      this.dispatchEvent(
        new CustomEvent("visiblechange", { bubbles: false, detail: { visible: next } }),
      );
    }
  }

  #apply(visible: boolean): void {
    const input = this.input;
    if (input) {
      const targetType = visible ? "text" : "password";
      if (input.type !== targetType) preserveSelection(input, targetType);
    }
    this.toggleAttribute("data-visible", visible);
    const toggle = this.toggle;
    if (toggle) {
      toggle.setAttribute("aria-pressed", visible ? "true" : "false");
      if (!toggle.hasAttribute("data-custom-label")) {
        const { show, hide } = resolveLabels(this, toggle);
        toggle.setAttribute("aria-label", visible ? hide : show);
      }
    }
  }

  #syncState(): void {
    const input = this.input;
    if (!input) return;
    const invalid = input.getAttribute("aria-invalid") === "true";
    this.toggleAttribute("data-invalid", invalid);
    const disabled = input.matches(":disabled");
    this.toggleAttribute("data-disabled", disabled);
    const toggle = this.toggle;
    if (toggle) {
      if (disabled && !toggle.disabled) {
        toggle.disabled = true;
        this.#forcedToggleDisabled = true;
      } else if (!disabled && this.#forcedToggleDisabled) {
        toggle.disabled = false;
        this.#forcedToggleDisabled = false;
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
    EventTarget.prototype.addEventListener.call(form, "submit", this.#onSubmit, true);
    EventTarget.prototype.addEventListener.call(form, "reset", this.#onReset, false);
  }

  #unbindForm(): void {
    if (!this.#boundForm) return;
    EventTarget.prototype.removeEventListener.call(this.#boundForm, "submit", this.#onSubmit, true);
    EventTarget.prototype.removeEventListener.call(this.#boundForm, "reset", this.#onReset, false);
    this.#boundForm = null;
  }

  #onMouseDown = (event: MouseEvent): void => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const button = event.target.closest('button[data-action="toggle"]');
    if (!button || !this.contains(button)) return;
    const input = this.input;
    // Keep focus on the input when clicking the toggle with a pointer (no blur/caret loss).
    if (input && document.activeElement === input) {
      event.preventDefault();
    }
  };

  #onClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-action="toggle"]');
    if (!button || button.disabled || !this.contains(button)) return;
    this.#setVisible(!this.#visible, true);
  };

  #onSubmit = (): void => {
    if (this.#visible) {
      this.#setVisible(false, true);
    }
  };

  #onReset = (): void => {
    queueMicrotask(() => {
      if (this.#visible !== this.#initialVisible) {
        this.#setVisible(this.#initialVisible, true);
      }
      this.#syncState();
    });
  };
}

if (typeof customElements !== "undefined" && !customElements.get(TAG)) {
  customElements.define(TAG, PasswordFieldElement);
}
