// Input Group's client script (decision-62, decision-63, TASK-630): clicking non-interactive
// content inside an `<lu-input-group>` (such as an icon, prefix/suffix text, `<kbd>`, or empty
// addon space) focuses the group's inner text control without stealing clicks from interactive
// addon controls (buttons, links, selects, checkboxes, etc.). Also keeps `data-invalid` and
// `data-disabled` on `<lu-input-group>` in sync when its primary control's `aria-invalid` or
// `disabled` state changes dynamically (e.g. client validation or a disabled `<fieldset>`).
// It must not import `lumiose`: server-rendered pages load it without the runtime.

const GROUP = "lu-input-group";

const INTERACTIVE = [
  "button",
  "a[href]",
  "input",
  "textarea",
  "select",
  "label",
  "summary",
  "details",
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="tab"]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const PRIMARY_CONTROL =
  'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]):not([type="checkbox"]):not([type="radio"]), textarea, select';

const FOCUSABLE_CONTROL =
  'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]):not([type="checkbox"]):not([type="radio"]):not(:disabled), textarea:not(:disabled), [contenteditable]:not([contenteditable="false"])';

function groupOf(node: EventTarget | null): HTMLElement | null {
  return node instanceof Element ? node.closest<HTMLElement>(GROUP) : null;
}

/** Whether `target` is inside an interactive descendant belonging to `group`. */
function isInteractiveTarget(group: HTMLElement, target: Element): boolean {
  const interactive = target.closest(INTERACTIVE);
  return interactive !== null && interactive !== group && group.contains(interactive);
}

/** The group's primary focusable text control, preferring controls outside `[data-align]` addons. */
export function findControl(group: HTMLElement): HTMLElement | null {
  let fallback: HTMLElement | null = null;
  for (const control of group.querySelectorAll<HTMLElement>(FOCUSABLE_CONTROL)) {
    if (groupOf(control) !== group) continue;
    if (!control.closest("[data-align]")) return control;
    fallback ??= control;
  }
  return fallback;
}

function primaryControls(group: HTMLElement): HTMLElement[] {
  return [...group.querySelectorAll<HTMLElement>(PRIMARY_CONTROL)].filter(
    (control) => groupOf(control) === group,
  );
}

/** Keeps an already-focused text control from blurring when clicking a non-interactive addon. */
export function onInputGroupMouseDown(event: MouseEvent): void {
  if (event.button !== 0 || !(event.target instanceof Element)) return;
  const group = groupOf(event.target);
  if (!group || group !== event.currentTarget || isInteractiveTarget(group, event.target)) return;
  const control = findControl(group);
  if (control && document.activeElement === control) event.preventDefault();
}

/** Transfers clicks on non-interactive addon regions to the group's inner text control. */
export function onInputGroupClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) return;
  const group = groupOf(event.target);
  if (!group || group !== event.currentTarget || isInteractiveTarget(group, event.target)) return;
  if (window.getSelection?.()?.toString()) return;
  const control = findControl(group);
  if (control && document.activeElement !== control) control.focus();
}

function syncGroupState(
  group: HTMLElement,
  kind: "invalid" | "disabled",
  additiveOnly = false,
): void {
  const controls = primaryControls(group);
  if (controls.length === 0) return;
  if (kind === "invalid") {
    const invalid = controls.some((control) => control.getAttribute("aria-invalid") === "true");
    if (invalid) group.setAttribute("data-invalid", "");
    else if (!additiveOnly) group.removeAttribute("data-invalid");
  } else {
    const disabled = controls.some((control) => control.matches(":disabled"));
    if (disabled) group.setAttribute("data-disabled", "");
    else if (!additiveOnly) group.removeAttribute("data-disabled");
  }
}

class InputGroupElement extends HTMLElement {
  #initial = true;
  #observer = new MutationObserver((records) => {
    let invalid = false;
    let disabled = false;
    for (const { target, attributeName } of records) {
      if (!(target instanceof Element)) continue;
      if (this.contains(target) && groupOf(target) !== this) continue;
      if (attributeName === "aria-invalid") invalid = true;
      if (attributeName === "disabled") disabled = true;
    }
    // Newly parsed children can add state. Preserve a Field's initial flags until a control changes.
    syncGroupState(this, "invalid", !invalid);
    syncGroupState(this, "disabled", !disabled);
  });

  connectedCallback(): void {
    this.addEventListener("mousedown", onInputGroupMouseDown);
    this.addEventListener("click", onInputGroupClick);
    this.#observer.observe(this, {
      attributeFilter: ["aria-invalid", "disabled"],
      childList: true,
      subtree: true,
    });
    // A disabled fieldset affects the control without changing its own attributes.
    for (let parent = this.parentElement; parent; parent = parent.parentElement) {
      if (parent.localName === "fieldset")
        this.#observer.observe(parent, { attributeFilter: ["disabled"] });
    }
    syncGroupState(this, "invalid", this.#initial);
    syncGroupState(this, "disabled", this.#initial);
    this.#initial = false;
  }

  disconnectedCallback(): void {
    this.#observer.disconnect();
    this.removeEventListener("mousedown", onInputGroupMouseDown);
    this.removeEventListener("click", onInputGroupClick);
  }
}

if (!customElements.get(GROUP)) customElements.define(GROUP, InputGroupElement);

export type { InputGroupElement };
