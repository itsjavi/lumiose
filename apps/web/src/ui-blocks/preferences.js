(() => {
  const root = document.currentScript.parentElement;
  const form = root.querySelector("form");
  const { display, email, bio, updates, frequency } = form.elements;
  const editable = form.querySelector("lu-editable");
  const topics = [...form.querySelectorAll('input[name="topics"]')];
  const panel = form.querySelector("details");
  const discard = form.querySelector('footer [type="button"]');
  const status = form.querySelector('footer [role="status"]');

  function values() {
    return {
      display: display.value,
      email: email.value,
      bio: bio.value,
      updates: updates.checked,
      frequency: frequency.value,
      topics: topics.filter((box) => box.checked).map((box) => box.value),
    };
  }

  let saved = values();
  let open = panel.open;
  let restoring = false;

  function render(draft, message) {
    const initials = draft.display
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("");
    form.querySelector("[data-initials]").textContent = initials.toUpperCase() || "NR";
    for (const group of form.querySelectorAll('fieldset[role="radiogroup"], details fieldset')) {
      group.disabled = !draft.updates;
    }
    discard.disabled = JSON.stringify(draft) === JSON.stringify(saved);
    status.textContent = discard.disabled && message === "Unsaved changes" ? "No changes" : message;
  }

  function update(message = "") {
    if (restoring) return;
    const draft = values();
    render(draft, message);
    root.dispatchEvent(
      new CustomEvent("preferenceschange", {
        bubbles: true,
        detail: { saved, draft, open, message },
      }),
    );
  }

  function restore(draft) {
    restoring = true;
    editable.value = draft.display;
    bio.value = draft.bio;
    updates.checked = draft.updates;
    frequency.value = draft.frequency;
    for (const box of topics) box.checked = draft.topics.includes(box.value);
    if (email.value !== draft.email) {
      email.value = draft.email;
      // Let Field update its inline validation without submitting or moving focus.
      email.dispatchEvent(new Event("input", { bubbles: true }));
    }
    restoring = false;
  }

  root.addEventListener("preferencesload", ({ detail }) => {
    saved = detail.saved;
    open = detail.open;
    panel.open = open;
    restore(detail.draft);
    render(detail.draft, detail.message);
  });
  form.addEventListener("input", () => update("Unsaved changes"));
  editable.addEventListener("valuerevert", () => update("Name restored"));
  panel.addEventListener("toggle", () => {
    if (panel.open === open) return;
    open = panel.open;
    update(status.textContent);
  });
  discard.addEventListener("click", () => {
    restore(saved);
    update("Changes discarded");
    email.focus();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saved = values();
    update("Saved for this visit");
  });
})();
