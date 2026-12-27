// Textarea's client script (decision-62, decision-63, TASK-629), loaded only when `autoResize` is
// enabled. Where the browser supports CSS `field-sizing: content`, the script does nothing; where
// it does not, it grows and shrinks every `textarea[data-auto-resize]` on load, input, form reset
// and viewport resize. Without JavaScript, the control stays a normal scrollable `<textarea>`.
// Kept self-contained (no imports) so server-rendered pages load a single small file without the
// runtime.

const SELECTOR = "textarea[data-auto-resize]";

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
 * Resizes `textarea` vertically to fit its content when CSS `field-sizing: content` is absent.
 * Skips elements not currently laid out (`scrollHeight === 0`) so hidden fields stay intact.
 */
export function resizeTextarea(textarea: HTMLTextAreaElement): void {
  const style = getComputedStyle(textarea);
  const border =
    style.boxSizing === "border-box"
      ? px(style.borderTopWidth) + px(style.borderBottomWidth)
      : -(px(style.paddingTop) + px(style.paddingBottom));
  textarea.style.resize = "none";
  textarea.style.blockSize = "auto";
  if (textarea.scrollHeight === 0) return;
  const needed = textarea.scrollHeight + border;
  const max = Number.parseFloat(style.maxBlockSize);
  const overflow = Number.isFinite(max) && needed > max;
  textarea.style.blockSize = `${needed}px`;
  textarea.style.overflowY = overflow ? "auto" : "hidden";
}

/** Resizes every `textarea[data-auto-resize]` inside `root`. */
export function resizeAll(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLTextAreaElement>(SELECTOR)) {
    resizeTextarea(element);
  }
}

function onInput(event: Event): void {
  const target = event.target;
  if (target instanceof HTMLTextAreaElement && target.hasAttribute("data-auto-resize")) {
    resizeTextarea(target);
  }
}

function onReset(event: Event): void {
  const form = event.target;
  // Controls take their default values after the `reset` event finishes (same as form/reset.ts).
  if (form instanceof HTMLFormElement) setTimeout(() => resizeAll(form));
}

function onResize(): void {
  resizeAll();
}

/** Installs the fallback listeners when `field-sizing: content` is unsupported. */
export function setupAutoResize(): () => void {
  if (supportsFieldSizing()) return () => {};
  document.addEventListener("input", onInput, true);
  document.addEventListener("reset", onReset, true);
  window.addEventListener("resize", onResize);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onResize, { once: true });
  } else {
    queueMicrotask(onResize);
  }
  return () => {
    document.removeEventListener("input", onInput, true);
    document.removeEventListener("reset", onReset, true);
    window.removeEventListener("resize", onResize);
  };
}

setupAutoResize();
