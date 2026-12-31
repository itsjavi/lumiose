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
  type EditableEditingChangeDetail,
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
          <span data-preview>Initial title</span>
          <input type="text" data-input value="Initial title" placeholder="Untitled" />
        </div>
        <div data-control>
          <button type="button" data-action="edit"></button>
          <button type="button" data-action="submit"></button>
          <button type="button" data-action="cancel"></button>
        </div>
      </lu-editable>
    `);

    const obsolete = vi.fn();
    host.addEventListener("editchange", obsolete);
    host.addEventListener("valuecommit", obsolete);
    const editEvents: boolean[] = [];
    const commits: string[] = [];
    host.addEventListener("editingchange", (e) => {
      editEvents.push((e as CustomEvent<EditableEditingChangeDetail>).detail.editing);
    });
    host.addEventListener("valuecommitted", (e) => {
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
    expect(host.preview!.hasAttribute("data-placeholder")).toBe(false);
    // With an EditTrigger rendered, focus returns to it: it is the field's one tab stop.
    expect(document.activeElement).toBe(host.editTrigger);
    expect(commits).toEqual(["Updated title"]);
    expect(editEvents).toEqual([true, false]);
    expect(obsolete).not.toHaveBeenCalled();
  });

  it("supports activationMode='dblclick', 'focus', and 'none', while keyboard Enter/Space always works unless 'none'", async () => {
    const dblHost = await mount(`
      <lu-editable activation-mode="dblclick">
        <div data-area>
          <span data-preview>Double click me</span>
          <input type="text" data-input value="Double click me" />
        </div>
      </lu-editable>
    `);
    // A single pointer click does NOT enter edit mode in dblclick mode...
    dblHost.preview!.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    expect(dblHost.editing).toBe(false);
    // ...but a screen reader activating the role="button" preview (a click with detail 0) does.
    dblHost.preview!.click();
    expect(dblHost.editing).toBe(true);
    dblHost.revert(false);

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
          <span data-preview>Focus me</span>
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
          <span data-preview>日本語</span>
          <input type="text" data-input value="日本語" />
        </div>
      </lu-editable>
    `);
    host.edit();
    const commits: string[] = [];
    host.addEventListener("valuecommitted", (e) => {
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
            <span data-preview>Original</span>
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
          <span data-preview>Keep me</span>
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
    host.addEventListener("valuecommitted", (e) => {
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
          <span data-preview>Line 1</span>
          <textarea data-input>Line 1</textarea>
        </div>
      </lu-editable>
    `);

    const commits: string[] = [];
    host.addEventListener("valuecommitted", (e) => {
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
              <span data-preview>Start</span>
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
    // With an EditTrigger, the trigger is the tab stop and the preview stays out (TASK-660).
    expect(host.preview!.hasAttribute("tabindex")).toBe(false);
    expect(host.editTrigger!.disabled).toBe(false);
  });
});

// TASK-660: one tab stop per action, and a role, a name and an editing cue for the preview.
const field = (attrs: string, trigger: boolean) => `
  <lu-editable id="ed" ${attrs}>
    <label data-label id="ed-label" for="ed-input">Document title</label>
    <div data-area>
      <span data-preview id="ed-preview">Q4 Launch Plan</span>
      <input type="text" data-input id="ed-input" value="Q4 Launch Plan" />
    </div>
    ${trigger ? '<div data-control><button type="button" data-action="edit" id="ed-edit"></button></div>' : ""}
    <span hidden data-hint id="ed-hint">Edit</span>
  </lu-editable>
`;
const semantics = (el: Element) => ({
  role: el.getAttribute("role"),
  tabindex: el.getAttribute("tabindex"),
  labelledby: el.getAttribute("aria-labelledby"),
  describedby: el.getAttribute("aria-describedby"),
});

describe("Editable preview semantics", () => {
  const none = { role: null, tabindex: null, labelledby: null, describedby: null };

  it("with an EditTrigger, takes the preview out of the tab order and names the trigger after the label", async () => {
    for (const mode of ["click", "dblclick", "focus", "none"]) {
      const host = await mount(field(`activation-mode="${mode}"`, true));
      expect(semantics(host.preview!), mode).toEqual(none);
      expect(host.editTrigger!.getAttribute("aria-label")).toBe("Edit");
      expect(host.editTrigger!.getAttribute("aria-labelledby")).toBe("ed-edit ed-label");
    }
  });

  it("with an EditTrigger, a pointer still activates the preview in click and focus modes", async () => {
    for (const mode of ["click", "focus"]) {
      const host = await mount(field(`activation-mode="${mode}"`, true));
      host.preview!.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
      expect(host.editing, mode).toBe(true);
      host.commit(true);
      expect(document.activeElement).toBe(host.editTrigger);
    }
  });

  it("without an EditTrigger, makes an activatable preview a named, described button tab stop", async () => {
    for (const mode of ["click", "dblclick", "focus"]) {
      const host = await mount(field(`activation-mode="${mode}"`, false));
      expect(semantics(host.preview!), mode).toEqual({
        role: "button",
        tabindex: "0",
        labelledby: "ed-label ed-preview",
        describedby: "ed-hint",
      });
    }
    const host = await mount(field("", false));
    for (const key of ["Enter", " "]) {
      const press = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      host.preview!.dispatchEvent(press);
      expect(press.defaultPrevented).toBe(true);
      expect(host.editing).toBe(true);
      host.revert(true);
      expect(document.activeElement).toBe(host.preview);
    }
  });

  it("gives no button semantics or tab stop for activationMode='none', readOnly, or disabled", async () => {
    expect(semantics((await mount(field('activation-mode="none"', false))).preview!)).toEqual(none);

    const readOnly = await mount(field("", false));
    readOnly.input!.readOnly = true;
    readOnly.input!.setAttribute("readonly", "");
    await Promise.resolve();
    expect(semantics(readOnly.preview!)).toEqual(none);

    const disabled = await mount(field("", false));
    disabled.input!.setAttribute("disabled", "");
    await Promise.resolve();
    expect(semantics(disabled.preview!)).toEqual(none);
    disabled.input!.removeAttribute("disabled");
    await Promise.resolve();
    expect(semantics(disabled.preview!).role).toBe("button");
  });

  it("follows activation-mode changes and an EditTrigger added later", async () => {
    const host = await mount(field("", false));
    host.activationMode = "none";
    expect(semantics(host.preview!)).toEqual(none);
    host.activationMode = "click";
    expect(semantics(host.preview!).tabindex).toBe("0");

    host.insertAdjacentHTML(
      "beforeend",
      '<div data-control><button type="button" data-action="edit"></button></div>',
    );
    await Promise.resolve();
    expect(semantics(host.preview!)).toEqual(none);
    const trigger = host.editTrigger!;
    expect(trigger.id).not.toBe("");
    expect(trigger.getAttribute("aria-labelledby")).toBe(`${trigger.id} ed-label`);
  });

  it("names the preview from a Field's labelledby and carries its description and error", async () => {
    const host = await mount(`
      <lu-editable>
        <span id="f-label">Project name</span>
        <div data-area>
          <span data-preview id="f-preview">Lumiose</span>
          <input type="text" data-input aria-labelledby="f-label" aria-describedby="f-description" value="Lumiose" />
        </div>
        <span hidden data-hint id="f-hint">Edit</span>
      </lu-editable>
    `);
    expect(semantics(host.preview!)).toMatchObject({
      labelledby: "f-label f-preview",
      describedby: "f-hint f-description",
    });
    host.input!.setAttribute("aria-describedby", "f-description f-error");
    await Promise.resolve();
    expect(host.preview!.getAttribute("aria-describedby")).toBe("f-hint f-description f-error");
  });

  it("keeps a caller's tabindex and aria-label, and localizes the hint", async () => {
    const host = await mount(`
      <lu-editable lang="es">
        <label data-label for="c-input">Título</label>
        <div data-area>
          <span data-preview tabindex="-1" aria-label="Título del documento">Plan</span>
          <input type="text" data-input id="c-input" value="Plan" />
        </div>
        <span hidden data-hint>Edit</span>
      </lu-editable>
    `);
    expect(host.preview!.getAttribute("tabindex")).toBe("-1");
    expect(host.preview!.getAttribute("role")).toBe("button");
    expect(host.preview!.hasAttribute("aria-labelledby")).toBe(false);
    const hint = host.querySelector("[data-hint]")!;
    expect(hint.textContent).toBe("Editar");
    expect(host.preview!.getAttribute("aria-describedby")).toBe(hint.id);
    // A label without an id gets one so the preview can point at it.
    expect(host.querySelector("label")!.id).not.toBe("");
  });
});
