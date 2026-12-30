// @vitest-environment happy-dom
// Editable's client script (TASK-648): click/dblclick/focus/none activation + unconditional
// keyboard Enter/Space preview activation, selectOnFocus, IME isComposing/keyCode 229 guard,
// Editable.Input Enter vs Editable.Textarea newline + Cmd/Ctrl+Enter commit, Escape dialog
// isolation (preventDefault + stopPropagation) + revert + focus restoration, pointerdown-guarded
// Cancel/Submit blur race (macOS Safari/Firefox), form reset, dynamic Field/fieldset
// disabled/readonly/invalid syncing, and autoResize fallback.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EditableElement,
  type EditableEditChangeDetail,
  type EditableValueEventDetail,
} from "./editable.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
  vi.restoreAllMocks();
});

async function mount(html: string): Promise<EditableElement> {
  document.body.innerHTML = html;
  await Promise.resolve();
  return document.body.querySelector("lu-editable") as EditableElement;
}

describe("Editable client script", () => {
  it("enters edit mode on Preview click, commits on Enter, and updates preview", async () => {
    const host = await mount(`
      <lu-editable placeholder="Untitled">
        <div data-area>
          <span data-preview tabindex="0">Initial title</span>
          <input type="text" data-input value="Initial title" placeholder="Untitled" />
        </div>
        <div data-control>
          <button type="button" data-action="edit"></button>
          <button type="button" data-action="submit"></button>
          <button type="button" data-action="cancel"></button>
        </div>
      </lu-editable>
    `);

    const editEvents: boolean[] = [];
    const commits: string[] = [];
    host.addEventListener("editchange", (e) => {
      editEvents.push((e as CustomEvent<EditableEditChangeDetail>).detail.editing);
    });
    host.addEventListener("valuecommit", (e) => {
      commits.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });

    host.preview!.click();
    expect(host.editing).toBe(true);
    expect(host.hasAttribute("data-editing")).toBe(true);
    expect(document.activeElement).toBe(host.input);
    expect(editEvents).toEqual([true]);

    host.input!.value = "Updated title";
    host.input!.dispatchEvent(new Event("input", { bubbles: true }));
    host.input!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );

    expect(host.editing).toBe(false);
    expect(host.hasAttribute("data-editing")).toBe(false);
    expect(host.preview!.textContent).toBe("Updated title");
    expect(host.preview!.hasAttribute("data-placeholder-shown")).toBe(false);
    expect(document.activeElement).toBe(host.preview);
    expect(commits).toEqual(["Updated title"]);
    expect(editEvents).toEqual([true, false]);
  });

  it("supports activationMode='dblclick', 'focus', and 'none', while keyboard Enter/Space always works unless 'none'", async () => {
    const dblHost = await mount(`
      <lu-editable activation-mode="dblclick">
        <div data-area>
          <span data-preview tabindex="0">Double click me</span>
          <input type="text" data-input value="Double click me" />
        </div>
      </lu-editable>
    `);
    // Single click does NOT enter edit mode in dblclick mode.
    dblHost.preview!.click();
    expect(dblHost.editing).toBe(false);

    // Keyboard Enter on focused Preview DOES enter edit mode (WCAG 2.1.1).
    dblHost.preview!.focus();
    dblHost.preview!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(dblHost.editing).toBe(true);
    dblHost.revert(true);
    expect(dblHost.editing).toBe(false);

    // Double click enters edit mode.
    dblHost.preview!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    expect(dblHost.editing).toBe(true);

    // Focus activation mode: focusing enters edit mode, but Escape focus return does NOT re-enter!
    const focusHost = await mount(`
      <lu-editable activation-mode="focus">
        <div data-area>
          <span data-preview tabindex="0">Focus me</span>
          <input type="text" data-input value="Focus me" />
        </div>
      </lu-editable>
    `);
    focusHost.preview!.focus();
    expect(focusHost.editing).toBe(true);
    focusHost.input!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(focusHost.editing).toBe(false);
    expect(document.activeElement).toBe(focusHost.preview);

    // None activation mode: Preview is not focusable; EditTrigger enters edit mode.
    const noneHost = await mount(`
      <lu-editable activation-mode="none">
        <div data-area>
          <span data-preview>Button only</span>
          <input type="text" data-input value="Button only" />
        </div>
        <div data-control>
          <button type="button" data-action="edit"></button>
        </div>
      </lu-editable>
    `);
    expect(noneHost.preview!.hasAttribute("tabindex")).toBe(false);
    noneHost.preview!.click();
    expect(noneHost.editing).toBe(false);
    noneHost.editTrigger!.click();
    expect(noneHost.editing).toBe(true);
    // Focus restores to EditTrigger when Preview is not focusable.
    noneHost.revert(true);
    expect(document.activeElement).toBe(noneHost.editTrigger);
  });

  it("ignores Enter while IME is composing (isComposing or keyCode === 229)", async () => {
    const host = await mount(`
      <lu-editable>
        <div data-area>
          <span data-preview tabindex="0">日本語</span>
          <input type="text" data-input value="日本語" />
        </div>
      </lu-editable>
    `);
    host.edit();
    const commits: string[] = [];
    host.addEventListener("valuecommit", (e) => {
      commits.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });

    host.input!.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(host.editing).toBe(true);
    expect(commits).toEqual([]);

    // Safari reports keyCode 229 on the committing Enter keydown.
    const safariEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(safariEnter, "keyCode", { value: 229 });
    host.input!.dispatchEvent(safariEnter);
    expect(host.editing).toBe(true);
    expect(commits).toEqual([]);

    // Regular Enter after composition finishes commits.
    host.input!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(host.editing).toBe(false);
    expect(commits).toEqual(["日本語"]);
  });

  it("stops Escape propagation inside <dialog>, reverts value, and restores focus to Preview", async () => {
    document.body.innerHTML = `
      <dialog open>
        <lu-editable>
          <div data-area>
            <span data-preview tabindex="0">Original</span>
            <input type="text" data-input value="Original" />
          </div>
        </lu-editable>
      </dialog>
    `;
    await Promise.resolve();
    const dialog = document.querySelector("dialog")!;
    const host = dialog.querySelector("lu-editable") as EditableElement;
    let dialogSawEscape = false;
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "Escape") dialogSawEscape = true;
    });

    const reverts: string[] = [];
    host.addEventListener("valuerevert", (e) => {
      reverts.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });

    host.edit();
    host.input!.value = "Unsaved draft";
    host.input!.dispatchEvent(new Event("input", { bubbles: true }));

    const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    host.input!.dispatchEvent(esc);

    expect(esc.defaultPrevented).toBe(true);
    expect(dialogSawEscape).toBe(false);
    expect(host.editing).toBe(false);
    expect(host.value).toBe("Original");
    expect(host.preview!.textContent).toBe("Original");
    expect(reverts).toEqual(["Original"]);
    expect(document.activeElement).toBe(host.preview);
  });

  it("prevents macOS Safari/Firefox blur-commit race when clicking CancelTrigger or SubmitTrigger", async () => {
    const host = await mount(`
      <lu-editable submit-mode="both">
        <div data-area>
          <span data-preview tabindex="0">Keep me</span>
          <input type="text" data-input value="Keep me" />
        </div>
        <div data-control>
          <button type="button" data-action="edit"></button>
          <button type="button" data-action="submit"></button>
          <button type="button" data-action="cancel"></button>
        </div>
      </lu-editable>
    `);

    const commits: string[] = [];
    const reverts: string[] = [];
    host.addEventListener("valuecommit", (e) => {
      commits.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });
    host.addEventListener("valuerevert", (e) => {
      reverts.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });

    host.edit();
    host.input!.value = "Should discard";
    host.input!.dispatchEvent(new Event("input", { bubbles: true }));

    // Simulate Safari/Firefox on macOS: pointerdown on CancelTrigger -> input fires focusout
    // with relatedTarget === null -> click fires on CancelTrigger.
    host.cancelTrigger!.dispatchEvent(
      new PointerEvent("pointerdown", { button: 0, bubbles: true, cancelable: true }),
    );
    host.input!.dispatchEvent(new FocusEvent("focusout", { relatedTarget: null, bubbles: true }));
    expect(host.editing).toBe(true);
    expect(commits).toEqual([]);

    host.cancelTrigger!.click();
    expect(host.editing).toBe(false);
    expect(host.value).toBe("Keep me");
    expect(commits).toEqual([]);
    expect(reverts).toEqual(["Keep me"]);

    // Genuine blur outside `<lu-editable>` commits cleanly.
    host.edit();
    host.input!.value = "Blur saved";
    host.input!.dispatchEvent(new FocusEvent("focusout", { relatedTarget: null, bubbles: true }));
    expect(host.editing).toBe(false);
    expect(host.value).toBe("Blur saved");
    expect(commits).toEqual(["Blur saved"]);
  });

  it("lets Editable.Textarea insert newlines on plain Enter and commits on Ctrl+Enter / Cmd+Enter", async () => {
    const host = await mount(`
      <lu-editable>
        <div data-area>
          <span data-preview tabindex="0">Line 1</span>
          <textarea data-input>Line 1</textarea>
        </div>
      </lu-editable>
    `);

    const commits: string[] = [];
    host.addEventListener("valuecommit", (e) => {
      commits.push((e as CustomEvent<EditableValueEventDetail>).detail.value);
    });

    host.edit();
    const plainEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    host.input!.dispatchEvent(plainEnter);
    expect(plainEnter.defaultPrevented).toBe(false);
    expect(host.editing).toBe(true);

    host.input!.value = "Line 1\nLine 2";
    const ctrlEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    host.input!.dispatchEvent(ctrlEnter);
    expect(ctrlEnter.defaultPrevented).toBe(true);
    expect(host.editing).toBe(false);
    expect(commits).toEqual(["Line 1\nLine 2"]);

    // Cmd+Enter also commits.
    host.edit();
    host.input!.value = "Line 1\nLine 2\nLine 3";
    const metaEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      metaKey: true,
      bubbles: true,
      cancelable: true,
    });
    host.input!.dispatchEvent(metaEnter);
    expect(metaEnter.defaultPrevented).toBe(true);
    expect(host.editing).toBe(false);
    expect(commits).toEqual(["Line 1\nLine 2", "Line 1\nLine 2\nLine 3"]);
  });

  it("resets value and preview on native form reset and syncs Field/fieldset invalid & disabled states", async () => {
    document.body.innerHTML = `
      <form>
        <fieldset id="fs">
          <lu-editable lang="de" placeholder="Leer">
            <div data-area>
              <span data-preview tabindex="0">Start</span>
              <input type="text" data-input value="Start" placeholder="Leer" />
            </div>
            <div data-control>
              <button type="button" data-action="edit"></button>
              <button type="button" data-action="submit"></button>
              <button type="button" data-action="cancel"></button>
            </div>
          </lu-editable>
        </fieldset>
      </form>
    `;
    await Promise.resolve();
    const form = document.querySelector("form")!;
    const fieldset = document.getElementById("fs") as HTMLFieldSetElement;
    const host = form.querySelector("lu-editable") as EditableElement;

    // Localized German button labels applied on connect.
    expect(host.editTrigger!.getAttribute("aria-label")).toBe("Bearbeiten");
    expect(host.submitTrigger!.getAttribute("aria-label")).toBe("Speichern");
    expect(host.cancelTrigger!.getAttribute("aria-label")).toBe("Abbrechen");

    // Edit and commit, then reset the form.
    host.edit();
    host.input!.value = "Changed";
    host.commit();
    expect(host.preview!.textContent).toBe("Changed");

    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(host.value).toBe("Start");
    expect(host.preview!.textContent).toBe("Start");

    // Invalid state syncs via MutationObserver.
    host.input!.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(true);

    // Enclosing <fieldset disabled> disables Editable and its triggers.
    fieldset.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);
    expect(host.preview!.hasAttribute("tabindex")).toBe(false);
    expect(host.editTrigger!.disabled).toBe(true);

    fieldset.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);
    expect(host.preview!.getAttribute("tabindex")).toBe("0");
    expect(host.editTrigger!.disabled).toBe(false);
  });
});
