// Field's client script (decision-62, decision-63): it shows the browser's constraint validation in
// the fields' own Error parts, after Base UI and doc-9 section 15. The controls are native (or
// form-associated), so `required`, `type`, `pattern`, `minlength` and the rest, the `:invalid`
// state and the form's blocked submission are the platform's; without JavaScript the browser
// reports the first problem in its own bubble. Where this script runs, for every `lu-field` on
// the page:
//
// - A submit attempt fires `invalid` on each invalid control: a field with an Error part for the
//   problem cancels it (no bubble) and shows it there (otherwise the bubble stays, TASK-475), and
//   focus goes to the first invalid control of the form, in DOM order; a later invalid control
//   without a field shows no bubble meanwhile.
//   Only a submit attempt does: a submit button's click, Enter in a field, `requestSubmit()` or
//   the form's `reportValidity()`. A silent `checkValidity()` shows nothing (TASK-439).
// - A form action's errors move focus to the first field that shows one: on load, or when an
//   island's errors arrive (TASK-439).
// - Timing, from the field's `validation-mode`: `onSubmit` (default) shows errors after a submit
//   attempt, `onBlur` also when the control loses focus (a missing value only once it was
//   edited), `onChange` as soon as it is edited. Once shown, the field revalidates as you type.
// - An Error without children (an `<output for>` the control) shows the browser's message (or the
//   one a `validate` function set); an Error with children shows them. Either shows for any
//   problem, always, or only for its `match` (a `ValidityState` key, read from its id).
// - Server errors (rendered visible from the Form's `errors`) go away once the value changes.
// - A `validitychange` event on a control (Field.Root fires it when an async `validate` settles)
//   shows its new verdict, if the field shows its errors by then. On the field itself, with the
//   messages, it brings a form action's errors back, also the same ones after an edit hid them.
// - The control gets `aria-invalid` and `aria-describedby` for the errors shown and the field's
//   descriptions.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.
import { reveal } from "./reveal.ts";

// A form's controls and descendants, read through the prototypes: a control named `elements` or
// `querySelectorAll` shadows the form's own member (DOM clobbering, TASK-473 L9).
const formElements = (form: HTMLFormElement): HTMLFormControlsCollection =>
  Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "elements")!.get!.call(form);
const formQuery = <E extends Element>(form: HTMLFormElement, selectors: string) =>
  Element.prototype.querySelectorAll.call(form, selectors) as NodeListOf<E>;

type Control = HTMLElement & {
  validity: ValidityState;
  validationMessage: string;
  willValidate: boolean;
  form: HTMLFormElement | null;
};

const CONTROL = "input, select, textarea, lu-combobox";
/** Fields whose errors are on view: after a submit attempt, a blur or an edit (per mode). */
const shown = new WeakSet<HTMLElement>();
/** Fields that still show the errors the server rendered: until the value changes. */
const server = new WeakMap<HTMLElement, boolean>();
/** Controls that lost focus once. */
const touched = new WeakSet<Element>();
/** Controls the user edited (TASK-446, L9): erasing an edit back to the default still counts. */
const edited = new WeakSet<Element>();
/** Controls whose `aria-invalid` is currently managed by this script. */
const ownedInvalid = new WeakSet<Element>();
/** A control's own `aria-invalid` value saved while this script overrides it with `"true"`. */
const savedInvalid = new WeakMap<Element, string>();

const isFieldId = (field: HTMLElement, token: string): boolean => {
  if (!field.id) return false;
  const desc = `${field.id}-description`;
  const err = `${field.id}-error`;
  return (
    token === desc || token.startsWith(`${desc}-`) || token === err || token.startsWith(`${err}-`)
  );
};
/** A pending focus move to the first invalid control of a form. */
let focusing = false;
/**
 * The form whose submission is being attempted: set by a submit button's click or Enter in a
 * field until the next task (the browser validates within it), and during `requestSubmit()` and
 * `reportValidity()`. `invalid` events outside an attempt (`checkValidity()`) change nothing.
 */
let attempt: HTMLFormElement | null = null;

