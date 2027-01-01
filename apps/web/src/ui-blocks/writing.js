(() => {
  const root = document.currentScript.parentElement;
  const find = (selector) => root.querySelector(selector);
  const title = find("input");
  const note = find("textarea");
  const editor = find(".notes-editor");
  const edit = find("[data-edit]");
  const error = find("[role=alert]");
  const story = find("article h2");

  function render(preview, validate = false) {
    editor.hidden = preview;
    edit.hidden = !preview;
    story.textContent = title.value.trim() || "Untitled";
    find("[data-note]").textContent = note.value;
    const words = note.value.match(/\S+/g)?.length ?? 0;
    find("[data-words]").textContent = `${words} ${words === 1 ? "word" : "words"}`;
    const missing = validate && [title, note].find((field) => !field.value.trim());
    error.hidden = !missing;
    error.textContent = missing ? "Add a headline and release note to preview." : "";
    for (const field of [title, note])
      field.setAttribute("aria-invalid", String(field === missing));
  }

  function change(preview, validate = false) {
    render(preview, validate);
    root.dispatchEvent(
      new CustomEvent("writingchange", {
        bubbles: true,
        detail: { title: title.value, note: note.value, preview, validate },
      }),
    );
  }
  root.addEventListener("input", () => change(false));
  find("[data-preview]").addEventListener("click", () => {
    const missing = [title, note].find((field) => !field.value.trim());
    change(!missing, true);
    (missing || story).focus();
  });
  edit.addEventListener("click", () => {
    change(false);
    title.focus();
  });
  // Keep the host page's URL intact while moving within this article.
  root.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link) return;
    event.preventDefault();
    const target = find("#" + CSS.escape(link.hash.slice(1)));
    target.focus();
    target.scrollIntoView({ block: "nearest" });
  });
  root.addEventListener("writingload", ({ detail }) => {
    title.value = detail.title;
    note.value = detail.note;
    render(detail.preview, detail.validate);
  });
})();
