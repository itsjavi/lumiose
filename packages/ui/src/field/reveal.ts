// The standalone scripts share only a type so pages without a Field load no extra module.
// A native <details> is handled at document level, so listener order need not match nesting.
export interface RevealEvent extends Event {
  registerPanel?: (panel: Element, open: () => void) => void;
}

export function reveal(control: HTMLElement): void {
  const panels = new Map<Element, () => void>();
  const request: RevealEvent = new Event("lu-field-reveal", { bubbles: true });
  request.registerPanel = (panel, open) => panels.set(panel, open);
  control.dispatchEvent(request);
  // Open the outside first so inner panels measure and report changes while visible.
  for (const [, open] of [...panels].toSorted(([a], [b]) => (a.contains(b) ? -1 : 1))) open();
}