const fieldOf = (node: EventTarget | null) =>
  node instanceof Element ? node.closest<FieldElement>("lu-field") : null;

function controls(field: HTMLElement): Control[] {
  return [...field.querySelectorAll<Control>(CONTROL)].filter(
    (control) =>
      fieldOf(control) === field &&
      // An Autocomplete's element (`free`) submits nothing: its input is the control.
      !(control.localName === "lu-combobox" && control.hasAttribute("free")) &&
      control.willValidate !== undefined &&
      !/^(submit|reset|button|image|hidden)$/.test((control as HTMLInputElement).type ?? ""),
  );
}

/**
 * The field's Error parts: `<id>-error` (the message), `<id>-error-invalid` (any problem),
 * `<id>-error-always`, and `<id>-error-<ValidityState key>`.
 */
function errors(field: HTMLElement): HTMLElement[] {
  return [
    ...field.querySelectorAll<HTMLElement>(`[id^="${CSS.escape(`${field.id}-error`)}"]`),
  ].filter((error) => fieldOf(error) === field);
}

/**
 * What an Error part shows for: "" (any problem), "always", or a `ValidityState` key; a second
 * Error of a kind ends in `-2` (TASK-446, L14).
 */
const matchOf = (field: HTMLElement, error: HTMLElement) =>
  error.id.slice(`${field.id}-error`.length + 1).replace(/-?\d+$/, "");

/**
 * Puts `message` in an `<output>` Error: into its text node, which Lumiose renders and updates with
 * the next server error in an island, or a new one.
 */
function write(output: HTMLElement, message: string): void {
  const text = [...output.childNodes].find((node): node is Text => node.nodeType === 3);
  if (text) text.data = message;
  else output.append(message);
}

