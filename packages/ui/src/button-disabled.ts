// Some widgets change availability themselves, outside an island's reactive props.
export function setButtonDisabled(button: HTMLButtonElement, disabled: boolean) {
  button.disabled = disabled;
  if (!button.hasAttribute("data-non-native-button")) return;
  if (disabled) button.setAttribute("aria-disabled", "true");
  else button.removeAttribute("aria-disabled");
  button.tabIndex = disabled ? -1 : 0;
}
