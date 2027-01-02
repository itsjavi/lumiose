import { setButtonDisabled } from "../button-disabled.ts";
// FileUpload's client script (decision-62, decision-63, decision-91): it defines
// `<lu-file-upload>`, the light-DOM element FileUpload.Root renders around a real native
// `<input type="file">`, an optional dropzone, trigger/clear buttons, and file list. Without
// JavaScript the native file input stays visible and submits in native forms (file-upload.css).
//
// The element:
//
// - handles pointer clicks, keyboard activation (Enter/Space when the dropzone holds no nested
//   interactive control), and drag-and-drop on `[data-dropzone]` (`data-dragging` without child
//   flicker);
// - validates incoming files client-side against `accept`, `max-file-size` and `max-files`
//   (or 1 when `multiple` is absent), dispatching `fileaccept`, `filereject`, and `fileschange`;
// - keeps the native `<input type="file">`'s `FileList` synced via `DataTransfer` across drops,
//   rejections, individual item removals, Clear, and programmatic `files` writes;
// - populates `[data-list][data-auto-list]` on server-rendered pages without hydration, and leaves
//   island-managed lists untouched while still handling delegated `[data-item-remove]` clicks and
//   restoring focus when an item or all items are removed;
// - integrates with Field (`aria-invalid`, `aria-describedby`, `disabled`, `invalid`, form `reset`).
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.

import { removeLabel as defaultRemoveLabel } from "../locale/labels.ts";

/** Why a file failed client-side validation. */
export type FileUploadRejectionCode = "file-invalid-type" | "file-too-large" | "too-many-files";

/** A rejected file and every validation rule it failed. */
export interface FileUploadRejection {
  /** The file that failed validation. */
  file: File;
  /** Every validation rule the file failed. */
  errors: FileUploadRejectionCode[];
}

export interface FileUploadFilesDetail {
  files: File[];
}

export interface FileUploadRejectDetail {
  rejections: FileUploadRejection[];
}

const INTERACTIVE =
  'button, a[href], input:not([type="file"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])';

/** Human-readable byte size (e.g. `512 B`, `1.5 KB`, `12 MB`). */
function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const rounded = value >= 10 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, "");
  return `${rounded} ${units[unit]}`;
}