/** Writes the field's errors, `aria-invalid` and `aria-describedby` from its controls' validity. */
function render(field: HTMLElement): void {
  const all = controls(field);
  const invalid = shown.has(field) ? all.find((control) => !control.validity.valid) : undefined;
  const fromServer = server.get(field) === true;
  const visible: string[] = [];
  for (const error of errors(field)) {
    const match = matchOf(field, error);
    let show: boolean;
    if (match === "always") show = true;
    else if (invalid) {
      show =
        match === "" ||
        match === "invalid" ||
        invalid.validity[match as keyof ValidityState] === true;
      // A message Error is `for` the control; one with children keeps them.
      if (show && error.hasAttribute("for")) write(error, invalid.validationMessage);
    } else show = fromServer && !error.hidden;
    error.hidden = !show;
    if (show) visible.push(error.id);
  }
  const descriptions = [
    ...field.querySelectorAll<HTMLElement>(`[id^="${CSS.escape(`${field.id}-description`)}"]`),
  ]
    .filter((description) => fieldOf(description) === field)
    .map((description) => description.id);
  const targets = new Map<HTMLElement, boolean>();
  for (const control of all) {
    const bad = (invalid !== undefined && !control.validity.valid) || fromServer;
    // A radio or checkbox group is described and marked as one; lu-combobox and a formatted
    // NumberField's validation proxy through their visible input.
    const group = control.closest<HTMLElement>("[role=radiogroup], [role=group]");
    const target =
      control.localName === "lu-combobox"
        ? (control.querySelector<HTMLElement>("input[role=combobox]") ?? control)
        : control.hasAttribute("data-value-input")
          ? (control
              .closest("lu-number-field")
              ?.querySelector<HTMLElement>("input:not([type=hidden]):not([data-value-input])") ??
            control)
          : group && fieldOf(group) === field
            ? group
            : control;
    targets.set(target, (targets.get(target) ?? false) || bad);
  }
  for (const [target, bad] of targets) {
    if (bad) {
      if (!ownedInvalid.has(target)) {
        const prev = target.getAttribute("aria-invalid");
        if (prev !== null && !(fromServer && prev === "true")) savedInvalid.set(target, prev);
        ownedInvalid.add(target);
      }
      target.setAttribute("aria-invalid", "true");
    } else if (ownedInvalid.has(target)) {
      const prev = savedInvalid.get(target);
      if (prev !== undefined) target.setAttribute("aria-invalid", prev);
      else target.removeAttribute("aria-invalid");
      ownedInvalid.delete(target);
      savedInvalid.delete(target);
    }
    const ownIds = (target.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((token) => token !== "" && !isFieldId(field, token));
    const ids = [...new Set([...ownIds, ...descriptions, ...visible])];
    if (ids.length > 0) target.setAttribute("aria-describedby", ids.join(" "));
    else target.removeAttribute("aria-describedby");
  }
}

/** A fallback can already have a control while more parts are still to come. */
function streaming(field: HTMLElement): boolean {
  // Native partial updates use processing instructions, the swap script uses comments.
  const ranges = document.createTreeWalker(field, 192);
  for (let node; (node = ranges.nextNode());) {
    if (
      (node as ProcessingInstruction).target === "start" ||
      (node as Comment).data.startsWith("?start")
    )
      return true;
  }
  return false;
}

/** Repair a missing control or a fallback replaced with another id, even before upgrade. */
function linkControl(field: HTMLElement): boolean {
  const hint = field.getAttribute("data-field-target");
  const label = document.getElementById(`${field.id}-label`) as HTMLLabelElement | null;
  let target =
    hint ??
    label?.htmlFor ??
    errors(field)
      .find((error) => error.hasAttribute("for"))
      ?.getAttribute("for");
  const missing = target && fieldOf(document.getElementById(target)) !== field;
  if (hint === "" || missing) {
    // An async control can arrive after this script. A group has no single target.
    const first = controls(field)[0];
    if (!first) return false;
    const group = first.closest("fieldset[role=group], fieldset[role=radiogroup]");
    target = group && fieldOf(group) === field ? "" : focusTarget(first).id;
  }
  if (hint !== null || missing) {
    if (target) label?.setAttribute("for", target);
    else label?.removeAttribute("for");
    for (const error of errors(field)) {
      if (error.hasAttribute("for")) error.setAttribute("for", target ?? "");
    }
  }
  // With native labelling restored, let other <label for> elements contribute too.
  const input = target && label ? document.getElementById(target) : null;
  if (input && fieldOf(input) === field && input.getAttribute("aria-labelledby") === label?.id) {
    input.removeAttribute("aria-labelledby");
  }
  return true;
}

function on<K extends keyof DocumentEventMap>(
  type: K,
  listener: (event: DocumentEventMap[K]) => void,
  capture = true,
) {
  if (!customElements.get("lu-field")) document.addEventListener(type, listener, capture);
}

function attempting(form: HTMLFormElement | null | undefined): void {
  if (!form) return;
  attempt = form;
  setTimeout(() => {
    if (attempt === form) attempt = null;
  });
}

on("click", (event) => {
  const button = (event.target as Element).closest?.<HTMLButtonElement | HTMLInputElement>(
    "button, input[type=submit], input[type=image]",
  );
  if (button && /^(submit|image)$/.test(button.type)) attempting(button.form);
});

on("keydown", (event) => {
  const target = event.target as HTMLInputElement;
  // Implicit submission: Enter in a text field submits its form.
  if (event.key === "Enter" && target instanceof HTMLInputElement) attempting(target.form);
});

/** Runs `call` as a submit attempt of `form`. */
function during<T>(form: HTMLFormElement, call: () => T): T {
  const outer = attempt;
  attempt = form;
  try {
    return call();
  } finally {
    attempt = outer;
  }
}

// `requestSubmit()` and `reportValidity()` are submit attempts too. They are wrapped once per page
// (TASK-473, L10): a second copy of this script (HMR, two versions of the package) leaves the
// first copy's wrappers alone, whose listeners already handle every field on the page. A wrapper
// keeps the native method's name, and a method the browser lacks stays missing.
const WRAPPED = Symbol.for("lumiose.ui.field.attempts");
const formPrototype = HTMLFormElement.prototype as HTMLFormElement & { [WRAPPED]?: true };
if (!formPrototype[WRAPPED]) {
  Object.defineProperty(formPrototype, WRAPPED, { value: true });
  for (const name of ["requestSubmit", "reportValidity"] as const) {
    const native: unknown = formPrototype[name];
    if (typeof native !== "function") continue;
    const wrapper = {
      [name](this: HTMLFormElement, ...args: unknown[]): unknown {
        return during(this, () => native.apply(this, args));
      },
    }[name];
    Object.defineProperty(formPrototype, name, {
      configurable: true,
      writable: true,
      value: wrapper,
    });
  }
}

/**
 * Whether one of `field`'s Error parts shows `control`'s current problem: one for any problem or
 * for this `ValidityState` key. A field whose only Error is for `tooShort` leaves a missing value
 * to the browser's bubble (TASK-475).
 */
function shows(field: HTMLElement, control: Control): boolean {
  return errors(field).some((error) => {
    const match = matchOf(field, error);
    return (
      match === "" ||
      match === "invalid" ||
      (match !== "always" && control.validity[match as keyof ValidityState] === true)
    );
  });
}

/** Whether a field with an Error part shows `control`'s problem. */
const handled = (control: Element) => {
  const field = fieldOf(control);
  return field !== null && shows(field, control as Control);
};

/** The control focus goes to: lu-combobox's or NumberField's visible input, or the control. */
const focusTarget = (control: Element) =>
  control.localName === "lu-combobox"
    ? (control.querySelector<HTMLElement>("input[role=combobox]") ?? (control as HTMLElement))
    : control.hasAttribute("data-value-input")
      ? (control
          .closest("lu-number-field")
          ?.querySelector<HTMLElement>("input:not([type=hidden]):not([data-value-input])") ??
        (control as HTMLElement))
      : (control as HTMLElement);

const firstInvalid = (form: HTMLFormElement) =>
  [...(formElements(form) as unknown as Control[])].find(
    (element) => element.willValidate && !element.validity.valid,
  );

function focusInvalid(control: Control): void {
  const target = focusTarget(control);
  reveal(target);
  if (document.activeElement !== target) target.focus();
}

// `invalid` does not bubble: a capturing listener sees it.
on("invalid", (event) => {
  const control = event.target as Control;
  const form = control.form;
  if (!form || attempt !== form) return;
  const field = fieldOf(control);
  if (field && errors(field).length) {
    field.meet();
    shown.add(field);
    render(field);
  }
  if (!field || !shows(field, control)) {
    // Let the browser focus and show its bubble, unless an earlier field takes focus.
    const first = firstInvalid(form);
    if (first === control) reveal(focusTarget(control));
    else if (first && handled(first)) event.preventDefault();
    return;
  }
  // The field shows the problem: no bubble from the browser.
  event.preventDefault();
  if (focusing) return;
  focusing = true;
  queueMicrotask(() => {
    focusing = false;
    const first = firstInvalid(form);
    if (first && handled(first)) focusInvalid(first);
  });
});

/** Fields that just got a form action's errors, for one focus move after them. */
const arrived = new Set<HTMLElement>();

/** Focuses the first control, in document order, of `fields`. */
function focusFirst(fields: Iterable<HTMLElement>): void {
  const first = [...fields]
    .flatMap((field) => controls(field).slice(0, 1))
    .toSorted((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    )[0];
  if (first) focusInvalid(first);
}

function onFocusOut(event: FocusEvent) {
  const control = event.target as Control;
  const field = fieldOf(control);
  if (!field || field !== event.currentTarget || !control.matches?.(CONTROL)) return;
  field.meet();
  touched.add(control);
  const mode = field.getAttribute("validation-mode") ?? "onSubmit";
  if (mode === "onSubmit") return;
  const proxy =
    control.closest("lu-number-field")?.querySelector<Control>("input[data-value-input]") ?? null;
  const bad =
    control.validity?.valid === false
      ? control
      : proxy && proxy.validity?.valid === false
        ? proxy
        : undefined;
  if (!bad) return;
  // A missing value waits until the field was edited, as in Base UI.
  if (bad.validity.valueMissing && !edited.has(control)) return;
  shown.add(field);
  render(field);
}

function onEdit(event: Event) {
  const field = fieldOf(event.target);
  if (!field) return;
  field.meet();
  edited.add(event.target as Element);
  // A new value: the server's verdict no longer applies.
  server.set(field, false);
  if (field.getAttribute("validation-mode") === "onChange") shown.add(field);
  render(field);
}

/** A form action's errors for the field (an island's Field.Root): shown as the server's again. */
function showServerErrors(field: HTMLElement, messages: string[]): void {
  server.set(field, true);
  for (const error of errors(field)) {
    const match = matchOf(field, error);
    if (match !== "" && match !== "invalid") continue;
    error.hidden = false;
    if (error.hasAttribute("for")) write(error, messages.join(" "));
  }
}

function onValidityChange(event: Event) {
  const field = fieldOf(event.target);
  if (!field || field !== event.currentTarget) return;
  field.meet();
  const detail = (event as CustomEvent<{ errors?: string[] } | null>).detail;
  if (event.target === field && detail?.errors) {
    showServerErrors(field, detail.errors);
    if (arrived.size === 0) {
      queueMicrotask(() => {
        focusFirst(arrived);
        arrived.clear();
      });
    }
    arrived.add(field);
  }
  render(field);
}

// Bubble to the document so an island's own listeners run `validate` first, even when
// the custom element upgrades before hydration attaches those listeners.
on("input", onEdit, false);
on("change", onEdit, false);
on("reset", (event) => {
  const form = event.target as HTMLFormElement;
  // The controls take their default values after the event.
  queueMicrotask(() => {
    for (const field of formQuery<HTMLElement>(form, "lu-field")) {
      shown.delete(field);
      server.set(field, false);
      render(field);
    }
  });
});

class FieldElement extends HTMLElement {
  #observer = new MutationObserver((records) => {
    if (records.some((record) => record.type === "childList")) {
      this.#watch();
    }
    // Disabled controls are barred from validation, including by an ancestor fieldset.
    if (
      records.some((record) => record.attributeName === "disabled") &&
      controls(this).every((control) => control.matches(":disabled"))
    ) {
      shown.delete(this);
      server.set(this, false);
    }
    render(this);
  });

  /** Read the server state before the first edit, even one during mounting. */
  meet(): void {
    if (server.has(this)) return;
    this.#watch();
    server.set(
      this,
      errors(this).some((error) => !error.hidden && matchOf(this, error) !== "always"),
    );
    render(this);
  }

  #watch(): void {
    this.#observer.observe(this, {
      attributeFilter: ["disabled"],
      childList: !linkControl(this) || streaming(this),
      subtree: true,
    });
  }

  connectedCallback(): void {
    this.addEventListener("focusout", onFocusOut, true);
    this.addEventListener("validitychange", onValidityChange, true);
    if (server.has(this)) this.#watch();
    for (let parent = this.parentElement; parent; parent = parent.parentElement) {
      if (parent.localName === "fieldset")
        this.#observer.observe(parent, { attributeFilter: ["disabled"] });
    }
    // Let synchronous children finish mounting before reading labels and server errors.
    queueMicrotask(() => {
      if (this.isConnected) this.meet();
    });
  }

  disconnectedCallback(): void {
    this.#observer.disconnect();
    arrived.delete(this);
    this.removeEventListener("focusout", onFocusOut, true);
    this.removeEventListener("validitychange", onValidityChange, true);
  }
}

function focusServerErrors() {
  if (document.activeElement === document.body || document.activeElement === null) {
    const fields = [...document.querySelectorAll<HTMLElement>("lu-field")];
    focusFirst(fields.filter((field) => server.get(field) === true));
  }
}

if (!customElements.get("lu-field")) {
  customElements.define("lu-field", FieldElement);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", focusServerErrors, { once: true });
  } else queueMicrotask(focusServerErrors);
}

export type { FieldElement };
