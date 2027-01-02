// Only loaded for nativeButton={false}. Listen after the widget for activation (it
// can claim a key or click), but before user handlers for disabled controls.
const selector = "[data-non-native-button]";
const buttonFor = (event: Event) =>
  (event.target as Element | null)?.closest?.<HTMLElement>(selector);

function guard(event: Event) {
  const button = buttonFor(event);
  if (!button || button.getAttribute("aria-disabled") !== "true") return;
  if (event instanceof KeyboardEvent && event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

for (const name of ["click", "pointerdown", "mousedown", "keydown", "keyup"]) {
  document.addEventListener(name, guard, true);
}

let space: HTMLElement | undefined;
document.addEventListener("keydown", (event) => {
  const button = buttonFor(event);
  if (!button || event.target !== button || event.defaultPrevented || event.isComposing) return;
  if (event.key === " ") {
    event.preventDefault();
    space = button;
  } else if (event.key === "Enter") {
    event.preventDefault();
    button.click();
  }
});
document.addEventListener("focusout", () => {
  space = undefined;
});
document.addEventListener("keyup", (event) => {
  if (event.key !== " ") return;
  const button = space;
  space = undefined;
  if (button && button === event.target && !event.defaultPrevented) {
    event.preventDefault();
    button.click();
  }
});

// Native button invoker behaviour is missing on a div or anchor. Widgets that
// already handled a click (for example Menu) prevent its default action.
document.addEventListener("click", (event) => {
  const button = buttonFor(event);
  if (!button || event.defaultPrevented) return;
  if (button.hasAttribute("href")) event.preventDefault();
  const id = button.getAttribute("commandfor") ?? button.getAttribute("popovertarget");
  const target = id && document.getElementById(id);
  if (!target) return;
  const command = button.getAttribute("command");
  if (!command && target.hasAttribute("popover")) {
    const action = button.getAttribute("popovertargetaction");
    if (action === "hide") target.hidePopover();
    else if (action === "show") target.showPopover({ source: button });
    else target.togglePopover({ source: button });
  } else if (command && "command" in HTMLButtonElement.prototype) {
    // Older engines run the widget's existing click fallback instead.
    const invoke = Object.assign(new Event("command", { cancelable: true }), {
      command,
      source: button,
    });
    if (!target.dispatchEvent(invoke) || !(target instanceof HTMLDialogElement)) return;
    if (command === "show-modal" && !target.open) target.showModal();
    if (command === "close") target.close(button.getAttribute("value") ?? "");
  }
});
// oxlint-disable-next-line unicorn/require-module-specifiers
export {};
