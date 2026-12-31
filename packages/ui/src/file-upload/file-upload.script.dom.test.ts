// @vitest-environment happy-dom
// DOM behaviour tests for `<lu-file-upload>` (TASK-635): drag-and-drop state, client-side
// accept/maxFileSize/maxFiles validation, rejection events, DataTransfer syncing, item removal,
// Clear, keyboard activation, and Field state mirroring.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type {
  FileUploadElement,
  FileUploadFilesDetail,
  FileUploadRejectDetail,
} from "./file-upload.script.ts";

beforeAll(async () => {
  await import("./file-upload.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function makeFile(name: string, size: number, type = "text/plain"): File {
  return new File([new Uint8Array(size)], name, { type });
}

function makeDropEvent(type: string, files: File[] = [], relatedTarget: Node | null = null): Event {
  const event = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
  const dataTransfer = {
    files,
    dropEffect: "none",
  };
  Object.defineProperty(event, "dataTransfer", { value: dataTransfer });
  Object.defineProperty(event, "relatedTarget", { value: relatedTarget });
  return event;
}

async function mount(html: string): Promise<FileUploadElement> {
  document.body.innerHTML = html;
  const el = document.querySelector<FileUploadElement>("lu-file-upload")!;
  await Promise.resolve();
  return el;
}

describe("<lu-file-upload>", () => {
  it("activates only a trigger made inert for the native picker", async () => {
    const root = await mount(`<lu-file-upload>
      <button data-trigger inert data-native-trigger>Choose</button>
      <button data-trigger inert>Unavailable</button>
      <input type="file">
    </lu-file-upload>`);
    const [picker, unavailable] = root.querySelectorAll("button");
    expect(picker!.hasAttribute("inert")).toBe(false);
    expect(unavailable!.hasAttribute("inert")).toBe(true);
  });

  it("keeps the picker row in sync without a list or trigger", async () => {
    const root = await mount(`<lu-file-upload multiple>
      <span data-picker><input type="file"><span data-selected></span></span>
    </lu-file-upload>`);
    const selected = root.querySelector("[data-selected]")!;
    root.files = [makeFile("a.txt", 1), makeFile("<b>.txt", 2)];
    expect(selected.textContent).toBe("a.txt, <b>.txt");
    expect(selected.childElementCount).toBe(0);
    root.removeFile(0);
    expect(selected.textContent).toBe("<b>.txt");
    root.clear();
    expect(selected.textContent).toBe("");
  });

  it("names removal buttons in the document language unless overridden", async () => {
    document.documentElement.lang = "es";
    try {
      for (const [attrs, label] of [
        ["", "Quitar"],
        ['lang="fr"', "Supprimer"],
        ['lang="fr" data-remove-label="Delete"', "Delete"],
      ]) {
        const el = await mount(`<lu-file-upload ${attrs}>
          <input type="file" />
          <ul data-list data-auto-list></ul>
        </lu-file-upload>`);
        el.files = [makeFile("note.txt", 1)];
        expect(el.querySelector("[data-item-remove]")?.getAttribute("aria-label")).toBe(
          `${label} note.txt`,
        );
      }
    } finally {
      document.documentElement.removeAttribute("lang");
    }
  });

  it("toggles data-dragging without flickering across child elements", async () => {
    const el = await mount(`
      <lu-file-upload>
        <div data-dropzone><p>Drop here</p></div>
        <input type="file" aria-label="Files" />
      </lu-file-upload>
    `);
    const zone = el.querySelector<HTMLElement>("[data-dropzone]")!;
    const p = zone.querySelector("p")!;

    zone.dispatchEvent(makeDropEvent("dragenter"));
    expect(el.hasAttribute("data-dragging")).toBe(true);
    expect(zone.hasAttribute("data-dragging")).toBe(true);

    // Entering a child increments depth; leaving the parent into the child keeps dragging on.
    p.dispatchEvent(makeDropEvent("dragenter"));
    zone.dispatchEvent(makeDropEvent("dragleave", [], p));
    expect(zone.hasAttribute("data-dragging")).toBe(true);

    // Leaving completely clears data-dragging.
    p.dispatchEvent(makeDropEvent("dragleave", [], document.body));
    expect(el.hasAttribute("data-dragging")).toBe(false);
    expect(zone.hasAttribute("data-dragging")).toBe(false);
  });

  it("validates accept, maxFileSize, and maxFiles and dispatches events", async () => {
    const el = await mount(`
      <lu-file-upload accept="image/*,.pdf" multiple max-file-size="100" max-files="2">
        <div data-dropzone>Drop</div>
        <input type="file" multiple aria-label="Files" />
        <ul data-list data-auto-list hidden></ul>
        <button type="button" data-clear hidden>Clear</button>
      </lu-file-upload>
    `);
    const zone = el.querySelector<HTMLElement>("[data-dropzone]")!;
    const accepted: File[][] = [];
    const rejected: FileUploadRejectDetail[] = [];
    const changed: File[][] = [];
    el.addEventListener("fileaccept", (e) =>
      accepted.push((e as CustomEvent<FileUploadFilesDetail>).detail.files),
    );
    el.addEventListener("filereject", (e) =>
      rejected.push((e as CustomEvent<FileUploadRejectDetail>).detail),
    );
    el.addEventListener("fileschange", (e) =>
      changed.push((e as CustomEvent<FileUploadFilesDetail>).detail.files),
    );

    const png = makeFile("photo.png", 50, "image/png");
    const bigTxt = makeFile("notes.txt", 200, "text/plain");
    const pdf = makeFile("doc.pdf", 80, "application/pdf");
    const extraPng = makeFile("extra.png", 40, "image/png");

    zone.dispatchEvent(makeDropEvent("drop", [png, bigTxt, pdf, extraPng]));

    expect(el.files.map((f) => f.name)).toEqual(["photo.png", "doc.pdf"]);
    expect(accepted).toHaveLength(1);
    expect(accepted[0]!.map((f) => f.name)).toEqual(["photo.png", "doc.pdf"]);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]!.rejections).toEqual([
      { file: bigTxt, errors: ["file-invalid-type", "file-too-large"] },
      { file: extraPng, errors: ["too-many-files"] },
    ]);
    expect(changed).toHaveLength(1);
    expect(el.hasAttribute("data-invalid")).toBe(true);
    expect(el.querySelectorAll("[data-item]")).toHaveLength(2);
    expect(el.querySelector<HTMLElement>("[data-clear]")!.hidden).toBe(false);
  });

  it("removes individual files, clears all, and syncs native input.files when DataTransfer exists", async () => {
    const el = await mount(`
      <lu-file-upload multiple>
        <div data-dropzone>Drop</div>
        <input type="file" multiple aria-label="Files" />
        <ul data-list data-auto-list hidden></ul>
        <button type="button" data-clear hidden>Clear</button>
      </lu-file-upload>
    `);
    const zone = el.querySelector<HTMLElement>("[data-dropzone]")!;
    const a = makeFile("a.txt", 12);
    const b = makeFile("b.txt", 1024);

    // Mock DataTransfer if happy-dom does not provide a writable FileList.
    const input = el.input!;
    const filesSetter = vi.fn();
    const originalDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files");
    if (typeof DataTransfer === "undefined") {
      vi.stubGlobal(
        "DataTransfer",
        class {
          #list: File[] = [];
          items = { add: (file: File) => this.#list.push(file) };
          get files() {
            return this.#list;
          }
        },
      );
      Object.defineProperty(input, "files", {
        configurable: true,
        get: () => [],
        set: filesSetter,
      });
    }

    try {
      zone.dispatchEvent(makeDropEvent("drop", [a, b]));
      expect(el.files.map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
      expect(el.querySelector("[data-item-size]")!.textContent).toBe("12 B");

      // Click remove on the first item.
      el.querySelector<HTMLButtonElement>("[data-item-remove]")!.click();
      expect(el.files.map((f) => f.name)).toEqual(["b.txt"]);
      expect(el.querySelector("[data-item-size]")!.textContent).toBe("1 KB");

      if (filesSetter.mock.calls.length > 0) {
        const lastSynced = filesSetter.mock.calls.at(-1)![0] as File[];
        expect(lastSynced.map((f) => f.name)).toEqual(["b.txt"]);
      } else {
        expect([...(input.files ?? [])].map((f) => f.name)).toEqual(["b.txt"]);
      }

      // Click clear while Clear holds focus (Firefox/WebKit keep activeElement on the now-hidden
      // button until layout): focus must move back to the dropzone/trigger.
      const clear = el.querySelector<HTMLButtonElement>("[data-clear]")!;
      clear.focus();
      clear.click();
      expect(el.files).toEqual([]);
      expect(el.hasAttribute("data-empty")).toBe(true);
      expect(el.querySelector<HTMLElement>("[data-list]")!.hidden).toBe(true);
      expect(clear.hidden).toBe(true);
      await Promise.resolve();
      expect(document.activeElement).toBe(el.dropzone);
    } finally {
      if (originalDesc) vi.unstubAllGlobals();
    }
  });

  it("makes a buttonless dropzone keyboard accessible and preserves author aria-describedby on Trigger", async () => {
    const simple = await mount(`
      <lu-file-upload>
        <div data-dropzone>Drop or press Enter</div>
        <input type="file" aria-label="Files" />
      </lu-file-upload>
    `);
    const zone = simple.querySelector<HTMLElement>("[data-dropzone]")!;
    expect(zone.getAttribute("role")).toBe("button");
    expect(zone.getAttribute("tabindex")).toBe("0");

    const openSpy = vi.spyOn(simple.input!, "click").mockImplementation(() => {});
    zone.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    zone.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(openSpy).toHaveBeenCalledTimes(2);

    const withTrigger = await mount(`
      <lu-file-upload>
        <div data-dropzone>
          <button type="button" data-trigger aria-describedby="custom-help">Pick</button>
        </div>
        <input type="file" aria-label="Files" />
      </lu-file-upload>
    `);
    const trigger = withTrigger.querySelector<HTMLButtonElement>("[data-trigger]")!;
    const triggerZone = withTrigger.querySelector<HTMLElement>("[data-dropzone]")!;
    expect(triggerZone.hasAttribute("role")).toBe(false);
    expect(trigger.getAttribute("aria-describedby")).toBe("custom-help");

    // Mirror Field's aria-describedby once set on the input.
    withTrigger.input!.setAttribute("aria-describedby", "field-desc");
    await Promise.resolve();
    expect(trigger.getAttribute("aria-describedby")).toBe("field-desc");

    // Removing Field's aria-describedby clears only the value we mirrored.
    withTrigger.input!.removeAttribute("aria-describedby");
    await Promise.resolve();
    expect(trigger.hasAttribute("aria-describedby")).toBe(false);
  });

  it("clears files on native form reset", async () => {
    document.body.innerHTML = `
      <form>
        <lu-file-upload>
          <div data-dropzone>Drop</div>
          <input type="file" />
          <ul data-list data-auto-list hidden></ul>
        </lu-file-upload>
      </form>
    `;
    const form = document.querySelector("form")!;
    const el = document.querySelector<FileUploadElement>("lu-file-upload")!;
    await Promise.resolve();

    el.dropzone!.dispatchEvent(makeDropEvent("drop", [makeFile("reset.txt", 10)]));
    expect(el.files).toHaveLength(1);

    const changed: File[][] = [];
    el.addEventListener("fileschange", (e) =>
      changed.push((e as CustomEvent<FileUploadFilesDetail>).detail.files),
    );
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(el.files).toEqual([]);
    expect(changed.at(-1)).toEqual([]);
  });
});
