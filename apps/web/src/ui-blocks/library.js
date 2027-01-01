(() => {
  const root = document.currentScript.parentElement;
  const find = (selector) => root.querySelector(selector);
  const files = [...root.querySelectorAll(".art-list button")];
  const local = files.at(-1);
  const picker = find("lu-file-upload");
  const preview = find(".art-preview");
  const approval = find("lu-toggle-group");
  const busy = find("[data-busy]");
  const error = find("[role=alert]");
  const storage = files.reduce((total, file) => total + Number(file.dataset.size || 0), 0);
  let state = { index: 0, approved: [false, true, false], file: null, error: "" };

  function updateTrack(track, value, max, label, description) {
    track.max = max;
    track.value = value;
    track.setAttribute("aria-valuetext", description);
    track.parentElement.style.setProperty("--lu-value", `${(100 * value) / max}%`);
    track.parentElement.querySelector("span").textContent = label;
  }

  function render() {
    const { index, approved, file } = state;
    local.hidden = !file;
    if (file) {
      local.querySelector("strong").textContent = file.name;
      local.querySelector("small").textContent =
        file.size < 100000
          ? `${Math.ceil(file.size / 1000)} KB`
          : `${(file.size / 1000000).toFixed(1)} MB`;
    }
    const selected = files[index];
    const name = selected.querySelector("strong").textContent;
    files.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      button.querySelector(".art-check").hidden = !approved[i];
    });
    preview.dataset.art = selected.dataset.art;
    preview.setAttribute("aria-label", name);
    preview.querySelector("img").hidden = selected !== local;
    find(".art-caption strong").textContent = name;
    find(".art-caption .lu-badge").textContent = approved[index] ? "Approved" : "In review";
    find("[data-approve]").textContent = approved[index] ? "Return to review" : "Approve artwork";
    approval.value = approved[index] ? ["approved"] : [];
    const count = approved.filter(Boolean).length;
    const label = `${count} of ${approved.length}`;
    updateTrack(find("progress"), count, approved.length, label, label + " approved");
    const used = storage + (file?.size || 0) / 1000000;
    const size = `${used.toFixed(1)} of 12 MB`;
    updateTrack(find("meter"), used, 12, size, size + " used");
    error.textContent = state.error;
    error.hidden = !state.error;
  }

  function change() {
    render();
    root.dispatchEvent(
      new CustomEvent("librarychange", {
        bubbles: true,
        detail: { ...state, approved: [...state.approved] },
      }),
    );
  }
  files.forEach((button, index) =>
    button.addEventListener("click", () => {
      state.index = index;
      change();
    }),
  );
  for (const next of root.querySelectorAll("[data-next]")) {
    next.addEventListener("click", () => {
      state.index = (state.index + 1) % state.approved.length;
      change();
    });
  }
  function toggle() {
    state.approved[state.index] = !state.approved[state.index];
    change();
  }
  approval.addEventListener("valuechange", toggle);
  find("[data-approve]").addEventListener("click", toggle);

  // Decode before replacing the current artwork. Each preview owns its object URLs.
  async function showImage(file) {
    const images = [local.querySelector("img"), preview.querySelector("img")];
    if (!file) {
      for (const image of images) image.removeAttribute("src");
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      for (const image of images) image.src = url;
      await Promise.all(images.map((image) => image.decode()));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  picker.addEventListener("filereject", () => {
    state.error = "Choose a PNG or JPEG up to 5 MB.";
    change();
  });
  picker.addEventListener("fileschange", async () => {
    const file = picker.files[0] ?? null;
    busy.hidden = !file;
    state.error = "";
    try {
      await showImage(file);
      if ((picker.files[0] ?? null) !== file) return;
      state.file = file;
      state.approved.length = files.length - 1;
      if (file) state.approved.push(false);
      state.index = file ? files.length - 1 : 0;
    } catch {
      if (picker.files[0] !== file) return;
      picker.files = [];
      state.file = null;
      state.approved.length = files.length - 1;
      state.index = 0;
      state.error = "This image could not be read. Choose another PNG or JPEG.";
    }
    busy.hidden = true;
    change();
  });
  root.addEventListener("libraryload", ({ detail }) => {
    if (detail.file !== state.file) {
      picker.files = detail.file ? [detail.file] : [];
      busy.hidden = true;
      showImage(detail.file).catch(() => {
        error.textContent = "This image could not be read.";
        error.hidden = false;
      });
    }
    state = { ...detail, approved: [...detail.approved] };
    render();
  });
})();