/** Whether `file` matches a comma-separated HTML `accept` specifier. */
function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return tokens.some((token) => {
    if (token === "*" || token === "*/*") return true;
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/** Writes `files` back into `<input type="file">` via `DataTransfer` for native form submission. */
function syncInputFiles(input: HTMLInputElement, files: readonly File[]): void {
  if (typeof DataTransfer === "undefined") return;
  try {
    const dt = new DataTransfer();
    for (const file of files) dt.items.add(file);
    input.files = dt.files;
  } catch {
    // Environments without writable input.files (or non-File mocks) keep working in memory.
  }
}

export class FileUploadElement extends HTMLElement {
  static observedAttributes = ["disabled", "accept", "multiple", "max-file-size", "max-files"];

  #files: File[] = [];
  #dragDepth = 0;
  #hasRejection = false;
  #internalChange = false;
  #managedRole = false;
  #inputObserver: MutationObserver | undefined;
  #observedInput: HTMLInputElement | null = null;
  #syncedDescribedBy = "";

  /** The native `<input type="file">` owned by this element. */
  get input(): HTMLInputElement | null {
    return (
      [...this.querySelectorAll<HTMLInputElement>('input[type="file"]')].find(
        (el) => el.closest("lu-file-upload") === this,
      ) ?? null
    );
  }

  /** The dropzone element, if present. */
  get dropzone(): HTMLElement | null {
    return (
      [...this.querySelectorAll<HTMLElement>("[data-dropzone]")].find(
        (el) => el.closest("lu-file-upload") === this,
      ) ?? null
    );
  }

  /** The currently accepted files. Setting it replaces the list and syncs the native input. */
  get files(): File[] {
    return [...this.#files];
  }

  set files(next: readonly File[]) {
    const list = Array.isArray(next) ? [...next] : [];
    if (
      list.length === this.#files.length &&
      list.every((file, index) => file === this.#files[index])
    ) {
      return;
    }
    this.#files = list;
    if (list.length === 0) this.#hasRejection = false;
    const input = this.input;
    if (input) syncInputFiles(input, this.#files);
    this.#sync();
  }

  /** Whether the file upload is disabled. */
  get disabled(): boolean {
    return this.hasAttribute("disabled") || this.input?.disabled === true;
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
    const input = this.input;
    if (input) input.disabled = Boolean(value);
    if (value) this.#setDragging(false);
    this.#sync();
  }

  /** Opens the native file picker dialog unless disabled. */
  open(): void {
    const input = this.input;
    if (!input || this.disabled) return;
    input.click();
  }

  /** Clears all selected files, syncs the native input, and notifies listeners. */
  clear(): void {
    const hadFiles = this.#files.length > 0;
    const hadRejection = this.#hasRejection;
    if (!hadFiles && !hadRejection) return;
    this.#files = [];
    this.#hasRejection = false;
    this.#commitFiles(hadFiles);
    this.#restoreFocus(-1);
  }

  /** Removes one file (by `File` reference or index), syncs the native input, and restores focus. */
  removeFile(target: File | number): void {
    const index = typeof target === "number" ? target : this.#files.indexOf(target);
    if (index < 0 || index >= this.#files.length) return;
    this.#files = this.#files.toSpliced(index, 1);
    if (this.#files.length === 0) this.#hasRejection = false;
    this.#commitFiles(true);
    this.#restoreFocus(index);
  }

  connectedCallback(): void {
    this.addEventListener("change", this.#onInputChange, true);
    this.addEventListener("click", this.#onClick);
    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("dragenter", this.#onDragEnter);
    this.addEventListener("dragover", this.#onDragOver);
    this.addEventListener("dragleave", this.#onDragLeave);
    this.addEventListener("drop", this.#onDrop);
    this.addEventListener("invalid", this.#onInvalid, true);
    this.addEventListener("command", this.#onCommand);
    document.addEventListener("reset", this.#onReset, true);
    const settle = () => {
      for (const trigger of this.#own<HTMLElement>("[data-native-trigger]")) {
        trigger.removeAttribute("inert");
        trigger.removeAttribute("data-native-trigger");
      }
      this.#observeInput();
      const input = this.input;
      if (input?.files && input.files.length > 0 && this.#files.length === 0) {
        this.#files = [...input.files];
      }
      this.#sync();
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", settle, { once: true });
    } else queueMicrotask(settle);
  }

  disconnectedCallback(): void {
    this.removeEventListener("change", this.#onInputChange, true);
    this.removeEventListener("click", this.#onClick);
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("dragenter", this.#onDragEnter);
    this.removeEventListener("dragover", this.#onDragOver);
    this.removeEventListener("dragleave", this.#onDragLeave);
    this.removeEventListener("drop", this.#onDrop);
    this.removeEventListener("invalid", this.#onInvalid, true);
    this.removeEventListener("command", this.#onCommand);
    document.removeEventListener("reset", this.#onReset, true);
    this.#inputObserver?.disconnect();
    this.#observedInput = null;
    this.#setDragging(false);
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) return;
    if (this.disabled) this.#setDragging(false);
    this.#sync();
  }

  get #accept(): string {
    return this.getAttribute("accept") ?? this.input?.accept ?? "";
  }

  get #multiple(): boolean {
    return this.hasAttribute("multiple") || this.input?.multiple === true;
  }

  get #maxFileSize(): number {
    const raw = Number(this.getAttribute("max-file-size"));
    return Number.isFinite(raw) && raw > 0 ? raw : Infinity;
  }

  get #maxFiles(): number {
    const raw = Number(this.getAttribute("max-files"));
    if (!this.#multiple) return 1;
    return Number.isInteger(raw) && raw > 0 ? raw : Infinity;
  }

  get #removeLabel(): string {
    return (
      this.getAttribute("data-remove-label") ??
      defaultRemoveLabel(this.getAttribute("lang") ?? undefined)
    );
  }

  #own<E extends HTMLElement>(selector: string): E[] {
    return [...this.querySelectorAll<E>(selector)].filter(
      (el) => el.closest("lu-file-upload") === this,
    );
  }

  #focusTarget(): HTMLElement | null {
    const trigger = this.#own<HTMLButtonElement>("[data-trigger]").find((btn) => !btn.disabled);
    if (trigger) return trigger;
    const zone = this.dropzone;
    if (zone && zone.getAttribute("tabindex") === "0") return zone;
    return this.input;
  }

  #observeInput(): void {
    const input = this.input;
    if (input === this.#observedInput) return;
    this.#inputObserver?.disconnect();
    this.#observedInput = input;
    if (!input) return;
    this.#inputObserver = new MutationObserver(() => this.#syncFieldState());
    this.#inputObserver.observe(input, {
      attributes: true,
      attributeFilter: ["aria-invalid", "aria-describedby", "disabled"],
    });
  }

  #setDragging(dragging: boolean): void {
    if (!dragging) this.#dragDepth = 0;
    this.toggleAttribute("data-dragging", dragging);
    this.dropzone?.toggleAttribute("data-dragging", dragging);
  }

  #syncFieldState(): void {
    const input = this.input;
    const disabled = this.disabled;
    const invalid = input?.getAttribute("aria-invalid") === "true" || this.#hasRejection;
    this.toggleAttribute("data-disabled", disabled);
    this.toggleAttribute("data-invalid", invalid);
    const zone = this.dropzone;
    if (zone) {
      zone.toggleAttribute("data-disabled", disabled);
      zone.toggleAttribute("data-invalid", invalid);
    }
    const describedBy = input?.getAttribute("aria-describedby") ?? "";
    const target = this.#own<HTMLElement>("[data-trigger]")[0] ?? zone;
    if (target) {
      if (describedBy) {
        target.setAttribute("aria-describedby", describedBy);
        this.#syncedDescribedBy = describedBy;
      } else if (
        this.#syncedDescribedBy &&
        target.getAttribute("aria-describedby") === this.#syncedDescribedBy
      ) {
        target.removeAttribute("aria-describedby");
        this.#syncedDescribedBy = "";
      }
    }
    for (const button of this.#own<HTMLButtonElement>(
      "[data-trigger], [data-clear], [data-item-remove]",
    )) {
      if (disabled) setButtonDisabled(button, true);
      else if (!button.hasAttribute("data-own-disabled")) setButtonDisabled(button, false);
    }
  }

  #syncDropzone(): void {
    const zone = this.dropzone;
    if (!zone) return;
    const hasInteractive = [...zone.querySelectorAll(INTERACTIVE)].some(
      (el) => el !== zone && el.closest("lu-file-upload") === this,
    );
    if (!hasInteractive) {
      this.#managedRole = true;
      zone.setAttribute("role", "button");
      if (this.disabled) {
        zone.removeAttribute("tabindex");
        zone.setAttribute("aria-disabled", "true");
      } else {
        zone.setAttribute("tabindex", "0");
        zone.removeAttribute("aria-disabled");
      }
    } else if (this.#managedRole) {
      this.#managedRole = false;
      zone.removeAttribute("role");
      zone.removeAttribute("tabindex");
      zone.removeAttribute("aria-disabled");
    }
  }

  #syncAutoList(): void {
    const lists = this.#own<HTMLElement>("[data-list][data-auto-list]");
    if (lists.length === 0) return;
    const removeLabel = this.#removeLabel;
    const disabled = this.disabled;
    for (const list of lists) {
      const items = this.#files.map((file, index) => {
        const li = document.createElement("li");
        li.setAttribute("data-item", "");
        li.setAttribute("data-index", String(index));

        const name = document.createElement("span");
        name.setAttribute("data-item-name", "");
        name.textContent = file.name;

        const size = document.createElement("span");
        size.setAttribute("data-item-size", "");
        size.textContent = formatFileSize(file.size);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.setAttribute("data-item-remove", "");
        remove.setAttribute("aria-label", `${removeLabel} ${file.name}`);
        remove.disabled = disabled;

        li.append(name, size, remove);
        return li;
      });
      list.replaceChildren(...items);
      list.hidden = items.length === 0;
    }
  }

  #sync(): void {
    this.#observeInput();
    this.#syncDropzone();
    this.#syncAutoList();
    const empty = this.#files.length === 0;
    this.toggleAttribute("data-empty", empty);
    const selected = this.input?.closest("[data-picker]")?.querySelector("[data-selected]");
    if (selected) selected.textContent = this.#files.map((file) => file.name).join(", ");
    for (const clear of this.#own<HTMLElement>("[data-clear]")) clear.hidden = empty;
    this.#syncFieldState();
  }

  #commitFiles(notifyChange: boolean): void {
    const input = this.input;
    if (input) syncInputFiles(input, this.#files);
    this.#sync();
    if (notifyChange) {
      this.dispatchEvent(
        new CustomEvent<FileUploadFilesDetail>("fileschange", {
          detail: { files: [...this.#files] },
        }),
      );
      if (input) {
        this.#internalChange = true;
        try {
          input.dispatchEvent(new Event("change", { bubbles: true }));
        } finally {
          this.#internalChange = false;
        }
      }
    }
  }

  #handleIncoming(incoming: File[], fromDrop: boolean): void {
    if (this.disabled) return;
    const input = this.input;
    if (incoming.length === 0) {
      if (this.#files.length > 0) {
        this.#files = [];
        this.#hasRejection = false;
        if (input) syncInputFiles(input, this.#files);
        this.#sync();
        this.dispatchEvent(
          new CustomEvent<FileUploadFilesDetail>("fileschange", { detail: { files: [] } }),
        );
      }
      return;
    }

    const multiple = this.#multiple;
    const accept = this.#accept;
    const maxFileSize = this.#maxFileSize;
    const maxFiles = this.#maxFiles;
    const base = multiple ? [...this.#files] : [];
    const accepted: File[] = [];
    const rejected: FileUploadRejection[] = [];

    for (const file of incoming) {
      const errors: FileUploadRejectionCode[] = [];
      if (accept && !matchesAccept(file, accept)) errors.push("file-invalid-type");
      if (file.size > maxFileSize) errors.push("file-too-large");
      if (errors.length === 0) {
        if (base.length + accepted.length >= maxFiles) {
          errors.push("too-many-files");
        } else {
          accepted.push(file);
        }
      }
      if (errors.length > 0) rejected.push({ file, errors });
    }

    if (accepted.length > 0) {
      this.#files = [...base, ...accepted];
      this.#hasRejection = rejected.length > 0;
      if (input) syncInputFiles(input, this.#files);
      this.#sync();
      this.dispatchEvent(
        new CustomEvent<FileUploadFilesDetail>("fileaccept", { detail: { files: [...accepted] } }),
      );
      if (rejected.length > 0) {
        this.dispatchEvent(
          new CustomEvent<FileUploadRejectDetail>("filereject", {
            detail: { rejections: rejected },
          }),
        );
      }
      this.dispatchEvent(
        new CustomEvent<FileUploadFilesDetail>("fileschange", {
          detail: { files: [...this.#files] },
        }),
      );
      if (fromDrop && input) {
        this.#internalChange = true;
        try {
          input.dispatchEvent(new Event("change", { bubbles: true }));
        } finally {
          this.#internalChange = false;
        }
      }
    } else if (rejected.length > 0) {
      this.#hasRejection = true;
      if (input) syncInputFiles(input, this.#files);
      this.#sync();
      this.dispatchEvent(
        new CustomEvent<FileUploadRejectDetail>("filereject", { detail: { rejections: rejected } }),
      );
    }
  }

  #restoreFocus(removedIndex: number): void {
    queueMicrotask(() => {
      if (!this.isConnected) return;
      const active = document.activeElement;
      // Firefox and WebKit keep `document.activeElement` on a now-hidden Clear button until
      // layout, so only treat visible, enabled controls inside this element as keeping focus.
      if (
        active instanceof HTMLElement &&
        active !== document.body &&
        this.contains(active) &&
        !active.closest("[hidden]") &&
        !(active as HTMLButtonElement).disabled &&
        getComputedStyle(active).display !== "none" &&
        getComputedStyle(active).visibility !== "hidden"
      ) {
        return;
      }
      const buttons = this.#own<HTMLButtonElement>("[data-item-remove]").filter(
        (btn) => !btn.disabled,
      );
      if (removedIndex >= 0 && buttons.length > 0) {
        buttons[Math.min(removedIndex, buttons.length - 1)]?.focus();
      } else {
        this.#focusTarget()?.focus();
      }
    });
  }

  #indexOfItem(item: HTMLElement): number {
    if (item.hasAttribute("data-index")) {
      const idx = Number(item.getAttribute("data-index"));
      if (Number.isInteger(idx) && idx >= 0 && idx < this.#files.length) return idx;
    }
    const name = item.getAttribute("data-file-name");
    const size = item.getAttribute("data-file-size");
    const modified = item.getAttribute("data-file-modified");
    if (name !== null) {
      const found = this.#files.findIndex(
        (file) =>
          file.name === name &&
          (size === null || String(file.size) === size) &&
          (modified === null || String(file.lastModified) === modified),
      );
      if (found !== -1) return found;
    }
    return this.#own<HTMLElement>("[data-item]").indexOf(item);
  }

  #onInputChange = (event: Event) => {
    const input = this.input;
    if (!input || event.target !== input || this.#internalChange) return;
    this.#handleIncoming([...(input.files ?? [])], false);
  };

  #onClick = (event: MouseEvent) => {
    if (this.disabled) return;
    const target = event.target as Element | null;
    if (!target) return;

    const remove = target.closest<HTMLElement>("[data-item-remove]");
    if (remove && remove.closest("lu-file-upload") === this) {
      const item = remove.closest<HTMLElement>("[data-item]");
      if (item && item.closest("lu-file-upload") === this) {
        const index = this.#indexOfItem(item);
        if (index !== -1) this.removeFile(index);
      }
      return;
    }

    const clear = target.closest<HTMLElement>("[data-clear]");
    if (clear && clear.closest("lu-file-upload") === this) {
      this.clear();
      return;
    }

    const trigger = target.closest<HTMLElement>("[data-trigger]");
    if (trigger && trigger.closest("lu-file-upload") === this) {
      this.open();
      return;
    }

    const zone = this.dropzone;
    if (zone && zone.contains(target)) {
      const interactive = target.closest(INTERACTIVE);
      if (interactive && interactive !== zone) return;
      this.open();
    }
  };

  #onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    const zone = this.dropzone;
    if (!zone || event.target !== zone || zone.getAttribute("role") !== "button") return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.open();
    }
  };

  #onDragEnter = (event: DragEvent) => {
    const zone = this.dropzone;
    if (this.disabled || !zone || !zone.contains(event.target as Node)) return;
    event.preventDefault();
    this.#dragDepth++;
    this.#setDragging(true);
  };

  #onDragOver = (event: DragEvent) => {
    const zone = this.dropzone;
    if (!zone || !zone.contains(event.target as Node)) return;
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = this.disabled ? "none" : "copy";
    }
    if (!this.disabled && !this.hasAttribute("data-dragging")) {
      this.#setDragging(true);
    }
  };

  #onDragLeave = (event: DragEvent) => {
    const zone = this.dropzone;
    if (!zone || !zone.contains(event.target as Node)) return;
    this.#dragDepth = Math.max(0, this.#dragDepth - 1);
    const next = event.relatedTarget as Node | null;
    if (this.#dragDepth === 0 || (next !== null && !zone.contains(next))) {
      this.#setDragging(false);
    }
  };

  #onDrop = (event: DragEvent) => {
    const zone = this.dropzone;
    if (!zone || !zone.contains(event.target as Node)) return;
    event.preventDefault();
    this.#setDragging(false);
    if (this.disabled) return;
    const dropped = [...(event.dataTransfer?.files ?? [])];
    if (dropped.length > 0) this.#handleIncoming(dropped, true);
  };

  #onInvalid = (event: Event) => {
    const input = this.input;
    if (!input || event.target !== input) return;
    // The native file input is `display: none` when a trigger stands in for it:
    // prevent Chrome's "not focusable" console error and move focus to the visible control.
    const hidden = getComputedStyle(input).display === "none";
    if (hidden && !event.defaultPrevented) event.preventDefault();
    this.toggleAttribute("data-invalid", true);
    this.dropzone?.toggleAttribute("data-invalid", true);
    if (hidden) {
      queueMicrotask(() => {
        const form = input.form;
        if (form) {
          const elements = Object.getOwnPropertyDescriptor(
            HTMLFormElement.prototype,
            "elements",
          )!.get!.call(form) as HTMLFormControlsCollection;
          const first = [...(elements as unknown as HTMLInputElement[])].find(
            (el) => el.willValidate && !el.validity.valid,
          );
          if (first && first !== input) return;
        }
        this.#focusTarget()?.focus();
      });
    }
  };

  #onCommand = (event: Event) => {
    const command = (event as Event & { command?: string }).command;
    if (command === "--open") this.open();
    else if (command === "--clear") this.clear();
  };

  #onReset = (event: Event) => {
    if (this.input?.form !== event.target) return;
    setTimeout(() => {
      const hadFiles = this.#files.length > 0;
      this.#files = [];
      this.#hasRejection = false;
      this.#sync();
      if (hadFiles) {
        this.dispatchEvent(
          new CustomEvent<FileUploadFilesDetail>("fileschange", { detail: { files: [] } }),
        );
      }
    });
  };
}

if (!customElements.get("lu-file-upload")) {
  customElements.define("lu-file-upload", FileUploadElement);
}
